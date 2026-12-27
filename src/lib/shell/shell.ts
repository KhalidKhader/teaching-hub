// The machine (files, users, jobs, clock) and the Bash interpreter.
// Commands are generators: they yield an event when they need the user or time,
// so an endless loop or a waiting `read` never blocks the page.
import { calc, MathErr } from "./arith";
import { Parser, SyntaxErr, type AndOr, type Assign, type Command, type Cond, type List, type Part, type Pipeline, type Redir, type Word } from "./parse";
import { escapeGlob, glob, globSource, hasGlob, posix, unescapeGlob } from "./regex";
import { notHere, UsageErr } from "./util";
import { FsError, Vfs, normalize, type Cred, type Inode } from "./vfs";

export type Event =
  /** Needs a line from the keyboard. Answer: the text, or null for Ctrl+D. */
  | { t: "line"; silent?: boolean }
  | { t: "sleep"; ms: number }
  /** Opens an editor. The screen writes the file through `save`. */
  | { t: "edit"; app: "nano" | "vim"; name: string; text: string; isNew: boolean; save: (text: string, name?: string) => string | null }
  | { t: "page"; name: string; text: string }
  | { t: "clear" }
  /** A chance to repaint and to react to Ctrl+C. */
  | { t: "tick" }
  /** With `trace` on: the line about to run. */
  | { t: "step"; line: number; text: string; shell: Shell };
export type Gen<T> = Generator<Event, T, string | null | undefined>;

/* Streams */

export interface Stream {
  tty: boolean;
  write(s: string): void;
  /** Next line with its newline, or null at the end. */
  line(): Gen<string | null>;
  rest(): Gen<string>;
  /** Size of the file behind "<". */
  bytes?(): number;
}

const badFd = (): never => {
  throw new Error("Bad file descriptor");
};

class Tty implements Stream {
  tty = true;
  constructor(
    private m: Machine,
    private fd: 1 | 2,
  ) {}
  write(s: string) {
    this.m.onOutput(s, this.fd);
  }
  *line(): Gen<string | null> {
    const s = yield { t: "line", silent: this.m.silent };
    return s === null || s === undefined ? null : `${s}\n`;
  }
  *rest(): Gen<string> {
    let all = "";
    for (;;) {
      const l = yield* this.line();
      if (l === null) return all;
      all += l;
    }
  }
}

/** A pipe, a here-document or captured output. */
export class Buf implements Stream {
  tty = false;
  private pos = 0;
  constructor(
    public data = "",
    private quota = Infinity,
  ) {}
  write(s: string) {
    this.data += s;
    if (this.quota < Infinity && (this.quota -= s.split("\n").length - 1) <= 0) throw new PipeClosed();
    if (this.data.length > 5_000_000) throw new StopErr("too much output");
  }
  *line(): Gen<string | null> {
    if (this.pos >= this.data.length) return null;
    const e = this.data.indexOf("\n", this.pos);
    const end = e < 0 ? this.data.length : e + 1;
    const s = this.data.slice(this.pos, end);
    this.pos = end;
    return s;
  }
  *rest(): Gen<string> {
    const s = this.data.slice(this.pos);
    this.pos = this.data.length;
    return s;
  }
}

class FileStream implements Stream {
  tty = false;
  pos = 0;
  constructor(
    public node: Inode,
    private fs: Vfs,
    private append = false,
    private canRead = false,
  ) {}
  write(s: string) {
    if (this.canRead) badFd();
    if (this.node.type === "dev") return;
    const old = this.node.content;
    if (old.length > 5_000_000) throw new StopErr("too much output");
    if (this.append) this.fs.write(this.node, old + s);
    else {
      this.fs.write(this.node, old.slice(0, this.pos) + s + old.slice(this.pos + s.length));
      this.pos += s.length;
    }
  }
  bytes() {
    return this.fs.size(this.node);
  }
  private get data() {
    return this.node.gen ? this.node.gen() : this.node.content;
  }
  *line(): Gen<string | null> {
    const d = this.data;
    if (this.pos >= d.length) return null;
    const e = d.indexOf("\n", this.pos);
    const end = e < 0 ? d.length : e + 1;
    const s = d.slice(this.pos, end);
    this.pos = end;
    return s;
  }
  *rest(): Gen<string> {
    const s = this.data.slice(this.pos);
    this.pos = this.data.length;
    return s;
  }
}

/* Control flow */

/** The reader of a pipe (head) has ended: the writer stops, as with SIGPIPE. */
class PipeClosed extends Error {}
/** Lines that a stage may write before the next stage. Only "head" needs less than all. */
function quota(next: Command): number {
  if (next.t !== "simple" || next.words[0]?.text !== "head" || next.words.some((w) => /^-(c|-bytes|n-|n$)/.test(w.text) && !/^-n$/.test(w.text))) return Infinity;
  const n = next.words.map((w) => w.text).join(" ").match(/-(?:n ?)?(\d+)/);
  return Math.max(1000, Number(n?.[1] ?? 10));
}

export class StopErr extends Error {}
class ExitErr extends Error {
  constructor(public code: number) {
    super("exit");
  }
}
class Jump extends Error {
  constructor(
    public kind: "break" | "continue" | "return",
    public n: number,
  ) {
    super(kind);
  }
}
/** An expansion error: Bash gives up the rest of the line. */
class Discard extends Error {}
/** An error that ends the current command (or script) with a message. */
export class ShellErr extends Error {
  constructor(
    message: string,
    public code = 1,
  ) {
    super(message);
  }
}

export interface Var {
  v: string;
  exported?: boolean;
  readonly?: boolean;
  integer?: boolean;
  /** Arrays: index or key to value. */
  items?: Map<string, string>;
  assoc?: boolean;
  declared?: boolean; // `local x` without a value
}

export interface Job {
  id: number;
  pid: number;
  text: string;
  ends: number; // clock time when it finishes
  state: "Running" | "Stopped" | "Done" | "Terminated" | "Killed" | "Exit";
  status: number;
  left?: number; // time left when stopped
  /** The shell that started it: each shell sees only its own jobs. */
  owner: number;
}

export interface User {
  name: string;
  uid: number;
  gid: number;
  groups: number[];
  home: string;
}

export type Program = (c: Ctx, args: string[]) => number | void | Gen<number | void>;

/** What a program sees: its arguments, streams and shell. */
export class Ctx {
  constructor(
    public sh: Shell,
    public name: string,
    public fds: Stream[],
  ) {}
  get m() {
    return this.sh.m;
  }
  get fs() {
    return this.sh.m.fs;
  }
  get cred() {
    return this.sh.cred;
  }
  get tty() {
    return this.fds[1].tty;
  }
  out(s: string) {
    if (s) this.fds[1].write(s);
  }
  err(s: string) {
    this.fds[2].write(s);
  }
  fail(msg: string, code = 1): number {
    this.err(`${this.name}: ${msg}\n`);
    return code;
  }
  line() {
    return this.fds[0].line();
  }
  stdin() {
    return this.fds[0].rest();
  }
  node(path: string, follow = true) {
    return this.fs.get(path, this.sh.cwd, this.cred, follow);
  }
  /** Reads a file, or standard input for "-". */
  *read(path: string): Gen<string> {
    return path === "-" ? yield* this.stdin() : this.fs.read(this.node(path), this.cred);
  }
}

