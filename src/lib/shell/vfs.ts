// In-memory Linux file system: inodes, hard and symbolic links, owners,
// permission checks, umask and timestamps.

export type NodeType = "file" | "dir" | "link" | "dev";

export interface Inode {
  ino: number;
  type: NodeType;
  mode: number; // permission bits only
  uid: number;
  gid: number;
  nlink: number;
  content: string; // files
  entries: Map<string, Inode>; // directories
  target: string; // symbolic links
  /** Files made by the "kernel" when they are read, such as /proc/meminfo. */
  gen?: () => string;
  /** Name of the built-in program behind an executable in /usr/bin. */
  exe?: string;
  atime: number;
  mtime: number;
  ctime: number;
}

export interface Cred {
  uid: number;
  gid: number;
  groups: number[];
}

const MESSAGES = {
  ENOENT: "No such file or directory",
  EACCES: "Permission denied",
  EEXIST: "File exists",
  ENOTDIR: "Not a directory",
  EISDIR: "Is a directory",
  ENOTEMPTY: "Directory not empty",
  EPERM: "Operation not permitted",
  ELOOP: "Too many levels of symbolic links",
  EINVAL: "Invalid argument",
  EXDEV: "Invalid cross-device link",
};
export type Errno = keyof typeof MESSAGES;

export class FsError extends Error {
  constructor(public code: Errno) {
    super(MESSAGES[code]);
  }
}

export interface Found {
  node: Inode | null;
  parent: Inode;
  name: string;
}

/** Joins and cleans a path without looking at the file system. */
export function normalize(path: string, cwd = "/"): string {
  const out: string[] = [];
  for (const p of (path.startsWith("/") ? path : `${cwd}/${path}`).split("/")) {
    if (p === "..") out.pop();
    else if (p && p !== ".") out.push(p);
  }
  return `/${out.join("/")}`;
}

export const byteLength = (s: string) => new TextEncoder().encode(s).length;

export class Vfs {
  private next = 131_073;
  root: Inode;

  constructor(public now: () => number) {
    this.root = this.make("dir", 0o755, { uid: 0, gid: 0, groups: [] });
    this.root.nlink = 2;
  }

  make(type: NodeType, mode: number, c: Cred): Inode {
    const t = this.now();
    return { ino: this.next++, type, mode, uid: c.uid, gid: c.gid, nlink: type === "dir" ? 2 : 1, content: "", entries: new Map(), target: "", atime: t, mtime: t, ctime: t };
  }

  can(n: Inode, want: "r" | "w" | "x", c: Cred): boolean {
    const bit = { r: 4, w: 2, x: 1 }[want];
    if (c.uid === 0) return want !== "x" || n.type === "dir" || (n.mode & 0o111) !== 0;
    const shift = n.uid === c.uid ? 6 : n.gid === c.gid || c.groups.includes(n.gid) ? 3 : 0;
    return ((n.mode >> shift) & bit) !== 0;
  }

  /** Walks a path. `follow` decides whether a final symbolic link is followed. */
  find(path: string, cwd: string, c: Cred, follow = true, depth = 0): Found {
    if (depth > 20) throw new FsError("ELOOP");
    if (path === "") throw new FsError("ENOENT");
    const abs = path.startsWith("/") ? path : `${cwd}/${path}`;
    const parts = abs.split("/").filter((p) => p && p !== ".");
    const mustBeDir = /\/\.?$/.test(path) && parts.length > 0;
    const stack: { node: Inode; name: string }[] = [{ node: this.root, name: "/" }];
    for (let i = 0; i < parts.length; i++) {
      const dir = stack[stack.length - 1].node;
      const name = parts[i];
      const last = i === parts.length - 1;
      if (dir.type !== "dir") throw new FsError("ENOTDIR");
      if (!this.can(dir, "x", c)) throw new FsError("EACCES");
      if (name === "..") {
        if (stack.length > 1) stack.pop();
        continue;
      }
      const node = dir.entries.get(name) ?? null;
      if (!node) {
        if (last) return { node: null, parent: dir, name };
        throw new FsError("ENOENT");
      }
      if (node.type === "link" && (!last || follow || mustBeDir)) {
        const base = `/${stack.slice(1).map((s) => s.name).join("/")}`;
        const rest = parts.slice(i + 1).join("/");
        const target = node.target.startsWith("/") ? node.target : `${base}/${node.target}`;
        return this.find(rest ? `${target}/${rest}` : target, "/", c, follow, depth + 1);
      }
      if (last) {
        if (mustBeDir && node.type !== "dir") throw new FsError("ENOTDIR");
        return { node, parent: dir, name };
      }
      stack.push({ node, name });
    }
    const top = stack[stack.length - 1];
    return { node: top.node, parent: stack.length > 1 ? stack[stack.length - 2].node : top.node, name: top.name };
  }

