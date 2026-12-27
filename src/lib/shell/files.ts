// Programs that work with files and directories.
import { collate, type Ctx, type Gen, type Program } from "./shell";
import { glob } from "./regex";
import { formatDate, pad2 } from "./dates";
import { getopt, human, inputs, join, lines, q, uq, why } from "./util";
import { applyMode, byteLength, FsError, modeString, normalize, typeLetter, type Inode } from "./vfs";

export const files: Record<string, Program> = {};

const base = (p: string) => p.replace(/\/+$/, "").split("/").pop() || "/";
const joinPath = (d: string, n: string) => (d.endsWith("/") ? d + n : `${d}/${n}`);
/** Disk space in bytes: whole blocks of 4096. */
export const usage = (c: Ctx, n: Inode) => (n.type === "dir" ? 4096 : n.type === "link" ? 0 : Math.ceil(c.fs.size(n) / 4096) * 4096);

/* ls */

const COLOR = { dir: "\x1b[01;34m", link: "\x1b[01;36m", exec: "\x1b[01;32m", dev: "\x1b[40;33;01m", bad: "\x1b[40;31;01m" };
function paint(c: Ctx, n: Inode, text: string, broken = false): string {
  if (!c.tty) return text;
  const k = broken ? "bad" : n.type === "file" ? (n.mode & 0o111 ? "exec" : null) : n.type;
  return k ? `${COLOR[k]}${text}\x1b[0m` : text;
}
/** ls puts quotes around odd names, but only on the screen. */
const showName = (c: Ctx, s: string) => (c.tty && /[\s'"$&*()|;<>\\!?[\]#~`]/.test(s) ? (s.includes("'") ? `"${s}"` : `'${s}'`) : s);

files.ls = (c, args) => {
  const o = getopt(args, "aAlhidRtrSF1gonmxCpUkGqsXcuLHN", { all: "a", "almost-all": "A", "human-readable": "h", inode: "i", directory: "d", recursive: "R", reverse: "r", "color?": "", "classify": "F", size: "s", "numeric-uid-gid": "n", "group-directories-first": "D" }, { code: 2 });
  let status = 0;
  const long = o.on.has("l") || o.on.has("n") || o.on.has("g") || o.on.has("o");
  type Item = { name: string; node: Inode; path: string };
  const sort = (l: Item[]) => {
    l.sort((a, b) => (o.on.has("t") ? b.node.mtime - a.node.mtime : o.on.has("S") ? c.fs.size(b.node) - c.fs.size(a.node) : 0) || collate(a.name, b.name));
    if (o.on.has("U")) return l;
    if (o.on.has("r")) l.reverse();
    if (o.on.has("D")) l.sort((a, b) => Number(b.node.type === "dir") - Number(a.node.type === "dir"));
    return l;
  };
  const mark = (n: Inode) => (o.on.has("F") ? (n.type === "dir" ? "/" : n.type === "link" ? "@" : n.type === "file" && n.mode & 0o111 ? "*" : "") : o.on.has("p") && n.type === "dir" ? "/" : "");
  let sizeWidth = 0; // files and directories named together share one column width
  const print = (l: Item[], total: boolean) => {
    if (long) {
      if (total) {
        const sum = l.reduce((s, x) => s + usage(c, x.node), 0);
        c.out(`total ${o.on.has("h") ? human(sum) : sum / 1024}\n`);
      }
      const rows = l.map(({ node: n }) => [
        ...(o.on.has("i") ? [String(n.ino)] : []),
        ...(o.on.has("s") ? [String(usage(c, n) / 1024)] : []),
        typeLetter(n) + (n.type === "link" ? "rwxrwxrwx" : modeString(n.mode)),
        String(n.nlink),
        ...(o.on.has("g") ? [] : [o.on.has("n") ? String(n.uid) : (c.m.user(n.uid)?.name ?? String(n.uid))]),
        ...(o.on.has("o") ? [] : [o.on.has("n") ? String(n.gid) : c.m.groupName(n.gid)]),
        n.type === "dev" ? "1, 3" : o.on.has("h") ? human(c.fs.size(n)) : String(c.fs.size(n)),
        lsTime(c, n.mtime),
      ]);
      const width = rows[0]?.map((_, i) => Math.max(...rows.map((r) => r[i].length))) ?? [];
      const sizeAt = width.length - 2;
      if (rows.length) width[sizeAt] = Math.max(width[sizeAt], sizeWidth);
      const first = width.length - 6 + (o.on.has("g") ? 1 : 0) + (o.on.has("o") ? 1 : 0); // index of the mode column
      l.forEach((x, i) => {
        const cells = rows[i].map((v, k) => {
          const names = k > first + 1 && k < width.length - 2;
          return names ? v.padEnd(width[k]) : v.padStart(width[k]);
        });
        const n = x.node;
        const broken = n.type === "link" && !c.fs.peek(x.path, c.sh.cwd, c.cred);
        let name = paint(c, n, showName(c, x.name), broken);
        if (n.type === "link") {
          const t = c.fs.peek(x.path, c.sh.cwd, c.cred);
          name += ` -> ${t ? paint(c, t, n.target) : broken ? paint(c, n, n.target, true) : n.target}`;
        } else name += mark(n);
        c.out(`${cells.join(" ")} ${name}\n`);
      });
      return;
    }
    const plain = l.map((x) => `${o.on.has("i") ? `${x.node.ino} ` : ""}${showName(c, x.name)}${mark(x.node)}`);
    const shown = l.map((x) => {
      const broken = x.node.type === "link" && !c.fs.peek(x.path, c.sh.cwd, c.cred);
      return `${o.on.has("i") ? `${x.node.ino} ` : ""}${paint(c, x.node, showName(c, x.name), broken)}${mark(x.node)}`;
    });
    if (o.on.has("m")) c.out(shown.length ? `${shown.join(", ")}\n` : "");
    else if (!c.tty || o.on.has("1")) c.out(join(shown));
    else c.out(columns(plain, shown, Number(c.sh.get("COLUMNS") ?? 80)));
  };
  const entries = (dir: string, n: Inode): Item[] => {
    const names = c.fs.readdir(n, c.cred).filter((x) => o.on.has("a") || o.on.has("A") || x[0] !== ".");
    const l = names.map((name) => ({ name, node: n.entries.get(name)!, path: joinPath(dir, name) }));
    if (o.on.has("a")) for (const name of [".", ".."]) l.push({ name, node: c.fs.get(joinPath(dir, name), c.sh.cwd, c.cred), path: joinPath(dir, name) });
    return sort(l);
  };
  const single: Item[] = [];
  const dirs: Item[] = [];
  for (const name of o.rest.length ? o.rest : ["."])
    try {
      const lk = c.node(name, false);
      const n = lk.type === "link" && !long ? (c.fs.peek(name, c.sh.cwd, c.cred) ?? lk) : lk.type === "link" && name.endsWith("/") ? c.node(name) : lk;
      (n.type === "dir" && !o.on.has("d") ? dirs : single).push({ name, node: n.type === "dir" && !o.on.has("d") ? n : lk, path: name });
    } catch (e) {
      status = c.fail(`cannot access ${q(name)}: ${why(e)}`, 2);
    }
  if (single.length && dirs.length) for (const x of dirs) for (const y of [x.node, ...x.node.entries.values()]) sizeWidth = Math.max(sizeWidth, o.on.has("h") ? 0 : y === x.node ? 0 : String(c.fs.size(y)).length);
  if (single.length) print(sort(single), false);
  let first = !single.length;
  const titled = o.rest.length > 1 || o.on.has("R");
  const walk = (x: Item) => {
    let l: Item[];
    try {
      l = entries(x.path, x.node);
    } catch (e) {
      if (titled) c.out(`${first ? "" : "\n"}${x.path}:\n`);
      first = false;
      status = c.fail(`cannot open directory ${q(x.path)}: ${why(e)}`, status || 2);
      return;
    }
    if (titled) c.out(`${first ? "" : "\n"}${x.path}:\n`);
    first = false;
    print(l, true);
    if (o.on.has("R")) for (const y of l) if (y.node.type === "dir" && y.name !== "." && y.name !== "..") walk(y);
  };
  sort(dirs).forEach(walk);
  return status;
};

function lsTime(c: Ctx, t: number): string {
  const age = c.m.now() - t;
  const d = new Date(t);
  return formatDate(d, age > 15_778_476_000 || age < -1000 ? "%b %e  %Y" : "%b %e %H:%M");
}

/** Fills columns from top to bottom, as ls does on a terminal. */
function columns(plain: string[], shown: string[], width: number): string {
  if (!plain.length) return "";
  for (let rows = 1; ; rows++) {
    const cols = Math.ceil(plain.length / rows);
    const w = Array.from({ length: cols }, (_, k) => Math.max(...plain.slice(k * rows, (k + 1) * rows).map((s) => s.length)));
    if (rows < plain.length && w.reduce((a, b) => a + b, 0) + 2 * (cols - 1) > width - 1) continue;
    let out = "";
    for (let r = 0; r < rows; r++) {
      const cells: string[] = [];
      for (let k = 0; k < cols; k++) {
        const i = k * rows + r;
        if (i >= plain.length) continue;
        const last = (k + 1) * rows + r >= plain.length;
        cells.push(shown[i] + (last ? "" : " ".repeat(w[k] - plain[i].length)));
      }
      out += `${cells.join("  ")}\n`;
    }
    return out;
  }
}

/* Reading files */

files.cat = function* (c, args): Gen<number> {
  const o = getopt(args, "nbAEsTvetu", { number: "n", "number-nonblank": "b", "show-all": "A", "show-ends": "E", "squeeze-blank": "s" });
  let status = 0;
  let no = 0;
  let blank = false;
  const plain = !o.on.size;
  for (const name of o.rest.length ? o.rest : ["-"]) {
    if (name === "-") {
      // Line by line, so typed text appears at once.
      for (let l = yield* c.line(); l !== null; l = yield* c.line()) c.out(plain ? l : show(l));
      continue;
    }
    try {
      const text = c.fs.read(c.node(name), c.cred);
      c.out(plain ? text : (text.match(/[^\n]*\n|[^\n]+$/g) ?? []).map(show).join(""));
    } catch (e) {
      status = c.fail(`${name}: ${why(e)}`);
    }
  }
  return status;
  function show(l: string): string {
    const nl = l.endsWith("\n");
    let s = nl ? l.slice(0, -1) : l;
    const isBlank = s === "" && nl;
    if (o.on.has("s") && isBlank && blank) return "";
    blank = isBlank;
    if (o.on.has("A") || o.on.has("T") || o.on.has("t")) s = s.replace(/\t/g, "^I");
    if (o.on.has("A") || o.on.has("v") || o.on.has("e") || o.on.has("t")) s = s.replace(/[\x00-\x08\x0b-\x1f]/g, (ch) => `^${String.fromCharCode(ch.charCodeAt(0) + 64)}`);
    if (nl && (o.on.has("A") || o.on.has("E") || o.on.has("e"))) s += "$";
    const numbered = o.on.has("b") ? !isBlank : o.on.has("n");
    return `${numbered ? `${String(++no).padStart(6)}\t` : ""}${s}${nl ? "\n" : ""}`;
  }
};

files.tac = function* (c, args): Gen<number> {
  const r = yield* inputs(c, args);
  for (const f of r.list) c.out(join(lines(f.text).reverse()));
  return r.status;
};

const headTail: Program = function* (c, args): Gen<number> {
  const head = c.name === "head";
  // Old form: head -5 file
  args = args.map((a, i) => (/^-\d+$/.test(a) && !/^-[nc]$/.test(args[i - 1] ?? "") ? `-n${a.slice(1)}` : a));
  const o = getopt(args, head ? "n:c:qv" : "n:c:qvfFs:", { "lines:": "n", "bytes:": "c", quiet: "q", verbose: "v", follow: "f" });
  const key = o.on.has("c") ? "c" : "n";
  const spec = o.val[key] ?? "10";
  if (!/^[-+]?\d+[kKMb]?$/.test(spec)) return c.fail(`invalid number of ${key === "c" ? "bytes" : "lines"}: ${uq(spec)}`);
  const n = Math.abs(parseInt(spec, 10));
  let status = 0;
  let first = true;
  const names = o.rest.length ? o.rest : ["-"];
  const titles = (names.length > 1 && !o.on.has("q")) || o.on.has("v");
  for (const name of names) {
    let text: string;
    try {
      if (name !== "-" && c.node(name).type === "dir") {
        if (titles) c.out(`${first ? "" : "\n"}==> ${name} <==\n`);
        first = false;
        status = c.fail(`error reading ${q(name)}: Is a directory`);
        continue;
      }
      text = yield* c.read(name);
    } catch (e) {
      status = c.fail(`cannot open ${q(name)} for reading: ${why(e)}`);
      continue;
    }
    if (titles) c.out(`${first ? "" : "\n"}==> ${name === "-" ? "standard input" : name} <==\n`);
    first = false;
    const l: string[] = key === "c" ? [...text] : (text.match(/[^\n]*\n|[^\n]+$/g) ?? []);
    const cut = head ? (spec[0] === "-" ? l.slice(0, Math.max(0, l.length - n)) : l.slice(0, n)) : spec[0] === "+" ? l.slice(Math.max(0, n - 1)) : n ? l.slice(-n) : [];
    c.out(cut.join(""));
  }
  if (!head && (o.on.has("f") || o.on.has("F")) && names[0] !== "-") {
    let size = c.fs.read(c.node(names[0]), c.cred).length;
    for (;;) {
      yield { t: "sleep", ms: 1000 };
      const text = c.fs.read(c.node(names[0]), c.cred);
      if (text.length > size) c.out(text.slice(size));
      size = text.length;
      if (c.m.limit !== Infinity) return 0;
    }
  }
  return status;
};
files.head = headTail;
files.tail = headTail;

files.less = files.more = function* (c, args): Gen<number> {
  const names = args.filter((a) => !/^[-+]./.test(a));
  if (!names.length && c.fds[0].tty) {
    c.err(c.name === "less" ? 'Missing filename ("less --help" for help)\n' : "more: bad usage\nTry 'more --help' for more information.\n");
    return 1;
  }
  let text = "";
  let status = 0;
  for (const n of names.length ? names : ["-"])
    try {
      if (n !== "-" && c.node(n).type === "dir") {
        c.out(c.name === "less" ? `${n} is a directory\n` : `\n*** ${n}: directory ***\n\n`);
        status = 1;
        continue;
      }
      text += yield* c.read(n);
    } catch (e) {
      c.err(`${c.name === "less" ? "" : "more: cannot open "}${n}: ${why(e)}\n`);
      status = 1;
    }
  if (c.tty && text) yield { t: "page", name: names[0] ?? "", text };
  else c.out(text);
  return status;
};

/* Making and removing */

files.touch = (c, args) => {
  const o = getopt(args, "acmd:t:r:h", { "no-create": "c", "date:": "d" });
  if (!o.rest.length) {
    c.err("touch: missing file operand\nTry 'touch --help' for more information.\n");
    return 1;
  }
  let status = 0;
  let when: number | null = null;
  if (o.val.d) {
    when = parseDate(o.val.d, c.m.now());
    if (when === null) return c.fail(`invalid date format ${q(o.val.d)}`);
  }
  for (const f of o.rest)
    try {
      const old = c.fs.find(f, c.sh.cwd, c.cred).node;
      if (!old && o.on.has("c")) continue;
      if (old && old.uid !== c.cred.uid && !c.fs.can(old, "w", c.cred)) throw new FsError("EACCES");
      const n = old ?? c.fs.openWrite(f, c.sh.cwd, c.cred, c.sh.umask);
      const t = when ?? c.m.now();
      if (!o.on.has("a")) n.mtime = t;
      if (!o.on.has("m")) n.atime = t;
      n.ctime = c.m.now();
    } catch (e) {
      status = c.fail(`cannot touch ${q(f)}: ${why(e)}`);
    }
  return status;
};

files.mkdir = (c, args) => {
  const o = getopt(args, "pvm:", { parents: "p", verbose: "v", "mode:": "m" });
  if (!o.rest.length) {
    c.err("mkdir: missing operand\nTry 'mkdir --help' for more information.\n");
    return 1;
  }
  let mode = 0o777 & ~c.sh.umask;
  if (o.val.m) {
    const m = applyMode(o.val.m, 0o777, true, c.sh.umask);
    if (m === null) return c.fail(`invalid mode ${uq(o.val.m)}`);
    mode = m;
  }
  let status = 0;
  const say = (d: string) => o.on.has("v") && c.out(`mkdir: created directory ${q(d)}\n`);
  for (const d of o.rest)
    try {
      if (o.on.has("p")) {
        const abs = d.startsWith("/");
        const parts = d.split("/").filter(Boolean);
        for (let i = 1; i <= parts.length; i++) {
          const p = (abs ? "/" : "") + parts.slice(0, i).join("/");
          const old = c.fs.find(p, c.sh.cwd, c.cred).node;
          if (old?.type === "dir") continue;
          if (old) throw new FsError(i === parts.length ? "EEXIST" : "ENOTDIR");
          c.fs.mkdir(p, c.sh.cwd, c.cred, 0, i === parts.length ? mode : 0o777 & ~c.sh.umask);
          say(p);
        }
      } else {
        c.fs.mkdir(d, c.sh.cwd, c.cred, 0, mode);
        say(d);
      }
    } catch (e) {
      status = c.fail(`cannot create directory ${uq(d)}: ${why(e)}`);
    }
  return status;
};

files.rmdir = (c, args) => {
  const o = getopt(args, "pv", { parents: "p", verbose: "v", "ignore-fail-on-non-empty": "I" });
  if (!o.rest.length) {
    c.err("rmdir: missing operand\nTry 'rmdir --help' for more information.\n");
    return 1;
  }
  let status = 0;
  for (const d of o.rest) {
    const list = [d];
    if (o.on.has("p")) for (let p = d.replace(/\/+$/, ""); p.includes("/"); ) list.push((p = p.slice(0, p.lastIndexOf("/"))));
    for (const x of list.filter(Boolean))
      try {
        const f = c.fs.find(x.replace(/\/+$/, "") || "/", c.sh.cwd, c.cred, false);
        if (!f.node) throw new FsError("ENOENT");
        if (f.node.type !== "dir") throw new FsError("ENOTDIR");
        if (f.node.entries.size) throw new FsError("ENOTEMPTY");
        c.fs.unlink(f.parent, f.name, c.cred);
        if (o.on.has("v")) c.out(`rmdir: removing directory, ${q(x)}\n`);
      } catch (e) {
        status = c.fail(`failed to remove ${q(x)}: ${why(e)}`);
        break;
      }
  }
  return status;
};

function* ask(c: Ctx, text: string): Gen<boolean> {
  c.err(text);
  return /^\s*[yY]/.test((yield* c.line()) ?? "");
}
const kind = (c: Ctx, n: Inode) => (n.type === "dir" ? "directory" : n.type === "link" ? "symbolic link" : c.fs.size(n) ? "regular file" : "regular empty file");

files.rm = function* (c, args): Gen<number> {
  const bad = args.find((a) => /^-[^-]/.test(a) && /[^rRfivdI]/.test(a.slice(1)));
  if (bad && !args.slice(0, args.indexOf(bad)).includes("--")) {
    c.err(`rm: invalid option -- '${bad.slice(1).replace(/[rRfivdI]/g, "")[0]}'\n${c.fs.peek(bad, c.sh.cwd, c.cred) ? `Try 'rm ./${bad}' to remove the file ${q(bad)}.\n` : ""}Try 'rm --help' for more information.\n`);
    return 1;
  }
  const o = getopt(args, "rRfivdI", { recursive: "r", force: "f", verbose: "v", dir: "d", "no-preserve-root": "" });
  const force = o.list.filter(([k]) => k === "f" || k === "i").pop()?.[0] === "f";
  const rec = o.on.has("r") || o.on.has("R");
  if (!o.rest.length) {
    if (o.on.has("f")) return 0;
    c.err("rm: missing operand\nTry 'rm --help' for more information.\n");
    return 1;
  }
  let status = 0;
  const remove = function* (path: string, parent: Inode, name: string): Gen<boolean> {
    const n = parent.entries.get(name)!;
    const isDir = n.type === "dir";
    if (isDir && !rec && !(o.on.has("d") && !n.entries.size)) {
      status = c.fail(`cannot remove ${q(path)}: ${o.on.has("d") ? "Directory not empty" : "Is a directory"}`);
      return false;
    }
    const guarded = n.type !== "link" && !c.fs.can(n, "w", c.cred);
    const prompt = !force && (o.on.has("i") || (guarded && c.fds[0].tty));
    if (isDir && n.entries.size) {
      if (prompt && !(yield* ask(c, `rm: descend into ${guarded ? "write-protected " : ""}directory ${q(path)}? `))) return false;
      let all = true;
      if (!c.fs.can(n, "r", c.cred) || !c.fs.can(n, "x", c.cred)) {
        status = c.fail(`cannot remove ${q(path)}: Permission denied`);
        return false;
      }
      for (const k of [...n.entries.keys()].sort()) if (!(yield* remove(joinPath(path, k), n, k))) all = false;
      if (!all) return false;
    }
    if (prompt && !(yield* ask(c, `rm: remove ${guarded ? "write-protected " : ""}${kind(c, n)} ${q(path)}? `))) return false;
    try {
      c.fs.unlink(parent, name, c.cred);
      if (o.on.has("v")) c.out(`removed ${isDir ? "directory " : ""}${q(path)}\n`);
      return true;
    } catch (e) {
      status = c.fail(`cannot remove ${q(path)}: ${why(e)}`);
      return false;
    }
  };
  for (const p of o.rest) {
    if (/(^|\/)\.\.?\/*$/.test(p)) {
      status = c.fail(`refusing to remove '.' or '..' directory: skipping ${q(p)}`);
      continue;
    }
    if (normalize(p, c.sh.cwd) === "/") {
      c.err("rm: it is dangerous to operate recursively on '/'\nrm: use --no-preserve-root to override this failsafe\n");
      status = 1;
      continue;
    }
    try {
      const f = c.fs.find(p.replace(/\/+$/, ""), c.sh.cwd, c.cred, false);
      if (!f.node) throw new FsError("ENOENT");
      yield* remove(p, f.parent, f.name);
    } catch (e) {
      if (o.on.has("f") && e instanceof FsError && e.code === "ENOENT") continue;
      status = c.fail(`cannot remove ${q(p)}: ${why(e)}`);
    }
  }
  return status;
};

/* cp, mv, ln */

/** Splits the operands into sources and a destination. */
function targets(c: Ctx, rest: string[], dirOpt?: string): { from: string[]; to: string; isDir: boolean } | null {
  if (dirOpt !== undefined) return { from: rest, to: dirOpt, isDir: true };
  if (!rest.length) {
    c.err(`${c.name}: missing file operand\nTry '${c.name} --help' for more information.\n`);
    return null;
  }
  if (rest.length === 1) {
    c.err(`${c.name}: missing destination file operand after ${q(rest[0])}\nTry '${c.name} --help' for more information.\n`);
    return null;
  }
  const to = rest[rest.length - 1];
  const from = rest.slice(0, -1);
  const n = c.fs.peek(to, c.sh.cwd, c.cred);
  if (from.length > 1 && n?.type !== "dir") {
    c.fail(`target ${q(to)}${n ? "" : ": No such file or directory"}${n ? " is not a directory" : ""}`.replace(/' is not/, "': Not").replace("Not a", "Not a"));
    return null;
  }
  return { from, to, isDir: n?.type === "dir" };
}

files.cp = function* (c, args): Gen<number> {
  const o = getopt(args, "rRaipvunflLPdt:Ts", { recursive: "r", archive: "a", interactive: "i", verbose: "v", update: "u", "no-clobber": "n", force: "f", "preserve?": "p", "target-directory:": "t" });
  const rec = o.on.has("r") || o.on.has("R") || o.on.has("a");
  const t = targets(c, o.rest, o.val.t);
  if (!t) return 1;
  let status = 0;
  const copy = function* (src: Inode, from: string, to: string): Gen<void> {
    try {
      const f = c.fs.find(to.replace(/(.)\/+$/, "$1"), c.sh.cwd, c.cred);
      if (src.type === "dir") {
        let d = f.node;
        if (d && d.type !== "dir") {
          status = c.fail(`cannot overwrite non-directory ${q(to)} with directory ${q(from)}`);
          return;
        }
        const names = c.fs.readdir(src, c.cred);
        if (!d) {
          d = c.fs.mkdir(to, c.sh.cwd, c.cred, 0, src.mode & ~(o.on.has("a") || o.on.has("p") ? 0 : c.sh.umask) & 0o7777);
          if (o.on.has("v")) c.out(`${q(from)} -> ${q(to)}\n`);
        }
        for (const k of names) {
          const child = src.entries.get(k)!;
          if (child !== d) yield* copy(child, joinPath(from, k), joinPath(to, k));
        }
        if (o.on.has("a") || o.on.has("p")) d.mtime = src.mtime;
        return;
      }
      if (f.node === src && src.type === "file") {
        status = c.fail(`${q(from)} and ${q(to)} are the same file`);
        return;
      }
      if (f.node?.type === "dir") {
        status = c.fail(`cannot overwrite directory ${q(to)} with non-directory`);
        return;
      }
      if (src.type === "link") {
        if (f.node) c.fs.unlink(f.parent, f.name, c.cred);
        const l = c.fs.make("link", 0o777, c.cred);
        l.target = src.target;
        c.fs.link(f.parent, f.name, l, c.cred);
        return;
      }
      if (f.node && o.on.has("n")) return;
      if (f.node && o.on.has("u") && f.node.mtime >= src.mtime) return;
      if (f.node && o.on.has("i") && !(yield* ask(c, `cp: overwrite ${q(to)}? `))) return;
      let text: string;
      try {
        text = c.fs.read(src, c.cred);
      } catch (e) {
        status = c.fail(`cannot open ${q(from)} for reading: ${why(e)}`);
        return;
      }
      const keep = o.on.has("a") || o.on.has("p");
      let n = f.node;
      if (n) c.fs.openWrite(to, c.sh.cwd, c.cred, 0);
      else {
        if (to.endsWith("/")) throw new FsError("ENOTDIR");
        n = c.fs.make("file", src.mode & (keep ? 0o7777 : 0o777 & ~c.sh.umask), c.cred);
        c.fs.link(f.parent, f.name, n, c.cred);
      }
      c.fs.write(n, text);
      if (src.exe) n.exe = src.exe;
      if (keep) {
        n.mode = src.mode;
        n.mtime = src.mtime;
      }
      if (o.on.has("v")) c.out(`${q(from)} -> ${q(to)}\n`);
    } catch (e) {
      status = c.fail(src.type === "dir" ? `cannot create directory ${q(to)}: ${why(e)}` : `cannot create regular file ${q(to)}: ${why(e)}`);
    }
  };
  for (const s of t.from) {
    let n: Inode;
    try {
      n = c.node(s, !(rec || o.on.has("P")) || s.endsWith("/"));
    } catch (e) {
      status = c.fail(`cannot stat ${q(s)}: ${why(e)}`);
      continue;
    }
    if (n.type === "dir" && !rec) {
      status = c.fail(`-r not specified; omitting directory ${q(s)}`);
      continue;
    }
    const to = t.isDir ? joinPath(t.to, base(s)) : t.to;
    if (n.type === "dir" && `${normalize(to, c.sh.cwd)}/`.startsWith(`${normalize(s, c.sh.cwd)}/`)) {
      status = c.fail(`cannot copy a directory, ${q(s)}, into itself, ${q(to)}`);
      continue;
    }
    yield* copy(n, s, to);
  }
  return status;
};

files.mv = function* (c, args): Gen<number> {
  const o = getopt(args, "ivnfut:T", { interactive: "i", verbose: "v", "no-clobber": "n", force: "f", "target-directory:": "t" });
  const t = targets(c, o.rest, o.val.t);
  if (!t) return 1;
  let status = 0;
  for (const s of t.from) {
    const to = t.isDir ? joinPath(t.to, base(s)) : t.to;
    try {
      let f;
      try {
        f = c.fs.find(s.replace(/(.)\/+$/, "$1"), c.sh.cwd, c.cred, false);
        if (!f.node) throw new FsError("ENOENT");
      } catch (e) {
        status = c.fail(`cannot stat ${q(s)}: ${why(e)}`);
        continue;
      }
      const n = f.node;
      const d = c.fs.find(to.replace(/(.)\/+$/, "$1"), c.sh.cwd, c.cred, false);
      if (d.node === n) {
        status = c.fail(`${q(s)} and ${q(to)} are the same file`);
        continue;
      }
      if (!d.node && to.endsWith("/") && n.type !== "dir") throw new FsError("ENOTDIR");
      if (n.type === "dir" && `${normalize(to, c.sh.cwd)}/`.startsWith(`${normalize(s, c.sh.cwd)}/`)) {
        status = c.fail(`cannot move ${q(s)} to a subdirectory of itself, ${q(to)}`);
        continue;
      }
      if (d.node) {
        if (d.node.type === "dir" && n.type !== "dir") {
          status = c.fail(`cannot overwrite directory ${q(to)} with non-directory`);
          continue;
        }
        if (d.node.type !== "dir" && n.type === "dir") {
          status = c.fail(`cannot overwrite non-directory ${q(to)} with directory ${q(s)}`);
          continue;
        }
        if (o.on.has("n")) {
          status = c.fail(`not replacing ${q(to)}`);
          continue;
        }
        if (o.on.has("i") && !(yield* ask(c, `mv: overwrite ${q(to)}? `))) continue;
        if (d.node.entries.size) throw new FsError("ENOTEMPTY");
        c.fs.unlink(d.parent, d.name, c.cred);
      }
      const { mtime } = n;
      c.fs.unlink(f.parent, f.name, c.cred);
      c.fs.link(d.parent, d.name, n, c.cred);
      if (n.type !== "dir") n.nlink++;
      n.mtime = mtime;
      if (o.on.has("v")) c.out(`renamed ${q(s)} -> ${q(to)}\n`);
    } catch (e) {
      status = c.fail(`cannot move ${q(s)} to ${q(to)}: ${why(e)}`);
    }
  }
  return status;
};

files.ln = (c, args) => {
  const o = getopt(args, "sfnvirPLT", { symbolic: "s", force: "f", verbose: "v", "no-dereference": "n", relative: "r" });
  const sym = o.on.has("s");
  if (!o.rest.length) {
    c.err("ln: missing file operand\nTry 'ln --help' for more information.\n");
    return 1;
  }
  const rest = o.rest.length === 1 ? [...o.rest, "."] : o.rest;
  const to = rest[rest.length - 1];
  const isDir = c.fs.peek(to, c.sh.cwd, c.cred, !o.on.has("n"))?.type === "dir";
  if (rest.length > 2 && !isDir) return c.fail(`target ${q(to)}: ${c.fs.peek(to, c.sh.cwd, c.cred) ? "Not a directory" : "No such file or directory"}`);
  let status = 0;
  for (const s of rest.slice(0, -1)) {
    const dest = isDir ? joinPath(to === "." ? "./" : to, base(s)) : to;
    try {
      let src: Inode | null = null;
      if (!sym) {
        try {
          src = c.node(s, false);
        } catch (e) {
          status = c.fail(`failed to access ${q(s)}: ${why(e)}`);
          continue;
        }
        if (src.type === "dir") {
          status = c.fail(`${s}: hard link not allowed for directory`);
          continue;
        }
      }
      const f = c.fs.find(dest, c.sh.cwd, c.cred, false);
      if (f.node) {
        if (!o.on.has("f")) throw new FsError("EEXIST");
        if (f.node === src) {
          status = c.fail(`${q(s)} and ${q(dest)} are the same file`);
          continue;
        }
        c.fs.unlink(f.parent, f.name, c.cred);
      }
      if (src) {
        c.fs.link(f.parent, f.name, src, c.cred);
        src.nlink++;
        src.ctime = c.m.now();
      } else {
        const l = c.fs.make("link", 0o777, c.cred);
        l.target = s;
        c.fs.link(f.parent, f.name, l, c.cred);
      }
      if (o.on.has("v")) c.out(`${q(dest)} ${sym ? "->" : "=>"} ${q(s)}\n`);
    } catch (e) {
      status = c.fail(`failed to create ${sym ? "symbolic" : "hard"} link ${q(dest)}${sym || (e as FsError).code === "EEXIST" ? "" : ` => ${q(s)}`}: ${why(e)}`);
    }
  }
  return status;
};

/* Permissions */

function each(c: Ctx, names: string[], recursive: boolean, act: (n: Inode, path: string) => void, access: string): number {
  let status = 0;
  const go = (n: Inode, p: string) => {
    try {
      act(n, p);
    } catch (e) {
      status = c.fail(`${access.startsWith("changing") ? `${access} ${q(p)}` : `${access} ${q(p)}`}: ${why(e)}`);
    }
    if (recursive && n.type === "dir") for (const [k, v] of n.entries) if (v.type !== "link") go(v, joinPath(p, k));
  };
  for (const p of names)
    try {
      go(c.node(p), p);
    } catch (e) {
      status = c.fail(`cannot access ${q(p)}: ${why(e)}`);
    }
  return status;
}

files.chmod = (c, args) => {
  // "chmod -x file" and "chmod -R 750 dir": a dash can start a mode.
  const modeAt = args.findIndex((a) => /^-[rwxXst]/.test(a) || !a.startsWith("-"));
  const opts = args.filter((a, i) => i !== modeAt && /^-/.test(a));
  const o = getopt(opts, "Rvcf", { recursive: "R", verbose: "v", changes: "c", "reference:": "" });
  const spec = args[modeAt];
  const names = args.filter((a, i) => i !== modeAt && !/^-/.test(a));
  if (spec === undefined) {
    c.err("chmod: missing operand\nTry 'chmod --help' for more information.\n");
    return 1;
  }
  if (!names.length) {
    c.err(`chmod: missing operand after ${uq(spec)}\nTry 'chmod --help' for more information.\n`);
    return 1;
  }
  for (const part of spec.split(",")) if (applyMode(part, 0, false) === null) {
    c.err(`chmod: invalid mode: ${uq(spec)}\nTry 'chmod --help' for more information.\n`);
    return 1;
  }
  return each(
    c,
    names,
    o.on.has("R"),
    (n, p) => {
      if (c.cred.uid !== 0 && c.cred.uid !== n.uid) throw new FsError("EPERM");
      const old = n.mode;
      n.mode = applyMode(spec, n.mode, n.type === "dir", c.sh.umask)!;
      n.ctime = c.m.now();
      const show = (m: number) => `${m.toString(8).padStart(4, "0")} (${modeString(m)})`;
      if (o.on.has("v") || (o.on.has("c") && old !== n.mode)) c.out(old === n.mode ? `mode of ${q(p)} retained as ${show(old)}\n` : `mode of ${q(p)} changed from ${show(old)} to ${show(n.mode)}\n`);
    },
    "changing permissions of",
  );
};

const own: Program = (c, args) => {
  const o = getopt(args, "Rvhc", { recursive: "R", verbose: "v" });
  const [spec, ...names] = o.rest;
  if (spec === undefined || !names.length) {
    c.err(`${c.name}: missing operand${spec === undefined ? "" : ` after ${uq(spec)}`}\nTry '${c.name} --help' for more information.\n`);
    return 1;
  }
  const [u, g] = c.name === "chgrp" ? ["", spec] : spec.split(/[:.](.*)/s);
  let uid: number | undefined;
  let gid: number | undefined;
  if (u) {
    const x = c.m.users.find((y) => y.name === u || String(y.uid) === u);
    if (!x && !/^\d+$/.test(u)) return c.fail(`invalid user: ${uq(spec)}`);
    uid = x?.uid ?? Number(u);
    if (spec.endsWith(":")) gid = x?.gid;
  }
  if (g) {
    gid = c.m.groups.get(g) ?? (/^\d+$/.test(g) ? Number(g) : undefined);
    if (gid === undefined) return c.fail(`invalid group: ${uq(c.name === "chgrp" ? g : spec)}`);
  }
  return each(
    c,
    names,
    o.on.has("R"),
    (n, p) => {
      const mine = c.cred.uid === n.uid;
      const okUid = uid === undefined || c.cred.uid === 0 || (mine && uid === n.uid);
      const okGid = gid === undefined || c.cred.uid === 0 || (mine && (gid === n.gid || gid === c.cred.gid || c.cred.groups.includes(gid)));
      if (!okUid || !okGid) throw new FsError("EPERM");
      const was = `${c.m.user(n.uid)?.name}:${c.m.groupName(n.gid)}`;
      if (uid !== undefined) n.uid = uid;
      if (gid !== undefined) n.gid = gid;
      n.ctime = c.m.now();
      if (o.on.has("v")) c.out(c.name === "chgrp" ? `changed group of ${q(p)} from ${was.split(":")[1]} to ${g}\n` : `changed ownership of ${q(p)} from ${was} to ${spec}\n`);
    },
    c.name === "chgrp" || !u ? "changing group of" : "changing ownership of",
  );
};
files.chown = own;
files.chgrp = own;

/* stat, file, du, find */

const typeName = (c: Ctx, n: Inode) => (n.type === "dir" ? "directory" : n.type === "link" ? "symbolic link" : n.type === "dev" ? "character special file" : c.fs.size(n) ? "regular file" : "regular empty file");

files.stat = (c, args) => {
  const o = getopt(args, "c:Lft", { "format:": "c", "printf:": "P", dereference: "L" });
  if (!o.rest.length) {
    c.err("stat: missing operand\nTry 'stat --help' for more information.\n");
    return 1;
  }
  let status = 0;
  for (const p of o.rest) {
    let n: Inode;
    try {
      n = c.node(p, o.on.has("L"));
    } catch (e) {
      status = c.fail(`cannot statx ${q(p)}: ${why(e)}`);
      continue;
    }
    const user = c.m.user(n.uid)?.name ?? "UNKNOWN";
    const group = c.m.groupName(n.gid);
    const size = c.fs.size(n);
    const mode = n.type === "link" ? 0o777 : n.mode;
    const time = (t: number) => formatDate(new Date(t), "%Y-%m-%d %H:%M:%S.%N %z");
    const f: Record<string, string> = {
      A: typeLetter(n) + modeString(mode),
      a: mode.toString(8),
      n: p,
      N: n.type === "link" ? `${q(p)} -> ${q(n.target)}` : q(p),
      U: user,
      G: group,
      u: String(n.uid),
      g: String(n.gid),
      s: String(size),
      i: String(n.ino),
      h: String(n.nlink),
      F: typeName(c, n),
      b: String(usage(c, n) / 512),
      B: "512",
      o: "4096",
      x: time(n.atime),
      y: time(n.mtime),
      z: time(n.ctime),
      w: time(n.ctime),
      X: String(Math.floor(n.atime / 1000)),
      Y: String(Math.floor(n.mtime / 1000)),
      Z: String(Math.floor(n.ctime / 1000)),
      "%": "%",
    };
    const fmt = o.val.c ?? o.val.P;
    if (fmt !== undefined) {
      const text = fmt.replace(/%(-?\d*)(.)/g, (_, w: string, k: string) => {
        const v = f[k] ?? "?";
        return w ? (w.startsWith("-") ? v.padEnd(-Number(w)) : v.padStart(Number(w))) : v;
      });
      c.out(o.val.c === undefined ? text.replace(/\\n/g, "\n").replace(/\\t/g, "\t") : `${text}\n`);
      continue;
    }
    c.out(`  File: ${n.type === "link" ? `${p} -> ${n.target}` : p}
  Size: ${String(size).padEnd(10)}\tBlocks: ${f.b.padEnd(10)} IO Block: 4096   ${f.F}
Device: 8,2\tInode: ${String(n.ino).padEnd(11)} Links: ${n.nlink}
Access: (${mode.toString(8).padStart(4, "0")}/${f.A})  Uid: (${String(n.uid).padStart(5)}/${user.padStart(8)})   Gid: (${String(n.gid).padStart(5)}/${group.padStart(8)})
Access: ${f.x}
Modify: ${f.y}
Change: ${f.z}
 Birth: ${f.x}
`);
  }
  return status;
};

files.file = (c, args) => {
  const o = getopt(args, "biL", { brief: "b", mime: "i" });
  if (!o.rest.length) {
    c.err("Usage: file [-bcCdEhikLlNnprsSvzZ0] [--apple] [--extension] [--mime-encoding]\n            [--mime-type] [-e <testname>] [-F <separator>]  [-f <namefile>]\n            [-m <magicfiles>] [-P <parameter=value>] [--exclude-quiet]\n            <file> ...\n");
    return 1;
  }
  const width = Math.max(...o.rest.map((p) => p.length));
  for (const p of o.rest) {
    let d: string;
    const n = c.fs.peek(p, c.sh.cwd, c.cred, o.on.has("L"));
    if (!n) d = `cannot open \`${p}' (No such file or directory)`;
    else if (n.type === "dir") d = "directory";
    else if (n.type === "link") d = c.fs.peek(p, c.sh.cwd, c.cred) ? `symbolic link to ${n.target}` : `broken symbolic link to ${n.target}`;
    else if (n.type === "dev") d = "character special (1/3)";
    else if (n.exe) d = "ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, for GNU/Linux 3.2.0, stripped";
    else if (!c.fs.can(n, "r", c.cred)) d = "regular file, no read permission";
    else {
      const t = c.fs.read(n, c.cred);
      if (!t) d = "empty";
      else if (t.length === 1) d = "very short file (no magic)";
      else if (/[\x00-\x06\x0e-\x1a]/.test(t)) d = "data";
      else {
        const enc = /[^\x00-\x7f]/.test(t) ? "Unicode text, UTF-8 text" : "ASCII text";
        const crlf = /\r\n/.test(t) ? ", with CRLF line terminators" : "";
        const bang = t.match(/^#!\s*(\S+)(?:\s+(\S+))?/);
        const prog = bang && (bang[1].endsWith("/env") ? bang[2] : bang[1].split("/").pop());
        const l = lines(t);
        const commas = l.map((x) => x.split(",").length);
        const csv = l.length > 1 && commas[0] > 1 && commas.every((x) => x === commas[0]);
        if (prog) d = `${{ bash: "Bourne-Again shell script", sh: "POSIX shell script", python3: "Python script" }[prog] ?? `a ${bang![1]}${bang![2] ? ` ${bang![2]}` : ""} script`}, ${enc} executable${crlf}`;
        else if (csv) d = `CSV ${enc}${crlf}`;
        else d = `${enc}${/[^\n]{301}/.test(t) ? `, with very long lines (${Math.max(...l.map((x) => x.length))})` : ""}${crlf}${t.includes("\n") ? "" : ", with no line terminators"}`;
      }
    }
    c.out(o.on.has("b") ? `${d}\n` : `${`${p}:`.padEnd(width + 1)} ${d}\n`);
  }
};

files.du = (c, args) => {
  const o = getopt(args, "shacd:km", { summarize: "s", "human-readable": "h", all: "a", total: "c", "max-depth:": "d" });
  const max = o.on.has("s") ? 0 : o.val.d !== undefined ? Number(o.val.d) : Infinity;
  let status = 0;
  let sum = 0;
  const seen = new Set<Inode>();
  const print = (n: number, p: string) => c.out(`${o.on.has("h") ? human(n) : o.on.has("m") ? Math.ceil(n / 1048576) : n / 1024}\t${p}\n`);
  const go = (n: Inode, p: string, depth: number): number => {
    if (seen.has(n)) return 0;
    seen.add(n);
    let total = usage(c, n);
    if (n.type === "dir") {
      if (!c.fs.can(n, "r", c.cred)) status = c.fail(`cannot read directory ${q(p)}: Permission denied`);
      else for (const [k, v] of n.entries) total += go(v, joinPath(p, k), depth + 1);
    }
    if (depth <= max && (n.type === "dir" || o.on.has("a") || depth === 0)) print(total, p);
    return total;
  };
  for (const p of o.rest.length ? o.rest : ["."])
    try {
      sum += go(c.node(p, false), p, 0);
    } catch (e) {
      status = c.fail(`cannot access ${q(p)}: ${why(e)}`);
    }
  if (o.on.has("c")) print(sum, "total");
  return status;
};

type Test = (n: Inode, path: string, depth: number) => boolean | Gen<boolean>;
files.find = function* (c, args): Gen<number> {
  let i = 0;
  while (/^-[HLPO]/.test(args[i] ?? "")) i++;
  const roots: string[] = [];
  while (i < args.length && !/^(-.+|[(!)])$/.test(args[i])) roots.push(args[i++]);
  if (!roots.length) roots.push(".");
  let maxDepth = Infinity;
  let minDepth = 0;
  let acts = false;
  let status = 0;
  let depthFirst = false;
  const pending: { cmd: string[]; files: string[] }[] = [];
  const compare = (spec: string, x: number) => (spec[0] === "+" ? x > Number(spec.slice(1)) : spec[0] === "-" ? x < Number(spec.slice(1)) : x === Number(spec));
  class FindErr extends Error {}
  const value = (name: string) => {
    if (i >= args.length) throw new FindErr(`missing argument to \`${name}'`);
    return args[i++];
  };
  function* yes(t: Test, n: Inode, p: string, d: number): Gen<boolean> {
    const r = t(n, p, d);
    return typeof r === "boolean" ? r : yield* r;
  }
  const or = (): Test => {
    const list = [and()];
    while (args[i] === "-o" || args[i] === "-or") {
      i++;
      list.push(and());
    }
    return list.length === 1
      ? list[0]
      : function* (n, p, d) {
          for (const t of list) if (yield* yes(t, n, p, d)) return true;
          return false;
        };
  };
  const and = (): Test => {
    const list = [one()];
    while (i < args.length && args[i] !== "-o" && args[i] !== "-or" && args[i] !== ")") {
      if (args[i] === "-a" || args[i] === "-and") i++;
      list.push(one());
    }
    return function* (n, p, d) {
      for (const t of list) if (!(yield* yes(t, n, p, d))) return false;
      return true;
    };
  };
  const one = (): Test => {
    const a = args[i++];
    if (a === "!" || a === "-not") {
      const t = one();
      return function* (n, p, d) {
        return !(yield* yes(t, n, p, d));
      };
    }
    if (a === "(") {
      const t = or();
      if (args[i++] !== ")") throw new FindErr("invalid expression; expected to find a ')' but didn't see one. Perhaps you need an extra predicate after '('");
      return t;
    }
    switch (a) {
      case "-name":
      case "-iname": {
        const r = glob(value(a), a === "-iname" ? "i" : "");
        return (_, p) => r.test(base(p));
      }
      case "-path":
      case "-wholename": {
        const r = glob(value(a));
        return (_, p) => r.test(p);
      }
      case "-type": {
        const t = value(a);
        const map: Record<string, string> = { f: "file", d: "dir", l: "link", c: "dev" };
        for (const x of t.split(",")) if (!map[x]) throw new FindErr(`Unknown argument to -type: ${x}`);
        return (n) => t.split(",").some((x) => map[x] === n.type);
      }
      case "-empty":
        return (n) => (n.type === "dir" ? !n.entries.size : n.type === "file" && c.fs.size(n) === 0);
      case "-size": {
        const s = value(a);
        const m = s.match(/^([-+]?\d+)([cwbkMG]?)$/);
        if (!m) throw new FindErr(`Invalid argument \`${s}' to -size`);
        const unit = { c: 1, w: 2, b: 512, "": 512, k: 1024, M: 1048576, G: 1073741824 }[m[2] as "c"]!;
        return (n) => compare(m[1], Math.ceil(c.fs.size(n) / unit));
      }
      case "-perm": {
        const s = value(a);
        const spec = s.replace(/^[-/]/, "");
        const m = applyMode(spec, 0, false);
        if (m === null) throw new FindErr(`invalid mode \`${s}'`);
        return (n) => (s[0] === "-" ? (n.mode & m) === m : s[0] === "/" ? !m || (n.mode & m) !== 0 : n.mode === m);
      }
      case "-user": {
        const u = value(a);
        const x = c.m.users.find((y) => y.name === u);
        if (!x) throw new FindErr(`\`${u}' is not the name of a known user`);
        return (n) => n.uid === x.uid;
      }
      case "-group": {
        const g = c.m.groups.get(value(a));
        if (g === undefined) throw new FindErr(`\`${args[i - 1]}' is not the name of an existing group`);
        return (n) => n.gid === g;
      }
      case "-newer": {
        const t = c.node(value(a)).mtime;
        return (n) => n.mtime > t;
      }
      case "-mtime":
      case "-mmin": {
        const s = value(a);
        return (n) => compare(s, Math.floor((c.m.now() - n.mtime) / (a === "-mtime" ? 86_400_000 : 60_000)));
      }
      case "-links": {
        const s = value(a);
        return (n) => compare(s, n.nlink);
      }
      case "-inum": {
        const s = Number(value(a));
        return (n) => n.ino === s;
      }
      case "-samefile": {
        const t = c.node(value(a));
        return (n) => n === t;
      }
      case "-maxdepth":
        maxDepth = Number(value(a));
        return () => true;
      case "-mindepth":
        minDepth = Number(value(a));
        return () => true;
      case "-readable":
        return (n) => c.fs.can(n, "r", c.cred);
      case "-writable":
        return (n) => c.fs.can(n, "w", c.cred);
      case "-executable":
        return (n) => c.fs.can(n, "x", c.cred);
      case "-true":
        return () => true;
      case "-depth":
        depthFirst = true;
        return () => true;
      case "-print":
        acts = true;
        return (_, p) => (c.out(`${p}\n`), true);
      case "-print0":
        acts = true;
        return (_, p) => (c.out(`${p}\0`), true);
      case "-printf": {
        acts = true;
        const f = value(a);
        return (n, p, d) => {
          const map: Record<string, string> = { p, f: base(p), s: String(c.fs.size(n)), m: n.mode.toString(8), u: c.m.user(n.uid)?.name ?? "", g: c.m.groupName(n.gid), d: String(d), y: { file: "f", dir: "d", link: "l", dev: "c" }[n.type], i: String(n.ino), M: typeLetter(n) + modeString(n.mode), P: p.replace(/^[^/]*\/?/, ""), "%": "%" };
          c.out(f.replace(/%(.)/g, (_, k: string) => map[k] ?? `%${k}`).replace(/\\n/g, "\n").replace(/\\t/g, "\t"));
          return true;
        };
      }
      case "-ls":
        acts = true;
        return (n, p) => (c.out(`${String(n.ino).padStart(9)} ${String(usage(c, n) / 1024).padStart(6)} ${typeLetter(n)}${modeString(n.mode)} ${String(n.nlink).padStart(3)} ${(c.m.user(n.uid)?.name ?? "").padEnd(8)} ${c.m.groupName(n.gid).padEnd(8)} ${String(c.fs.size(n)).padStart(8)} ${lsTime(c, n.mtime)} ${p}\n`), true);
      case "-delete":
        acts = depthFirst = true;
        return (n, p) => {
          if (p === ".") return true;
          try {
            const f = c.fs.find(p, c.sh.cwd, c.cred, false);
            if (n.entries.size) throw new FsError("ENOTEMPTY");
            c.fs.unlink(f.parent, f.name, c.cred);
            return true;
          } catch (e) {
            status = c.fail(`cannot delete ${uq(p)}: ${why(e)}`);
            return false;
          }
        };
      case "-exec":
      case "-ok": {
        acts = true;
        const from = i;
        while (i < args.length && args[i] !== ";" && !(args[i] === "+" && args[i - 1] === "{}")) i++;
        if (i >= args.length) throw new FindErr("missing argument to `-exec'");
        const cmd = args.slice(from, i);
        if (args[i++] === "+") {
          const job = { cmd: cmd.slice(0, -1), files: [] as string[] };
          pending.push(job);
          return (_, p) => (job.files.push(p), true);
        }
        return function* (_n, p) {
          return (yield* c.sh.invoke(cmd.map((x) => x.split("{}").join(p)), c.fds, true)) === 0;
        };
      }
    }
    if (a.startsWith("-")) throw new FindErr(`unknown predicate \`${a}'`);
    throw new FindErr(`paths must precede expression: \`${a}'`);
  };
  let test: Test = () => true;
  try {
    if (i < args.length) {
      test = or();
      if (i < args.length) throw new FindErr(args[i] === ")" ? "you have too many ')'" : `paths must precede expression: \`${args[i]}'`);
    }
  } catch (e) {
    if (!(e instanceof FindErr)) throw e;
    c.err(`find: ${e.message}\n`);
    if (/^paths must/.test(e.message) && c.fs.peek(args[i - 1] ?? "", c.sh.cwd, c.cred)) c.err("find: possible unquoted pattern after predicate `-name'?\n");
    return 1;
  }
  const visit = function* (n: Inode, p: string, d: number): Gen<void> {
    const check = function* (): Gen<void> {
      if (d < minDepth) return;
      if ((yield* yes(test, n, p, d)) && !acts) c.out(`${p}\n`);
    };
    if (!depthFirst) yield* check();
    if (n.type === "dir" && d < maxDepth) {
      if (!c.fs.can(n, "r", c.cred) || !c.fs.can(n, "x", c.cred)) status = c.fail(`${uq(p)}: Permission denied`);
      else for (const [k, v] of [...n.entries]) yield* visit(v, joinPath(p, k), d + 1);
    }
    if (depthFirst) yield* check();
  };
  for (const r of roots)
    try {
      yield* visit(c.node(r, false), r, 0);
    } catch (e) {
      status = c.fail(`${uq(r)}: ${why(e)}`);
    }
  for (const j of pending) if (j.files.length) yield* c.sh.invoke([...j.cmd, ...j.files], c.fds, true);
  return status;
};

/* Names */

files.basename = (c, args) => {
  const o = getopt(args, "as:", { multiple: "a", "suffix:": "s" }, { ordered: true });
  if (!o.rest.length) {
    c.err("basename: missing operand\nTry 'basename --help' for more information.\n");
    return 1;
  }
  const many = o.on.has("a") || o.on.has("s");
  const suffix = o.val.s ?? (many ? "" : (o.rest[1] ?? ""));
  for (const p of many ? o.rest : o.rest.slice(0, 1)) {
    const b = base(p);
    c.out(`${suffix && b !== suffix && b.endsWith(suffix) ? b.slice(0, -suffix.length) : b}\n`);
  }
};
files.dirname = (c, args) => {
  for (const p of args) {
    const s = p.replace(/(.)\/+$/, "$1");
    const k = s.lastIndexOf("/");
    c.out(`${k < 0 ? "." : s.slice(0, k).replace(/\/+$/, "") || "/"}\n`);
  }
  return args.length ? 0 : c.fail("missing operand");
};
files.realpath = files.readlink = (c, args) => {
  const o = getopt(args, "femsnz", {});
  let status = 0;
  for (const p of o.rest) {
    if (c.name === "readlink" && !o.on.size) {
      const n = c.fs.peek(p, c.sh.cwd, c.cred, false);
      if (n?.type !== "link") status = 1;
      else c.out(`${n.target}\n`);
      continue;
    }
    try {
      c.out(`${c.fs.real(p, c.sh.cwd, c.cred)}\n`);
    } catch (e) {
      status = c.name === "realpath" ? c.fail(`${p}: ${why(e)}`) : 1;
    }
  }
  return status;
};
files.mktemp = (c, args) => {
  const dir = args.includes("-d");
  const p = `/tmp/tmp.${Array.from({ length: 10 }, () => "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 57)]).join("")}`;
  if (dir) c.fs.mkdir(p, "/", c.cred, 0, 0o700);
  else c.fs.openWrite(p, "/", c.cred, 0o177);
  c.out(`${p}\n`);
};

/** The date words that `date -d` and `touch -d` accept here. */
export function parseDate(s: string, now: number): number | null {
  const t = s.trim().toLowerCase();
  const d = new Date(now);
  if (t === "now" || t === "today" || t === "") return now;
  if (t === "yesterday") return d.setDate(d.getDate() - 1);
  if (t === "tomorrow") return d.setDate(d.getDate() + 1);
  if (/^@\d+$/.test(t)) return Number(t.slice(1)) * 1000;
  const rel = t.match(/^([-+]?\d+)\s*(second|sec|minute|min|hour|day|week|month|year)s?(\s+ago)?$/) ?? t.match(/^(next|last)\s+(day|week|month|year)()$/);
  if (rel) {
    const n = (rel[1] === "next" ? 1 : rel[1] === "last" ? -1 : Number(rel[1])) * (rel[3] ? -1 : 1);
    const u = rel[2];
    if (u.startsWith("sec")) return now + n * 1000;
    if (u.startsWith("min")) return now + n * 60_000;
    if (u === "hour") return now + n * 3_600_000;
    if (u === "day") return d.setDate(d.getDate() + n);
    if (u === "week") return d.setDate(d.getDate() + 7 * n);
    if (u === "month") return d.setMonth(d.getMonth() + n);
    return d.setFullYear(d.getFullYear() + n);
  }
  const abs = t.match(/^(\d{4})-(\d\d?)-(\d\d?)(?:[ t](\d\d?):(\d\d)(?::(\d\d))?)?(\s+[-+]?\d+\s*[a-z]+(\s+ago)?)?$/);
  if (abs) {
    const [y, mo, day, h, mi, se] = abs.slice(1, 7).map((x) => Number(x ?? 0));
    const r = new Date(y, mo - 1, day, h, mi, se);
    if (r.getMonth() !== mo - 1 || r.getDate() !== day || h > 23 || mi > 59) return null;
    return abs[7] ? parseDate(abs[7], r.getTime()) : r.getTime();
  }
  const time = t.match(/^(\d\d?):(\d\d)$/);
  if (time) return d.setHours(Number(time[1]), Number(time[2]), 0, 0);
  const other = /^\d*\s*[a-z]{3,}\b/.test(t) ? Date.parse(s) : NaN;
  return Number.isNaN(other) ? null : other;
}

export { byteLength, pad2 };