export interface MachineOptions {
  now?: () => number;
  /** Most commands one run may execute before it is stopped. */
  limit?: number;
}

export class Machine {
  fs: Vfs;
  users: User[] = [];
  groups = new Map<string, number>();
  programs = new Map<string, Program>();
  host = "ubuntu";
  jobs: Job[] = [];
  history: string[] = [];
  pid = 5400;
  booted: number;
  skew = 0; // time passed in `sleep` without waiting
  silent = false;
  trace = false;
  limit: number;
  steps = 0;
  now: () => number;
  onOutput: (s: string, fd: 1 | 2) => void = () => {};
  manual: (name: string) => string | null = () => null;
  shell!: Shell;
  private realNow: () => number;

  constructor(o: MachineOptions = {}) {
    this.realNow = o.now ?? Date.now;
    this.now = () => this.realNow() + this.skew;
    this.limit = o.limit ?? Infinity;
    this.booted = this.now() - 47 * 60_000;
    this.fs = new Vfs(() => this.now());
  }

  user(uid: number) {
    return this.users.find((u) => u.uid === uid);
  }
  groupName(gid: number) {
    for (const [n, g] of this.groups) if (g === gid) return n;
    return String(gid);
  }

  /** An independent copy, used to grade answers without touching the student's files. */
  clone(): Machine {
    const c = new Machine({ now: this.realNow, limit: this.limit });
    c.skew = this.skew;
    c.fs = this.fs.clone(() => c.now());
    c.users = this.users;
    c.groups = this.groups;
    c.programs = this.programs;
    c.host = this.host;
    c.jobs = this.jobs.map((j) => ({ ...j }));
    c.history = [...this.history];
    c.pid = this.pid;
    c.booted = this.booted;
    c.manual = this.manual;
    c.shell = this.shell.copyTo(c);
    return c;
  }

  /** Marks background jobs that have finished by now. */
  settle() {
    for (const j of this.jobs) if (j.state === "Running" && j.ends <= this.now()) j.state = j.status ? "Exit" : "Done";
  }
}

type Field = { s: string; pat: string; keep: boolean };