  get(path: string, cwd: string, c: Cred, follow = true): Inode {
    const f = this.find(path, cwd, c, follow);
    if (!f.node) throw new FsError("ENOENT");
    return f.node;
  }

  /** Like get, but returns null when the path cannot be reached. */
  peek(path: string, cwd: string, c: Cred, follow = true): Inode | null {
    try {
      return this.find(path, cwd, c, follow).node;
    } catch {
      return null;
    }
  }

  /** Absolute path without symbolic links. */
  real(path: string, cwd: string, c: Cred, depth = 0): string {
    if (depth > 20) throw new FsError("ELOOP");
    let cur = "/";
    const parts = normalizeKeepDots(path, cwd);
    for (let i = 0; i < parts.length; i++) {
      if (parts[i] === "..") {
        cur = normalize("..", cur);
        continue;
      }
      const p = cur === "/" ? `/${parts[i]}` : `${cur}/${parts[i]}`;
      const n = this.find(p, "/", c, false).node;
      if (!n) {
        if (i === parts.length - 1) return p;
        throw new FsError("ENOENT");
      }
      if (n.type === "link") {
        const t = n.target.startsWith("/") ? n.target : `${cur}/${n.target}`;
        return this.real([t, ...parts.slice(i + 1)].join("/"), "/", c, depth + 1);
      }
      cur = p;
    }
    return cur;
  }

  readdir(n: Inode, c: Cred): string[] {
    if (n.type !== "dir") throw new FsError("ENOTDIR");
    if (!this.can(n, "r", c)) throw new FsError("EACCES");
    return [...n.entries.keys()];
  }

  read(n: Inode, c: Cred): string {
    if (n.type === "dir") throw new FsError("EISDIR");
    if (!this.can(n, "r", c)) throw new FsError("EACCES");
    n.atime = this.now();
    return n.gen ? n.gen() : n.content;
  }

  size(n: Inode): number {
    return n.type === "dir" ? 4096 : n.type === "link" ? byteLength(n.target) : n.gen || n.type === "dev" ? 0 : n.exe ? 142_312 : byteLength(n.content);
  }

  write(n: Inode, text: string) {
    n.content = text;
    n.mtime = n.ctime = this.now();
  }

  /** Opens a file for writing and creates it when it is missing. */
  openWrite(path: string, cwd: string, c: Cred, umask: number): Inode {
    const f = this.find(path, cwd, c);
    if (f.node) {
      if (f.node.type === "dir") throw new FsError("EISDIR");
      if (!this.can(f.node, "w", c)) throw new FsError("EACCES");
      return f.node;
    }
    if (path.endsWith("/")) throw new FsError("EISDIR");
    const n = this.make("file", 0o666 & ~umask, c);
    this.link(f.parent, f.name, n, c);
    return n;
  }

  /** Adds a name to a directory. */
  link(dir: Inode, name: string, n: Inode, c: Cred) {
    if (!this.can(dir, "w", c) || !this.can(dir, "x", c)) throw new FsError("EACCES");
    if (dir.entries.has(name)) throw new FsError("EEXIST");
    dir.entries.set(name, n);
    if (n.type === "dir") dir.nlink++;
    dir.mtime = dir.ctime = this.now();
  }