const DECLARE = /^(export|declare|local|typeset|readonly)$/;
const SPECIAL = /^([@*#?$!0-9-]|\d+)$/;

export class Shell {
  vars = new Map<string, Var>();
  funcs = new Map<string, Command>();
  aliases = new Map<string, string>();
  cwd = "/";
  name = "bash"; // $0
  args: string[] = [];
  umask = 0o022;
  status = 0;
  cred: Cred = { uid: 0, gid: 0, groups: [] };
  fds: Stream[];
  pid: number;
  ppid = 1;
  lastBg = 0;
  interactive = false;
  opts = { e: false, u: false, x: false, n: false, pipefail: false };
  line = 1;
  lastArg = "";
  started: number;
  exitTrap = "";
  sourced = 0; // inside `source file`
  owner: number;
  private frames: Map<string, Var | undefined>[] = [];
  private loops = 0;
  private quietErr = 0; // inside a condition: set -e does not apply
  private depth = 0;

  constructor(public m: Machine) {
    this.fds = [new Tty(m, 1), new Tty(m, 1), new Tty(m, 2)];
    this.pid = m.pid++;
    this.owner = this.pid;
    this.started = m.now();
  }

  copyTo(m: Machine): Shell {
    const s = new Shell(m);
    m.pid--;
    this.copyInto(s);
    s.pid = this.pid;
    s.fds = [new Tty(m, 1), new Tty(m, 1), new Tty(m, 2)];
    return s;
  }
  private copyInto(s: Shell) {
    for (const [k, v] of this.vars) s.vars.set(k, { ...v, items: v.items && new Map(v.items) });
    s.funcs = new Map(this.funcs);
    s.aliases = new Map(this.aliases);
    s.cwd = this.cwd;
    s.name = this.name;
    s.args = [...this.args];
    s.umask = this.umask;
    s.status = this.status;
    s.cred = this.cred;
    s.ppid = this.ppid;
    s.lastBg = this.lastBg;
    s.owner = this.owner;
    s.opts = { ...this.opts };
    s.line = this.line;
    s.interactive = this.interactive;
    s.lastArg = this.lastArg;
    s.started = this.started;
    s.depth = this.depth;
  }
  /** ( … ), pipelines and $(…): a copy that keeps the variables. */
  subshell(fds = this.fds): Shell {
    const s = new Shell(this.m);
    this.m.pid--;
    this.copyInto(s);
    s.pid = this.pid;
    s.fds = [...fds];
    s.frames = this.frames.length ? [new Map()] : [];
    s.quietErr = this.quietErr;
    s.level = this.level;
    return s;
  }
  /** A new process: only exported variables pass. */
  child(name: string, args: string[], fds: Stream[]): Shell {
    const s = new Shell(this.m);
    for (const [k, v] of this.vars) if (v.exported && !v.items) s.vars.set(k, { v: v.v, exported: true });
    s.cwd = this.cwd;
    s.name = name;
    s.args = args;
    s.umask = this.umask;
    s.cred = this.cred;
    s.ppid = this.pid;
    s.fds = [...fds];
    s.depth = this.depth + 1;
    if (s.depth > 60) throw new StopErr("too many scripts calling each other");
    return s;
  }

  /* Variables */

  get(name: string): string | undefined {
    if (SPECIAL.test(name)) {
      switch (name) {
        case "?": return String(this.status);
        case "#": return String(this.args.length);
        case "$": return String(this.pid);
        case "!": return this.lastBg ? String(this.lastBg) : "";
        case "-": return `h${this.opts.e ? "e" : ""}${this.interactive ? "i" : ""}${this.opts.u ? "u" : ""}${this.opts.x ? "x" : ""}B`;
        case "@":
        case "*": return this.args.length ? this.args.join(" ") : undefined;
        case "0": return this.name;
        default: return this.args[Number(name) - 1];
      }
    }
    const v = this.vars.get(name);
    if (v) return v.items ? v.items.get("0") : v.declared ? undefined : v.v;
    switch (name) {
      case "RANDOM": return String(Math.floor(Math.random() * 32768));
      case "SECONDS": return String(Math.floor((this.m.now() - this.started) / 1000));
      case "LINENO": return String(this.line);
      case "UID":
      case "EUID": return String(this.cred.uid);
      case "PPID": return String(this.ppid);
      case "HOSTNAME": return this.m.host;
      case "BASH_VERSION": return "5.2.21(1)-release";
      case "IFS": return " \t\n";
      case "_": return this.lastArg;
    }
    return undefined;
  }

  set(name: string, value: string, index?: string): void {
    const m = name.match(/^(\w+)\[(.*)\]$/);
    if (m) return this.set(m[1], value, this.vars.get(m[1])?.assoc ? m[2] : String(this.math(m[2])));
    let v = this.vars.get(name);
    if (v?.readonly) throw new ShellErr(`${name}: readonly variable`);
    if (!v) this.vars.set(name, (v = { v: "" }));
    if (v.integer) value = String(this.math(value));
    v.declared = false;
    if (index !== undefined) {
      v.items ??= new Map(v.v ? [["0", v.v]] : []);
      v.items.set(index, value);
    } else if (v.items) v.items.set("0", value);
    else v.v = value;
  }

  unset(name: string): boolean {
    const m = name.match(/^(\w+)\[(.*)\]$/);
    const v = this.vars.get(m ? m[1] : name);
    if (v?.readonly) return false;
    if (m) v?.items?.delete(v.assoc ? m[2] : String(this.math(m[2])));
    else if (!this.vars.delete(name)) this.funcs.delete(name);
    return true;
  }

  /** local: remembers the outer value until the function returns. */
  localize(name: string): boolean {
    const f = this.frames[this.frames.length - 1];
    if (!f) return false;
    if (!f.has(name)) {
      f.set(name, this.vars.get(name));
      this.vars.set(name, { v: "", declared: true });
    }
    return true;
  }

  math(expr: string): bigint {
    return calc(expr, {
      get: (n) => {
        const m = n.match(/^(\w+)\[(.*)\]$/);
        const v = m ? this.vars.get(m[1])?.items?.get(this.vars.get(m[1])?.assoc ? m[2] : String(this.math(m[2]))) : this.get(n);
        if (v === undefined && this.opts.u) throw new ShellErr(`${n}: unbound variable`, 127);
        return v ?? "";
      },
      set: (n, v) => this.set(n, v),
    });
  }

  /* Messages */

  get where(): string {
    return this.interactive ? "bash: " : `${this.name}: line ${this.line}: `;
  }
  warn(msg: string) {
    this.fds[2].write(`${this.where}${msg}\n`);
  }

  /* Expansion */

  private *param(p: Extract<Part, { t: "param" }>, quoted: boolean): Gen<string | string[]> {
    let name = p.name;
    if (p.indirect) {
      if (p.index && "@*".includes(p.index.text)) return [...(this.vars.get(name)?.items?.keys() ?? (this.get(name) === undefined ? [] : ["0"]))];
      name = this.get(name) ?? "";
    }
    let value: string | string[] | undefined;
    if (p.index) {
      const v = this.vars.get(name);
      if ("@*".includes(p.index.text)) {
        const items = v?.items ? this.sorted(v) : v && !v.declared ? [v.v] : [];
        value = p.index.text === "*" && quoted ? items.join((this.get("IFS") ?? " ")[0] ?? "") : items;
      } else {
        const raw = yield* this.text(p.index);
        const i = v?.assoc ? raw : String(this.math(raw));
        value = v?.items ? v.items.get(i.startsWith("-") && !v.assoc ? String(Math.max(-1, ...[...v.items.keys()].map(Number)) + 1 + Number(i)) : i) : i === "0" ? this.get(name) : undefined;
      }
    } else if (name === "@") value = [...this.args];
    else if (name === "*") value = quoted ? this.args.join((this.get("IFS") ?? " ")[0] ?? "") : [...this.args];
    else value = this.get(name);

    if (p.length) {
      if (Array.isArray(value) || name === "@" || name === "*") return String(Array.isArray(value) ? value.length : this.args.length);
      if (value === undefined && this.opts.u) throw new ShellErr(`${name}: unbound variable`, 127);
      return String([...(value ?? "")].length);
    }
    const op = p.op;
    if (op && /^:?[-=+?]$/.test(op)) {
      const empty = value === undefined || (op[0] === ":" && (Array.isArray(value) ? value.join("") : value) === "") || (Array.isArray(value) && !value.length);
      const kind = op[op.length - 1];
      if (kind === "+") return empty ? "" : yield* this.text(p.arg!);
      if (!empty) return value!;
      const alt = yield* this.text(p.arg!);
      if (kind === "=") this.set(name, alt);
      if (kind === "?") throw new ShellErr(`${name}: ${alt || "parameter null or not set"}`, 127);
      return alt;
    }
    if (value === undefined) {
      if (this.opts.u && name !== "@" && name !== "*") throw new ShellErr(`${name}: unbound variable`, 127);
      value = "";
    }
    if (!op) return value;
    if (op === ":") {
      const off = Number(this.math(yield* this.text(p.arg!)));
      const len = p.arg2 ? Number(this.math(yield* this.text(p.arg2))) : undefined;
      const list = Array.isArray(value) ? (name === "@" ? [this.name, ...value] : value) : [...value];
      const from = off < 0 ? Math.max(0, list.length + off) : off;
      if (len !== undefined && len < 0 && Array.isArray(value)) throw new ShellErr(`${len}: substring expression < 0`);
      const part = list.slice(from, len === undefined ? undefined : len < 0 ? list.length + len : from + len);
      return Array.isArray(value) ? part : part.join("");
    }
    const pat = p.arg ? yield* this.pattern(p.arg) : "";
    const to = p.arg2 ? yield* this.text(p.arg2) : "";
    const one = (s: string): string => {
      switch (op) {
        case "#":
        case "##": {
          const r = glob(pat);
          for (let k = 0; k <= s.length; k++) {
            const n = op === "#" ? k : s.length - k;
            if (r.test(s.slice(0, n))) return s.slice(n);
          }
          return s;
        }
        case "%":
        case "%%": {
          const r = glob(pat);
          for (let k = 0; k <= s.length; k++) {
            const n = op === "%" ? s.length - k : k;
            if (r.test(s.slice(n))) return s.slice(0, n);
          }
          return s;
        }
        case "/": return pat ? s.replace(new RegExp(globSource(pat)), () => to) : s;
        case "//": return pat ? s.replace(new RegExp(globSource(pat), "g"), (x) => (x ? to : "")) : s;
        case "/#": return s.replace(new RegExp(`^(?:${globSource(pat)})`), () => to);
        case "/%": return s.replace(new RegExp(`(?:${globSource(pat)})$`), () => to);
        case "^": return s && (!pat || glob(pat).test(s[0])) ? s[0].toUpperCase() + s.slice(1) : s;
        case "^^": return pat ? [...s].map((c) => (glob(pat).test(c) ? c.toUpperCase() : c)).join("") : s.toUpperCase();
        case ",": return s ? s[0].toLowerCase() + s.slice(1) : s;
        case ",,": return s.toLowerCase();
        case "@U": return s.toUpperCase();
        case "@u": return s ? s[0].toUpperCase() + s.slice(1) : s;
        case "@L": return s.toLowerCase();
        case "@Q": return `'${s.replace(/'/g, `'\\''`)}'`;
        default: return s;
      }
    };
    return Array.isArray(value) ? value.map(one) : one(value);
  }

  sorted(v: Var): string[] {
    if (!v.items) return [v.v];
    if (v.assoc) return [...v.items.values()];
    return [...v.items].sort((a, b) => Number(a[0]) - Number(b[0])).map((x) => x[1]);
  }

  private *capture(list: List): Gen<string> {
    const buf = new Buf();
    const s = this.subshell([this.fds[0], buf, this.fds[2]]);
    s.interactive = false;
    s.name = this.name;
    s.level = this.level + 1;
    this.status = yield* s.isolated(list);
    this.subRan = true;
    return buf.data.replace(/\n+$/, "");
  }
  private subRan = false;
  private level = 1; // how many $( ) we are in

  private *expandParts(parts: Part[], fields: Field[], split: boolean, dq = false): Gen<void> {
    const cur = () => fields[fields.length - 1];
    const add = (s: string, quoted: boolean) => {
      const f = cur();
      f.s += s;
      f.pat += quoted ? escapeGlob(s) : s;
      if (quoted) f.keep = true;
    };
    const fresh = () => fields.push({ s: "", pat: "", keep: false });
    for (const p of parts) {
      if (p.t === "lit") add(p.v, false);
      else if (p.t === "quoted") add(p.v, true);
      else if (p.t === "dq") {
        const onlyAt = p.parts.length === 1 && p.parts[0].t === "param" && (p.parts[0].name === "@" || p.parts[0].index?.text === "@");
        if (!onlyAt) cur().keep = true;
        yield* this.expandParts(p.parts, fields, split, true);
      } else {
        let v: string | string[];
        if (p.t === "param") v = yield* this.param(p, dq);
        else if (p.t === "sub") v = yield* this.capture(p.list);
        else v = String(this.math(yield* this.text(p.expr)));
        if (dq) {
          if (Array.isArray(v)) {
            if (!split) add(v.join(" "), true);
            else
              v.forEach((x, i) => {
                if (i) fresh();
                add(x, true);
              });
          } else add(v, true);
          continue;
        }
        const list = Array.isArray(v) ? v : [v];
        if (!split) {
          add(list.join(" "), false);
          continue;
        }
        const ifs = this.get("IFS") ?? " \t\n";
        const ws = [...ifs].filter((c) => " \t\n".includes(c)).join("");
        const other = [...ifs].filter((c) => !" \t\n".includes(c)).join("");
        list.forEach((x, i) => {
          if (i && (cur().s || cur().keep)) fresh();
          for (let k = 0; k < x.length; ) {
            const c = x[k];
            if (ws.includes(c)) {
              while (k < x.length && ws.includes(x[k])) k++;
              if (other.includes(x[k] ?? "\0")) continue;
              if (cur().s || cur().keep) fresh();
            } else if (other.includes(c)) {
              k++;
              cur().keep ||= !cur().s;
              while (k < x.length && ws.includes(x[k])) k++;
              if (k < x.length) fresh();
              else if (cur().s || cur().keep) fresh();
            } else {
              add(c, false);
              k++;
            }
          }
        });
      }
    }
  }

  /** One string: no splitting, no file name matching. */
  *text(w: Word): Gen<string> {
    const f: Field[] = [{ s: "", pat: "", keep: true }];
    yield* this.expandParts(this.tilde(w.parts), f, false);
    return f.map((x) => x.s).join(" ");
  }
  /** A pattern in which quoted characters are ordinary. */
  private *pattern(w: Word): Gen<string> {
    const f: Field[] = [{ s: "", pat: "", keep: true }];
    yield* this.expandParts(this.tilde(w.parts), f, false);
    return f.map((x) => x.pat).join(" ");
  }

  private tilde(parts: Part[], assignment = false): Part[] {
    const p = parts[0];
    if (p?.t !== "lit") return parts;
    const put = (s: string) => {
      const m = s.match(/^~(\w*)(?=\/|$|:)/);
      if (!m || (m[0].length === s.length && parts.length > 1)) return null;
      const home = m[1] ? this.m.users.find((u) => u.name === m[1])?.home : (this.get("HOME") ?? this.m.user(this.cred.uid)?.home);
      return home ? { home, rest: s.slice(m[0].length) } : null;
    };
    const r = put(p.v);
    if (r) return [{ t: "quoted", v: r.home }, { t: "lit", v: r.rest }, ...parts.slice(1)];
    if (assignment && p.v.includes(":~")) return [{ t: "lit", v: p.v.replace(/:~(?=\/|$|:)/g, `:${this.get("HOME") ?? ""}`) }, ...parts.slice(1)];
    return parts;
  }

  *words(list: Word[]): Gen<string[]> {
    const out: string[] = [];
    const declare = DECLARE.test(list[0]?.text ?? "");
    for (const w of list) {
      // export NAME=value works like an assignment: ~ after "=", no splitting.
      const name = declare && w.parts[0]?.t === "lit" ? w.parts[0].v.match(/^[A-Za-z_]\w*\+?=/)?.[0] : undefined;
      if (name) {
        const [p, ...rest] = w.parts;
        const value: Part[] = [{ t: "lit", v: (p as { v: string }).v.slice(name.length) }, ...rest];
        out.push(name + (yield* this.text({ parts: this.tilde(value, true), text: "" })));
        continue;
      }
      for (const parts of braces(w.parts)) {
        const fields: Field[] = [{ s: "", pat: "", keep: false }];
        yield* this.expandParts(this.tilde(parts), fields, true);
        for (const f of fields) {
          if (!f.s && !f.keep) continue;
          const hits = hasGlob(f.pat) ? this.glob(f.pat) : [];
          if (hits.length) out.push(...hits);
          else out.push(f.s);
        }
      }
    }
    return out;
  }

  /** File names that match a pattern, in the order of the en_US locale. */
  glob(pat: string): string[] {
    const abs = pat.startsWith("/");
    let found = [abs ? "/" : ""];
    const segs = pat.split("/").filter((s, i, a) => s || i === a.length - 1);
    segs.forEach((seg, i) => {
      const last = i === segs.length - 1;
      const next: string[] = [];
      for (const base of found) {
        if (!seg) {
          if (this.m.fs.peek(base || ".", this.cwd, this.cred)?.type === "dir") next.push(base);
          continue;
        }
        const plain = unescapeGlob(seg);
        if (!hasGlob(seg)) {
          if (this.m.fs.peek(base + plain, this.cwd, this.cred, !last)) next.push(base + plain + (last ? "" : "/"));
          continue;
        }
        const dir = this.m.fs.peek(base || ".", this.cwd, this.cred);
        if (dir?.type !== "dir" || !this.m.fs.can(dir, "r", this.cred)) continue;
        const r = glob(seg);
        const names = [...dir.entries.keys()].filter((n) => r.test(n) && (n[0] !== "." || seg[0] === "."));
        for (const n of names) if (last || this.m.fs.peek(base + n, this.cwd, this.cred)?.type === "dir") next.push(base + n + (last ? "" : "/"));
      }
      found = next;
    });
    return found.sort(collate);
  }

  /* Running */

  /** Runs source text. Returns the exit status. */
  *run(src: string): Gen<number> {
    const p = new Parser(src, this.interactive ? this.aliases : new Map());
    try {
      for (;;) {
        let l: List | null;
        try {
          l = p.next();
        } catch (e) {
          if (!(e instanceof SyntaxErr)) throw e;
          const at = this.interactive ? "bash: " : `${this.name}: line ${e.line}: `;
          this.fds[2].write(`${at}${e.message}\n${e.source && !this.interactive ? `${at}\`${e.source}'\n` : ""}`);
          return (this.status = 2);
        }
        if (!l) break;
        if (this.opts.n) continue;
        try {
          yield* this.list(l);
        } catch (e) {
          if (e instanceof Discard) this.status = 1;
          else if (e instanceof Jump && e.kind === "return") {
            this.warn("return: can only `return' from a function or sourced script");
            this.status = 2;
          } else throw e;
        }
      }
    } catch (e) {
      if (e instanceof ExitErr) this.status = e.code;
      else if (e instanceof Jump) this.status = e.kind === "return" ? e.n : this.status;
      else throw e;
    }
    if (this.exitTrap && !this.interactive) {
      const t = this.exitTrap;
      this.exitTrap = "";
      const s = this.status;
      yield* this.run(t);
      this.status = s;
    }
    return this.status;
  }

  /** Runs a subshell: exit, break and return stay inside. */
  *isolated(l: List): Gen<number> {
    try {
      yield* this.list(l);
    } catch (e) {
      if (e instanceof ExitErr) return e.code;
      if (e instanceof Jump) return e.kind === "return" ? e.n : this.status;
      if (e instanceof Discard) return 1;
      throw e;
    }
    return this.status;
  }

  exit(code: number): never {
    throw new ExitErr(code & 255);
  }
  jump(kind: "break" | "continue" | "return", n: number): never {
    throw new Jump(kind, n);
  }
  get inLoop() {
    return this.loops;
  }
  get inFunction() {
    return this.frames.length > 0;
  }

  *list(l: List): Gen<number> {
    for (const item of l) yield* this.andOr(item);
    return this.status;
  }

  private *andOr(a: AndOr): Gen<void> {
    if (a.background) {
      yield* this.background(a);
      return;
    }
    // With set -e only the last command of a && b || c can end the script.
    if (a.rest.length) this.quietErr++;
    let ran = 0;
    try {
      yield* this.pipeline(a.first);
      for (let i = 0; i < a.rest.length; i++) {
        const r = a.rest[i];
        if ((r.op === "&&") !== (this.status === 0)) continue;
        ran = i + 1;
        yield* this.pipeline(r.p);
      }
    } finally {
      if (a.rest.length) this.quietErr--;
    }
    const last = ran === a.rest.length;
    if (this.status !== 0 && this.opts.e && !this.quietErr && last && !(a.rest.length ? a.rest[a.rest.length - 1].p : a.first).negate) this.exit(this.status);
  }

  myJobs(): Job[] {
    return this.m.jobs.filter((j) => j.owner === this.owner);
  }
  private *background(a: AndOr): Gen<void> {
    const pid = this.m.pid++;
    const id = Math.max(0, ...this.myJobs().map((j) => j.id)) + 1;
    const job: Job = { id, pid, owner: this.owner, text: a.text, ends: this.m.now(), state: "Running", status: 0 };
    const c = a.first.cmds[0];
    this.lastBg = pid;
    if (!a.rest.length && a.first.cmds.length === 1 && c.t === "simple" && c.words[0]?.text === "sleep" && c.words[1]) {
      const w = yield* this.words(c.words.slice(1));
      job.ends = this.m.now() + w.reduce((s, x) => s + seconds(x) * 1000, 0);
      if (this.interactive) this.fds[2].write(`[${id}] ${pid}\n`);
    } else {
      if (this.interactive) this.fds[2].write(`[${id}] ${pid}\n`);
      const s = this.subshell([new Buf(), this.fds[1], this.fds[2]]);
      job.status = yield* s.isolated([{ ...a, background: false }]);
      job.ends = this.m.now();
      job.state = job.status ? "Exit" : "Done";
    }
    this.m.jobs.push(job);
    this.status = 0;
  }

  private *pipeline(p: Pipeline): Gen<void> {
    if (p.cmds.length === 1) {
      yield* this.command(p.cmds[0], this.fds);
      this.pipeStatus([this.status]);
    } else {
      // Stages run one after the other; each one reads what the previous wrote.
      let input: Stream = this.fds[0];
      let fail = 0;
      const codes: number[] = [];
      for (let i = 0; i < p.cmds.length; i++) {
        const last = i === p.cmds.length - 1;
        const out = last ? this.fds[1] : new Buf("", quota(p.cmds[i + 1]));
        const s = this.subshell([input, out, p.both[i] ? out : this.fds[2]]);
        try {
          yield* s.command(p.cmds[i], s.fds);
          this.status = s.status;
        } catch (e) {
          if (e instanceof ExitErr) this.status = e.code;
          else if (e instanceof PipeClosed) this.status = 141;
          else if (e instanceof Jump) this.status = s.status;
          else if (e instanceof Discard) this.status = 1;
          else throw e;
        }
        codes.push(this.status);
        if (this.status) fail = this.status;
        if (!last) input = out;
      }
      if (this.opts.pipefail && fail) this.status = fail;
      this.pipeStatus(codes);
    }
    if (p.negate) this.status = this.status ? 0 : 1;
  }

  private pipeStatus(codes: number[]) {
    this.vars.set("PIPESTATUS", { v: "", items: new Map(codes.map((c, i) => [String(i), String(c)])) });
  }

  private *open(list: Redir[], base: Stream[]): Gen<Stream[]> {
    if (!list.length) return base;
    const fds = [...base];
    for (const r of list) {
      if (r.body || r.op === "<<<") {
        fds[r.fd] = new Buf(r.body ? yield* this.text(r.body) : `${yield* this.text(r.target)}\n`);
        continue;
      }
      const names = yield* this.words([r.target]);
      if (names.length !== 1) throw new ShellErr(`${r.target.text}: ambiguous redirect`);
      const name = names[0];
      if ((r.op === ">&" || r.op === "<&") && /^\d+$/.test(name)) {
        if (!fds[Number(name)]) throw new ShellErr(`${name}: Bad file descriptor`);
        fds[r.fd] = fds[Number(name)];
        continue;
      }
      if (r.op === "<&" && name === "-") continue;
      try {
        if (r.op === "<" || r.op === "<>") {
          const n = this.m.fs.get(name, this.cwd, this.cred);
          if (n.type !== "dir") this.m.fs.read(n, this.cred);
          fds[r.fd] = n.type === "dir" ? new DirStream() : new FileStream(n, this.m.fs, false, r.op === "<");
        } else {
          const abs = normalize(name, this.cwd);
          if (abs === "/dev/stdout" || abs === "/dev/tty" || abs === "/dev/stderr") {
            fds[r.fd] = fds[abs === "/dev/stderr" ? 2 : 1];
            continue;
          }
          const n = this.m.fs.openWrite(name, this.cwd, this.cred, this.umask);
          const append = r.op.endsWith(">>");
          if (!append && n.type === "file") this.m.fs.write(n, "");
          const s = new FileStream(n, this.m.fs, append);
          if (r.op === "&>" || r.op === "&>>" || r.op === ">&") fds[1] = fds[2] = s;
          else fds[r.fd] = s;
        }
      } catch (e) {
        if (e instanceof FsError) throw new ShellErr(`${name}: ${e.message}`);
        throw e;
      }
    }
    return fds;
  }

  private *command(c: Command, fds: Stream[]): Gen<void> {
    this.m.steps++;
    if (this.m.steps > this.m.limit) throw new StopErr("stopped after too many commands. Is there an endless loop?");
    if (this.m.steps % 200 === 0) yield { t: "tick" };
    this.line = c.line;
    if (c.t === "simple") {
      yield* this.simple(c, fds);
      return;
    }
    if (c.t === "func") {
      this.funcs.set(c.name, c.body);
      this.status = 0;
      return;
    }
    const outer = this.fds;
    try {
      this.fds = yield* this.open(c.redirs, fds);
      yield* this.compound(c);
    } catch (e) {
      if (!this.report(e, c.t !== "math" && c.t !== "cond")) throw e;
    } finally {
      this.fds = outer;
    }
  }

  /** Prints errors that end only this command. In a script, expansion errors end the script. */
  private report(e: unknown, discard = true): boolean {
    if (e instanceof MathErr) {
      this.warn(e.message);
      this.status = 1;
      if (discard) throw new Discard();
      return true;
    }
    if (e instanceof ShellErr) {
      this.warn(e.message);
      this.status = e.code === 127 ? 127 : e.code;
      if (e.code === 127 && !this.interactive) this.exit(e.code === 127 && /unbound/.test(e.message) ? 1 : e.code);
      if (/unbound|not set/.test(e.message)) this.status = 1;
      if (/unbound|not set|readonly/.test(e.message)) throw new Discard();
      return true;
    }
    return false;
  }

  private *test(l: List): Gen<boolean> {
    this.quietErr++;
    try {
      yield* this.list(l);
    } finally {
      this.quietErr--;
    }
    return this.status === 0;
  }

  /** Runs a loop body. Returns true when the loop must end. */
  private *turn(body: List): Gen<boolean> {
    try {
      this.loops++;
      yield* this.list(body);
    } catch (e) {
      if (!(e instanceof Jump) || e.kind === "return") throw e;
      this.status = 0;
      if (e.n > 1 && this.loops > 1) throw new Jump(e.kind, e.n - 1);
      return e.kind === "break";
    } finally {
      this.loops--;
    }
    return false;
  }

  /** The lines that `bash -x` prints. */
  private xtrace(text: string) {
    if (this.opts.x) this.fds[2].write(`${"+".repeat(this.level)} ${text}\n`);
  }

  private *step(line: number, text: string): Gen<void> {
    if (this.m.trace) yield { t: "step", line, text, shell: this };
  }

  private *compound(c: Command): Gen<void> {
    switch (c.t) {
      case "group":
        yield* this.list(c.body);
        return;
      case "subshell": {
        const s = this.subshell();
        this.status = yield* s.isolated(c.body);
        if (this.opts.e && this.status && !this.quietErr) this.exit(this.status);
        return;
      }
      case "if": {
        for (const b of c.branches)
          if (yield* this.test(b.test)) {
            yield* this.list(b.body);
            return;
          }
        if (c.otherwise) yield* this.list(c.otherwise);
        else this.status = 0;
        return;
      }
      case "while": {
        let last = 0;
        while ((yield* this.test(c.test)) !== c.until) {
          if (yield* this.turn(c.body)) {
            last = 0;
            break;
          }
          last = this.status;
        }
        this.status = last;
        return;
      }
      case "for": {
        const items = c.words ? yield* this.words(c.words) : [...this.args];
        this.status = 0;
        for (const x of items) {
          this.line = c.line;
          this.set(c.name, x);
          this.xtrace(`for ${c.name} in ${(c.words ?? []).map((w) => w.text).join(" ") || '"$@"'}`);
          yield* this.step(c.line, `for ${c.name} = ${x}`);
          if (yield* this.turn(c.body)) break;
        }
        return;
      }
      case "select": {
        const items = c.words ? yield* this.words(c.words) : [...this.args];
        items.forEach((x, i) => this.fds[2].write(`${i + 1}) ${x}\n`));
        for (;;) {
          this.fds[2].write(this.get("PS3") ?? "#? ");
          const l = yield* this.fds[0].line();
          if (l === null) return;
          this.set("REPLY", l.trim());
          this.set(c.name, items[Number(l.trim()) - 1] ?? "");
          if (yield* this.turn(c.body)) return;
        }
      }
      case "cfor": {
        const on = function* (sh: Shell, w: Word): Gen<bigint> {
          return sh.math(yield* sh.text(w));
        };
        const show = (w: Word) => w.text.trim() && this.xtrace(`(( ${w.text.trim()} ))`);
        show(c.init);
        yield* on(this, c.init);
        let last = 0;
        for (;;) {
          yield* this.step(c.line, `for ((${c.test.text}))`);
          show(c.test);
          if (c.test.text && (yield* on(this, c.test)) === 0n) break;
          if (++this.m.steps > this.m.limit) throw new StopErr("stopped after too many commands. Is there an endless loop?");
          if (this.m.steps % 200 === 0) yield { t: "tick" };
          if (yield* this.turn(c.body)) break;
          last = this.status;
          show(c.step);
          yield* on(this, c.step);
        }
        this.status = last;
        return;
      }
      case "case": {
        const w = yield* this.text(c.word);
        this.xtrace(`case ${c.word.text} in`);
        yield* this.step(c.line, `case ${w}`);
        this.status = 0;
        let fall = false;
        for (const it of c.items) {
          let hit = fall;
          for (const p of it.patterns) if (!hit) hit = glob(yield* this.pattern(p)).test(w);
          if (!hit) continue;
          yield* this.list(it.body);
          if (it.end === ";;" || !it.end) return;
          fall = it.end === ";&";
        }
        return;
      }
      case "cond":
        yield* this.step(c.line, "[[ … ]]");
        this.status = (yield* this.cond(c.expr)) ? 0 : 1;
        return;
      case "math":
        yield* this.step(c.line, `((${c.expr.text}))`);
        this.xtrace(`(( ${c.expr.text} ))`);
        this.status = this.math(yield* this.text(c.expr)) === 0n ? 1 : 0;
        return;
    }
  }

  private *cond(e: Cond): Gen<boolean> {
    switch (e.t) {
      case "and": return (yield* this.cond(e.a)) && (yield* this.cond(e.b));
      case "or": return (yield* this.cond(e.a)) || (yield* this.cond(e.b));
      case "not": return !(yield* this.cond(e.a));
      case "word": return (yield* this.text(e.a)) !== "";
      case "un": return this.unary(e.op, yield* this.text(e.a));
      case "bin": {
        const a = yield* this.text(e.a);
        if (e.op === "=" || e.op === "==" || e.op === "!=") return glob(yield* this.pattern(e.b)).test(a) === (e.op !== "!=");
        if (e.op === "=~") {
          const src = yield* this.regexText(e.b);
          const m = posix(src, true).exec(a);
          this.vars.set("BASH_REMATCH", { v: "", items: new Map((m ?? []).map((x, i) => [String(i), x ?? ""])) });
          return !!m;
        }
        const b = yield* this.text(e.b);
        if (e.op === "<") return collate(a, b) < 0;
        if (e.op === ">") return collate(a, b) > 0;
        if (/^-(nt|ot|ef)$/.test(e.op)) return this.compareFiles(e.op, a, b);
        return compareNumbers(e.op, this.math(a), this.math(b));
      }
    }
  }
  /** Quoted text in a =~ pattern is matched literally. */
  private *regexText(w: Word): Gen<string> {
    let out = "";
    for (const p of w.parts) {
      const s = yield* this.text({ parts: [p], text: "" });
      out += p.t === "quoted" || p.t === "dq" ? s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : s;
    }
    return out;
  }

  unary(op: string, a: string): boolean {
    if (op === "-n") return a !== "";
    if (op === "-z") return a === "";
    if (op === "-v") return this.get(a) !== undefined;
    if (op === "-o") return !!(this.opts as Record<string, boolean>)[a[0]];
    if (op === "-t") return !!this.fds[Number(a)]?.tty;
    const n = a === "" ? null : this.m.fs.peek(a, this.cwd, this.cred, op !== "-L" && op !== "-h");
    if (!n) return false;
    switch (op) {
      case "-e":
      case "-a": return true;
      case "-f": return n.type === "file";
      case "-d": return n.type === "dir";
      case "-L":
      case "-h": return n.type === "link";
      case "-c": return n.type === "dev";
      case "-s": return this.m.fs.size(n) > 0;
      case "-r":
      case "-w":
      case "-x": return this.m.fs.can(n, op[1] as "r" | "w" | "x", this.cred);
      case "-O": return n.uid === this.cred.uid;
      case "-G": return n.gid === this.cred.gid;
      case "-u": return !!(n.mode & 0o4000);
      case "-g": return !!(n.mode & 0o2000);
      case "-k": return !!(n.mode & 0o1000);
      default: return false;
    }
  }
  compareFiles(op: string, a: string, b: string): boolean {
    const x = this.m.fs.peek(a, this.cwd, this.cred);
    const y = this.m.fs.peek(b, this.cwd, this.cred);
    if (op === "-ef") return !!x && x === y;
    if (op === "-nt") return !!x && (!y || x.mtime > y.mtime);
    return !!y && (!x || x.mtime < y.mtime);
  }

  private *assign(a: Assign): Gen<void> {
    if (a.array) {
      const old = this.vars.get(a.name);
      const v: Var = { v: "", exported: old?.exported, assoc: old?.assoc, items: new Map(a.append ? old?.items : undefined) };
      let next = Math.max(-1, ...[...v.items!.keys()].map(Number)) + 1;
      for (const w of a.array) {
        const m = w.text.match(/^\[([^\]]*)\]=/);
        if (m) {
          const p = new Parser(w.text.slice(m[0].length));
          const key = m[1].replace(/^(["'])(.*)\1$/, "$2");
          const k = v.assoc ? key : String(this.math(key));
          v.items!.set(k, w.text.length > m[0].length ? yield* this.text(p.word()) : "");
          next = Number(k) + 1;
        } else for (const s of yield* this.words([w])) v.items!.set(String(next++), s);
      }
      this.vars.set(a.name, v);
      return;
    }
    const raw = a.value!.parts;
    const text = yield* this.text({ parts: this.tilde(raw, true), text: "" });
    const v = this.vars.get(a.name);
    const index = a.index ? (v?.assoc ? yield* this.text(a.index) : String(this.math(yield* this.text(a.index)))) : undefined;
    const old = a.append ? (index !== undefined ? v?.items?.get(index) : this.get(a.name)) ?? "" : "";
    this.set(a.name, a.append && v?.integer ? `${old || 0}+${text}` : old + text, index);
  }

  private *simple(c: Extract<Command, { t: "simple" }>, base: Stream[]): Gen<void> {
    yield* this.step(c.line, c.text);
    this.subRan = false;
    let argv: string[];
    let fds: Stream[];
    const saved: [string, Var | undefined][] = [];
    try {
      argv = yield* this.words(c.words);
      if (!argv.length) {
        yield* this.open(c.redirs, base);
        for (const a of c.assigns) yield* this.assign(a);
        for (const a of c.assigns) this.xtrace(`${a.name}=${shellQuote(this.get(a.name) ?? "")}`);
        if (!this.subRan) this.status = 0;
        return;
      }
      fds = yield* this.open(c.redirs, base);
      if (DECLARE.test(argv[0]))
        for (const a of c.assigns) {
          if (argv[0] === "local") this.localize(a.name);
          if (/^-\w*A/.test(argv[1] ?? "")) this.vars.set(a.name, { v: "", assoc: true, items: new Map() });
          yield* this.assign(a);
        }
      else
        for (const a of c.assigns) {
          saved.push([a.name, this.vars.get(a.name) && { ...this.vars.get(a.name)! }]);
          yield* this.assign(a);
          this.vars.get(a.name)!.exported = true;
        }
    } catch (e) {
      if (!this.report(e)) throw e;
      return;
    }
    this.xtrace(argv.map(shellQuote).join(" "));
    this.lastArg = argv[argv.length - 1];
    try {
      this.status = yield* this.invoke(argv, fds);
    } catch (e) {
      if (!this.report(e)) throw e;
    } finally {
      for (const [k, v] of saved) v ? this.vars.set(k, v) : this.vars.delete(k);
    }
  }

  /** Runs a command by name: function, builtin or program. */
  *invoke(argv: string[], fds: Stream[], skipFunctions = false): Gen<number> {
    const [name, ...args] = argv;
    const fn = skipFunctions ? undefined : this.funcs.get(name);
    if (fn) return yield* this.callFunction(fn, args, fds);
    const b = BUILTINS.get(name);
    if (b) {
      const outer = this.fds;
      this.fds = fds;
      try {
        if (args[0] === "--help" && !/^(\[|test|echo|true|false|:|help|printf)$/.test(name)) {
          yield* this.start(BUILTINS.get("help")!, new Ctx(this, "help", fds), [name]);
          return 2;
        }
        return (yield* this.start(b, new Ctx(this, name, fds), args)) ?? 0;
      } finally {
        this.fds = outer;
      }
    }
    return yield* this.program(name, args, fds);
  }

  private *start(p: Program, c: Ctx, args: string[]): Gen<number | void> {
    try {
      const r = p(c, args);
      return r && typeof r === "object" ? yield* r : r;
    } catch (e) {
      if (e instanceof FsError) return c.fail(e.message);
      if (e instanceof UsageErr) {
        c.fail(e.message);
        c.err(e.usage ?? `Try '${c.name} --help' for more information.\n`);
        return e.code;
      }
      if (e instanceof Error && e.message === "Bad file descriptor") return c.fail("write error: Bad file descriptor");
      throw e;
    }
  }

  private *callFunction(fn: Command, args: string[], fds: Stream[]): Gen<number> {
    if (this.frames.length > 200) throw new StopErr("a function calls itself without end");
    const outer = { args: this.args, fds: this.fds, loops: this.loops };
    this.args = args;
    this.fds = fds;
    this.loops = 0;
    this.frames.push(new Map());
    try {
      yield* this.command(fn, fds);
    } catch (e) {
      if (!(e instanceof Jump) || e.kind !== "return") throw e;
      this.status = e.n;
    } finally {
      for (const [k, v] of this.frames.pop()!) v ? this.vars.set(k, v) : this.vars.delete(k);
      this.args = outer.args;
      this.fds = outer.fds;
      this.loops = outer.loops;
    }
    return this.status;
  }

  /** Finds a program in PATH. */
  which(name: string): string | null {
    for (const d of (this.get("PATH") ?? "").split(":")) {
      const p = `${d || "."}/${name}`;
      const n = this.m.fs.peek(p, this.cwd, this.cred);
      if (n?.type === "file" && this.m.fs.can(n, "x", this.cred)) return p;
    }
    return null;
  }

  private *program(name: string, args: string[], fds: Stream[]): Gen<number> {
    const say = (msg: string, code: number) => {
      fds[2].write(`${this.where}${msg}\n`);
      return code;
    };
    let path = name;
    if (!name.includes("/")) {
      const w = name ? this.which(name) : null;
      if (!w) {
        fds[2].write(`${this.interactive ? "" : this.where}${name}: command not found\n${this.interactive ? notHere(name) : ""}`);
        return 127;
      }
      path = w;
    }
    let n: Inode;
    try {
      n = this.m.fs.get(path, this.cwd, this.cred);
    } catch (e) {
      return say(`${name}: ${(e as Error).message}`, e instanceof FsError && e.code === "ENOENT" ? 127 : 126);
    }
    if (n.type === "dir") return say(`${name}: Is a directory`, 126);
    if (!this.m.fs.can(n, "x", this.cred)) return say(`${name}: Permission denied`, 126);
    if (n.exe) {
      const p = this.m.programs.get(n.exe)!;
      const s = this.child(this.name, this.args, fds);
      s.line = this.line;
      s.interactive = this.interactive;
      s.pid = this.m.pid++;
      const help = args.includes("--help") && !["echo", "printf", "test", "["].includes(n.exe) ? this.m.manual(n.exe) : null;
      if (help) {
        fds[1].write(help);
        return 0;
      }
      return (yield* this.start(p, new Ctx(s, n.exe, fds), args)) ?? 0;
    }
    const text = n.content;
    const shebang = text.match(/^#![ \t]*([^ \t\n]+)(?:[ \t]+([^ \t\n]+))?/);
    if (shebang) {
      const prog = shebang[1] === "/usr/bin/env" ? shebang[2] ?? "" : shebang[1];
      const base = prog.split("/").pop()!;
      const known = shebang[1] === "/usr/bin/env" ? this.which(prog) : this.m.fs.peek(prog, "/", this.cred);
      if (!known) return shebang[1] === "/usr/bin/env" ? (fds[2].write(`env: '${prog}': No such file or directory\n`), 127) : say(`${name}: cannot execute: required file not found`, 127);
      if (!["bash", "sh", "dash"].includes(base)) {
        const p = this.m.programs.get(base);
        return p ? ((yield* this.start(p, new Ctx(this.child(this.name, [], fds), base, fds), [...(shebang[2] && prog === shebang[1] ? [shebang[2]] : []), path, ...args])) ?? 0) : 126;
      }
    }
    if (!this.m.fs.can(n, "r", this.cred)) {
      fds[2].write(`${shebang?.[1] === "/bin/bash" ? "/bin/bash" : "bash"}: ${path}: Permission denied\n`);
      return 126;
    }
    return yield* this.script(name.includes("/") ? name : path, text, args, fds);
  }

  *script(name: string, text: string, args: string[], fds: Stream[], opts?: Partial<Shell["opts"]>): Gen<number> {
    const s = this.child(name, args, fds);
    Object.assign(s.opts, opts);
    return yield* s.run(text);
  }
}

class DirStream extends Buf {
  *line(): Gen<string | null> {
    throw new FsError("EISDIR");
  }
  *rest(): Gen<string> {
    throw new FsError("EISDIR");
  }
}

export const BUILTINS = new Map<string, Program>();

/* Helpers */

const collator = new Intl.Collator("en-US");
const letters = (s: string) => s.replace(/[^\p{L}\p{N}]+/gu, "");
/**
 * Sort order of the en_US.UTF-8 locale, the default on Ubuntu Desktop: letters
 * and digits decide first, small letters come before capitals, and punctuation
 * counts only when everything else is equal.
 */
export const collate = (a: string, b: string) => collator.compare(letters(a), letters(b)) || (a < b ? -1 : a > b ? 1 : 0);

export function compareNumbers(op: string, a: bigint, b: bigint): boolean {
  switch (op) {
    case "-eq": return a === b;
    case "-ne": return a !== b;
    case "-lt": return a < b;
    case "-le": return a <= b;
    case "-gt": return a > b;
    default: return a >= b;
  }
}

export function seconds(s: string): number {
  const m = s.match(/^(\d*\.?\d+)([smhd]?)$/);
  return m ? Number(m[1]) * { "": 1, s: 1, m: 60, h: 3600, d: 86400 }[m[2] as "" | "s" | "m" | "h" | "d"] : NaN;
}

export const shellQuote = (s: string) => (s === "" ? "''" : /^[\w@%+=:,./-]+$/.test(s) ? s : `'${s.replace(/'/g, `'\\''`)}'`);

/** {a,b} and {1..5}. */
function braces(parts: Part[]): Part[][] {
  if (!parts.some((p) => p.t === "lit" && p.v.includes("{"))) return [parts];
  type Item = string | Part;
  const items: Item[] = parts.flatMap((p): Item[] => (p.t === "lit" ? [...p.v] : [p]));
  const back = (list: Item[]): Part[] => {
    const out: Part[] = [];
    for (const x of list) {
      const last = out[out.length - 1];
      if (typeof x !== "string") out.push(x);
      else if (last?.t === "lit") last.v += x;
      else out.push({ t: "lit", v: x });
    }
    return out;
  };
  const expand = (list: Item[]): Item[][] => {
    for (let i = 0; i < list.length; i++) {
      if (list[i] !== "{") continue;
      let depth = 0;
      const cuts = [i];
      let end = -1;
      for (let j = i; j < list.length; j++) {
        if (list[j] === "{") depth++;
        else if (list[j] === "}" && --depth === 0) {
          end = j;
          break;
        } else if (list[j] === "," && depth === 1) cuts.push(j);
      }
      if (end < 0) continue;
      let options: Item[][] | null = null;
      if (cuts.length > 1) options = [...cuts, end].slice(1).map((c, k) => list.slice(cuts[k] + 1, c)).flatMap(expand);
      else {
        const inner = list.slice(i + 1, end);
        const m = inner.every((x) => typeof x === "string") && inner.join("").match(/^(-?\d+|[A-Za-z])\.\.(-?\d+|[A-Za-z])(?:\.\.(-?\d+))?$/);
        if (m && /\d/.test(m[1]) === /\d/.test(m[2])) {
          const num = /\d/.test(m[1]);
          const a = num ? Number(m[1]) : m[1].charCodeAt(0);
          const b = num ? Number(m[2]) : m[2].charCodeAt(0);
          const by = Math.max(1, Math.abs(Number(m[3] ?? 1)));
          const pad = num && /^-?0\d/.test(m[1].length > m[2].length ? m[1] : m[2]) ? Math.max(m[1].length, m[2].length) : 0;
          options = [];
          for (let x = a; a <= b ? x <= b : x >= b; x += a <= b ? by : -by) options.push([...(num ? (x < 0 ? "-" : "") + String(Math.abs(x)).padStart(pad - (x < 0 ? 1 : 0), "0") : String.fromCharCode(x))]);
        }
      }
      if (!options) continue;
      const before = list.slice(0, i);
      return options.flatMap((o) => expand(list.slice(end + 1)).map((rest) => [...before, ...o, ...rest]));
    }
    return [list];
  };
  return expand(items).map(back);
}