  /** Removes a name from a directory. The data goes away with its last name. */
  unlink(dir: Inode, name: string, c: Cred) {
    const n = dir.entries.get(name);
    if (!n) throw new FsError("ENOENT");
    if (!this.can(dir, "w", c) || !this.can(dir, "x", c)) throw new FsError("EACCES");
    if (dir.mode & 0o1000 && c.uid !== 0 && c.uid !== n.uid && c.uid !== dir.uid) throw new FsError("EPERM");
    dir.entries.delete(name);
    if (n.type === "dir") dir.nlink--;
    else n.nlink--;
    n.ctime = dir.mtime = dir.ctime = this.now();
  }

  mkdir(path: string, cwd: string, c: Cred, umask: number, mode = 0o777): Inode {
    const f = this.find(path.replace(/\/+$/, "") || "/", cwd, c);
    if (f.node) throw new FsError("EEXIST");
    const n = this.make("dir", mode & ~umask, c);
    this.link(f.parent, f.name, n, c);
    return n;
  }

  clone(now = this.now): Vfs {
    const copy = new Vfs(now);
    const seen = new Map<Inode, Inode>();
    const go = (n: Inode): Inode => {
      const old = seen.get(n);
      if (old) return old;
      const m: Inode = { ...n, entries: new Map() };
      seen.set(n, m);
      for (const [k, v] of n.entries) m.entries.set(k, go(v));
      return m;
    };
    copy.root = go(this.root);
    copy.next = this.next;
    return copy;
  }
}

function normalizeKeepDots(path: string, cwd: string): string[] {
  return (path.startsWith("/") ? path : `${cwd}/${path}`).split("/").filter((p) => p && p !== ".");
}

export const typeLetter = (n: Inode) => ({ file: "-", dir: "d", link: "l", dev: "c" })[n.type];

/** rwxr-x--- with the special bits. */
export function modeString(mode: number): string {
  let s = "";
  for (let i = 8; i >= 0; i--) s += mode & (1 << i) ? "rwx"[(8 - i) % 3] : "-";
  const put = (at: number, bit: number, on: string) => {
    if (mode & bit) s = s.slice(0, at) + (s[at] === "x" ? on : on.toUpperCase()) + s.slice(at + 1);
  };
  put(2, 0o4000, "s");
  put(5, 0o2000, "s");
  put(8, 0o1000, "t");
  return s;
}

/** Applies "640", "u+x,o-r" or "a=r" to a mode. Returns null when it is invalid. */
export function applyMode(spec: string, mode: number, isDir: boolean, umask = 0): number | null {
  if (/^[0-7]{1,4}$/.test(spec)) return parseInt(spec, 8);
  let m = mode;
  for (const clause of spec.split(",")) {
    const x = clause.match(/^([ugoa]*)((?:[-+=][rwxXst]*|[-+=][ugo])+)$/);
    if (!x) return null;
    const who = x[1].includes("a") || !x[1] ? "ugo" : x[1];
    const limit = x[1] ? 0o7777 : 0o7777 & ~umask;
    for (const op of x[2].match(/[-+=][rwxXstugo]*/g)!) {
      let bits = 0;
      let special = 0;
      for (const ch of op.slice(1)) {
        if (ch === "r") bits |= 4;
        if (ch === "w") bits |= 2;
        if (ch === "x" || (ch === "X" && (isDir || m & 0o111))) bits |= 1;
        if (ch === "u") bits |= (m >> 6) & 7;
        if (ch === "g") bits |= (m >> 3) & 7;
        if (ch === "o") bits |= m & 7;
        if (ch === "s") special |= (who.includes("u") ? 0o4000 : 0) | (who.includes("g") ? 0o2000 : 0);
        if (ch === "t") special |= 0o1000;
      }
      let all = special;
      let mask = 0;
      for (const w of who) {
        const s = { u: 6, g: 3, o: 0 }[w as "u" | "g" | "o"];
        all |= bits << s;
        mask |= 7 << s;
      }
      all &= limit;
      if (op[0] === "+") m |= all;
      else if (op[0] === "-") m &= ~all;
      else m = (m & ~(mask & limit)) | all;
    }
  }
  return m;
}
