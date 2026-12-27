// AWK, close to mawk (the awk of Ubuntu). Programs are compiled to closures.
import { format, formatNumber, unescape } from "./format";
import { posix, RegexError } from "./regex";
import { StopErr, Buf, type Ctx, type Gen, type Program } from "./shell";
import { getopt, UsageErr, why } from "./util";
import type { Inode } from "./vfs";

/** Input text that looks like a number compares as one. */
class StrNum {
  constructor(
    public s: string,
    public n: number,
  ) {}
}
type Val = number | string | StrNum;
type Arr = Map<string, Val>;
type Expr = () => Val;
type LValue = { get: Expr; set: (v: Val) => void };

class AwkErr extends Error {}
class Flow extends Error {
  constructor(
    public kind: "next" | "exit" | "break" | "continue" | "return" | "nextfile",
    public v: Val = "",
  ) {
    super(kind);
  }
}

type Tok = { k: "num" | "str" | "re" | "id" | "func" | "kw" | "bi" | "op" | "nl" | "end"; v: string; line: number };
const KEYWORDS = ["BEGIN", "END", "function", "func", "if", "else", "while", "for", "do", "break", "continue", "next", "nextfile", "exit", "return", "delete", "in", "getline", "print", "printf"];
const BI = ["length", "substr", "index", "split", "sub", "gsub", "match", "sprintf", "sin", "cos", "atan2", "exp", "log", "sqrt", "int", "rand", "srand", "tolower", "toupper", "system", "close", "fflush", "gensub", "strftime", "systime"];

function lex(src: string): Tok[] {
  const out: Tok[] = [];
  let line = 1;
  let i = 0;
  const push = (k: Tok["k"], v: string) => out.push({ k, v, line });
  /** A slash starts a regular expression where a value can start. */
  const wantsRegex = () => {
    const l = out[out.length - 1];
    return !l || !(["num", "str", "id", "bi", "re"].includes(l.k) || (l.k === "op" && [")", "]", "$", "++", "--"].includes(l.v)));
  };
  while (i < src.length) {
    const c = src[i];
    if (c === "\n") {
      push("nl", c);
      line++;
      i++;
    } else if (/[ \t\r]/.test(c)) i++;
    else if (c === "\\" && src[i + 1] === "\n") {
      i += 2;
      line++;
    } else if (c === "#") while (i < src.length && src[i] !== "\n") i++;
    else if (c === '"') {
      let s = "";
      for (i++; src[i] !== '"'; i++) {
        if (i >= src.length || src[i] === "\n") throw new AwkErr(`line ${line}: runaway string constant "${s.slice(0, 10)} ...`);
        if (src[i] === "\\") {
          s += src[i++];
          if (i >= src.length) throw new AwkErr(`line ${line}: runaway string constant "${s.slice(0, 10)} ...`);
        }
        s += src[i];
      }
      i++;
      push("str", unescape(s.replace(/\\\//g, "/")).text);
    } else if (c === "/" && wantsRegex()) {
      let s = "";
      let set = false;
      for (i++; set || src[i] !== "/"; i++) {
        if (i >= src.length || src[i] === "\n") throw new AwkErr(`line ${line}: runaway regular expression /${s.slice(0, 10)} ...`);
        if (src[i] === "\\") {
          if (src[i + 1] === "/") i++;
          else s += src[i++];
        } else if (src[i] === "[" && !set) {
          set = true;
          if (src[i + 1] === "^") s += src[i++];
          if (src[i + 1] === "]") s += src[i++];
        } else if (src[i] === "]") set = false;
        s += src[i];
      }
      i++;
      push("re", s);
    } else {
      const r = src.slice(i);
      const num = r.match(/^(0[xX][0-9a-fA-F]+|(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?)/);
      const id = r.match(/^[A-Za-z_]\w*/);
      const op = r.match(/^(\*\*=|\+\+|--|\+=|-=|\*=|\/=|%=|\^=|\*\*|==|<=|>=|!=|!~|&&|\|\||>>|[-+*/%^!<>|?:~$=(){}[\];,])/);
      if (num) push("num", num[0]);
      else if (id) push(KEYWORDS.includes(id[0]) ? "kw" : BI.includes(id[0]) ? "bi" : r[id[0].length] === "(" ? "func" : "id", id[0]);
      else if (op) push("op", op[0]);
      else throw new AwkErr(`line ${line}: unexpected character '${c}'`);
      i += (num ?? id ?? op)![0].length;
    }
  }
  push("end", "end of file");
  return out;
}

interface Fn {
  params: string[];
  body: () => void;
}
interface Rule {
  kind: "BEGIN" | "END" | "main";
  test?: Expr;
  end?: Expr;
  on?: boolean;
  body: () => void;
}

class Awk {
  vars = new Map<string, Val>([
    ["FS", " "],
    ["OFS", " "],
    ["ORS", "\n"],
    ["RS", "\n"],
    ["NR", 0],
    ["FNR", 0],
    ["RSTART", 0],
    ["RLENGTH", -1],
    ["SUBSEP", "\x1c"],
    ["CONVFMT", "%.6g"],
    ["OFMT", "%.6g"],
    ["FILENAME", ""],
  ]);
  arrays = new Map<string, Arr>();
  locals: Map<string, Val | Arr | undefined>[] = [];
  funcs = new Map<string, Fn>();
  rules: Rule[] = [];
  record = "";
  fields: Val[] = [];
  split = true; // fields are up to date
  joined = true; // record is up to date
  outputs = new Map<string, { write(s: string): void; close(): number }>();
  inputs = new Map<string, Buf>();
  steps = 0;
  seed = 0;
  toks: Tok[] = [];
  p = 0;
  noGt = 0; // inside print: ">" is a redirection
  noIn = 0;
  regexes = new Map<string, RegExp>();
  /** Reads the next main record, for a plain getline. */
  pull: () => boolean = () => false;

  constructor(private c: Ctx) {}

  /* Values */

  str(v: Val): string {
    if (typeof v === "string") return v;
    if (v instanceof StrNum) return v.s;
    if (Number.isInteger(v) && Math.abs(v) < 1e18) return String(v);
    return this.fmt(this.str(this.vars.get("CONVFMT")!), v);
  }
  fmt(f: string, n: number) {
    if (!Number.isFinite(n)) return Number.isNaN(n) ? "-nan" : n < 0 ? "-inf" : "inf";
    const m = f.match(/^%\.(\d+)([efg])$/);
    return m ? formatNumber(m[2], n, Number(m[1])) : format(f, one(String(n)), false).text;
  }
  num(v: Val): number {
    if (typeof v === "number") return v;
    if (v instanceof StrNum) return v.n;
    return Number(v.match(/^\s*([-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?)/)?.[1] ?? 0);
  }
  bool(v: Val): boolean {
    return typeof v === "number" ? v !== 0 : v instanceof StrNum ? v.n !== 0 : v !== "";
  }
  input(s: string): Val {
    return /^\s*[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?\s*$/.test(s) ? new StrNum(s, Number(s)) : s;
  }
  cmp(a: Val, b: Val): number {
    if (typeof a !== "string" && typeof b !== "string") return this.num(a) - this.num(b);
    const [x, y] = [this.str(a), this.str(b)];
    return x < y ? -1 : x > y ? 1 : 0;
  }
  re(s: string, flags = ""): RegExp {
    const k = `${flags}:${s}`;
    let r = this.regexes.get(k);
    if (!r) {
      try {
        r = posix(s, true, flags);
      } catch (e) {
        if (e instanceof RegexError) throw new AwkErr(`regular expression compile failed (${e.message.toLowerCase()})\n${s}`);
        throw e;
      }
      // awk's dot also matches a newline
      this.regexes.set(k, r);
    }
    r.lastIndex = 0;
    return r;
  }

  /* Records */

  setRecord(s: string) {
    this.record = s;
    this.split = false;
    this.joined = true;
  }
  splitBy(s: string, fs: string): string[] {
    if (s === "") return [];
    if (fs === " ") return s.trim() === "" ? [] : s.trim().split(/\s+/);
    if (fs === "") return [...s];
    if (fs.length === 1 && fs !== "\\") return s.split(fs);
    return s.split(new RegExp(this.re(fs).source.replace(/\((?!\?)/g, "(?:"), ""));
  }
  load() {
    if (this.split) return;
    let fs = this.str(this.vars.get("FS")!);
    if (this.str(this.vars.get("RS")!) === "" && fs !== " ") fs = `${fs}|\n`;
    this.fields = this.splitBy(this.record, fs).map((f) => this.input(f));
    this.split = true;
  }
  field(i: number): Val {
    if (i < 0) throw new AwkErr(`negative field index $${i}`);
    if (i === 0) {
      if (!this.joined) {
        this.record = this.fields.map((f) => this.str(f)).join(this.str(this.vars.get("OFS")!));
        this.joined = true;
      }
      return this.input(this.record);
    }
    this.load();
    return this.fields[i - 1] ?? "";
  }
  setField(i: number, v: Val) {
    if (i === 0) return this.setRecord(this.str(v));
    this.load();
    while (this.fields.length < i) this.fields.push("");
    this.fields[i - 1] = typeof v === "number" ? v : this.str(v);
    this.joined = false;
  }
  get(name: string): Val {
    if (name === "NF") {
      this.load();
      return this.fields.length;
    }
    const f = this.locals[this.locals.length - 1];
    if (f?.has(name)) return (f.get(name) as Val | undefined) ?? "";
    return this.vars.get(name) ?? "";
  }
  /** Unset variables act as 0 and as "" in comparisons. */
  isUnset(name: string) {
    const f = this.locals[this.locals.length - 1];
    return f?.has(name) ? f.get(name) === undefined : !this.vars.has(name) && name !== "NF";
  }
  put(name: string, v: Val) {
    if (name === "NF") {
      this.load();
      const n = this.num(v);
      while (this.fields.length < n) this.fields.push("");
      this.fields.length = n;
      this.joined = false;
      return;
    }
    const f = this.locals[this.locals.length - 1];
    if (f?.has(name)) f.set(name, v);
    else this.vars.set(name, v);
  }
  array(name: string): Arr {
    const f = this.locals[this.locals.length - 1];
    if (f?.has(name)) {
      let a = f.get(name);
      if (!(a instanceof Map)) f.set(name, (a = new Map()));
      return a;
    }
    let a = this.arrays.get(name);
    if (!a) this.arrays.set(name, (a = new Map()));
    return a;
  }
  tick() {
    if (++this.steps > 3_000_000) throw new StopErr("awk runs without end");
  }

  /* Parser */

  get t() {
    return this.toks[this.p];
  }
  fail(): never {
    const t = this.t;
    if (t.k === "end") throw new AwkErr(`line ${t.line + 1}: missing } near end of file`);
    throw new AwkErr(`line ${t.line}: syntax error at or near ${t.k === "nl" ? "end of line" : t.k === "str" ? `"${t.v}"`.replace(/"/g, "") : t.k === "re" ? `/${t.v}/` : t.v}`);
  }
  is(v: string) {
    return (this.t.k === "op" || this.t.k === "kw") && this.t.v === v;
  }
  eat(v: string): boolean {
    if (!this.is(v)) return false;
    this.p++;
    return true;
  }
  need(v: string) {
    if (!this.eat(v)) this.fail();
  }
  newlines() {
    while (this.t.k === "nl" || this.is(";")) this.p++;
  }
  lines() {
    while (this.t.k === "nl") this.p++;
  }

  compile(src: string) {
    this.toks = lex(src);
    for (this.newlines(); this.t.k !== "end"; this.newlines()) {
      if (this.eat("function") || this.eat("func")) {
        const name = this.t.v;
        if (this.t.k !== "func" && this.t.k !== "id") this.fail();
        this.p++;
        this.need("(");
        const params: string[] = [];
        while (!this.is(")")) {
          if (this.t.k !== "id") this.fail();
          params.push(this.t.v);
          this.p++;
          if (!this.eat(",")) break;
          this.lines();
        }
        this.need(")");
        this.lines();
        const fn: Fn = { params, body: () => {} };
        this.funcs.set(name, fn);
        fn.body = this.block();
        continue;
      }
      const rule: Rule = { kind: "main", body: () => this.write(this.str(this.field(0)) + this.str(this.get("ORS"))) };
      if (this.is("BEGIN") || this.is("END")) {
        rule.kind = this.t.v as "BEGIN";
        this.p++;
        if (!this.is("{")) this.fail();
      } else if (!this.is("{")) {
        rule.test = this.expr();
        if (this.eat(",")) {
          this.lines();
          rule.end = this.expr();
        }
      }
      if (this.is("{")) rule.body = this.block();
      else if (!["nl", "end"].includes(this.t.k) && !this.is(";")) this.fail();
      this.rules.push(rule);
    }
  }
  block(): () => void {
    this.need("{");
    const list: (() => void)[] = [];
    for (this.newlines(); !this.is("}"); this.newlines()) {
      if (this.t.k === "end") this.fail();
      list.push(this.stmt());
    }
    this.p++;
    return () => {
      for (const s of list) s();
    };
  }
  endStmt() {
    if (this.t.k === "nl" || this.is(";")) this.p++;
    else if (!this.is("}") && this.t.k !== "end") this.fail();
  }
  body(): () => void {
    this.lines();
    if (this.eat(";")) return () => {};
    return this.stmt();
  }
  loop(run: () => void): boolean {
    this.tick();
    try {
      run();
      return true;
    } catch (e) {
      if (e instanceof Flow && e.kind === "break") return false;
      if (e instanceof Flow && e.kind === "continue") return true;
      throw e;
    }
  }
  stmt(): () => void {
    if (this.is("{")) return this.block();
    if (this.eat("if")) {
      this.need("(");
      const t = this.expr();
      this.need(")");
      const yes = this.body();
      const save = this.p;
      this.newlines();
      if (this.eat("else")) {
        const no = this.body();
        return () => (this.bool(t()) ? yes() : no());
      }
      this.p = save;
      return () => {
        if (this.bool(t())) yes();
      };
    }
    if (this.eat("while")) {
      this.need("(");
      const t = this.expr();
      this.need(")");
      const b = this.body();
      return () => {
        while (this.bool(t()) && this.loop(b));
      };
    }
    if (this.eat("do")) {
      const b = this.body();
      this.newlines();
      this.need("while");
      this.need("(");
      const t = this.expr();
      this.need(")");
      this.endStmt();
      return () => {
        do if (!this.loop(b)) break;
        while (this.bool(t()));
      };
    }
    if (this.eat("for")) {
      this.need("(");
      const [a, b, c, d] = this.toks.slice(this.p, this.p + 4);
      if (a.k === "id" && b.v === "in" && c.k === "id" && d.v === ")") {
        this.p += 4;
        const run = this.body();
        return () => {
          for (const k of [...this.array(c.v).keys()]) {
            this.put(a.v, this.input(k));
            if (!this.loop(run)) break;
          }
        };
      }
      const init = this.is(";") ? () => {} : this.simple();
      this.need(";");
      this.lines();
      const test = this.is(";") ? () => 1 : this.expr();
      this.need(";");
      this.lines();
      const step = this.is(")") ? () => {} : this.simple();
      this.need(")");
      const run = this.body();
      return () => {
        for (init(); this.bool(test()); step()) if (!this.loop(run)) break;
      };
    }
    const s = this.simple();
    this.endStmt();
    return s;
  }
  simple(): () => void {
    for (const k of ["next", "nextfile", "break", "continue"] as const)
      if (this.eat(k))
        return () => {
          throw new Flow(k);
        };
    for (const k of ["exit", "return"] as const)
      if (this.eat(k)) {
        const v = ["nl", "end"].includes(this.t.k) || this.is(";") || this.is("}") ? null : this.expr();
        return () => {
          throw new Flow(k, v ? v() : k === "exit" ? NaN : "");
        };
      }
    if (this.eat("delete")) {
      const name = this.t.v;
      if (this.t.k !== "id") this.fail();
      this.p++;
      if (!this.eat("[")) return () => this.array(name).clear();
      const k = this.index();
      return () => void this.array(name).delete(k());
    }
    if (this.is("print") || this.is("printf")) return this.print();
    const e = this.expr();
    return () => void e();
  }
  index(): () => string {
    const list = [this.expr()];
    while (this.eat(",")) list.push(this.expr());
    this.need("]");
    return () => list.map((e) => this.str(e())).join(this.str(this.vars.get("SUBSEP")!));
  }
  print(): () => void {
    const kind = this.t.v;
    this.p++;
    const args: Expr[] = [];
    const ends = () => ["nl", "end"].includes(this.t.k) || [";", "}", ">", ">>", "|"].some((x) => this.is(x));
    this.noGt++;
    if (this.is("(")) {
      // print (a, b) > file   or   print (a)(b)
      const save = this.p;
      this.p++;
      const outer = this.noGt;
      this.noGt = 0;
      const list = [this.expr()];
      while (this.eat(",")) {
        this.lines();
        list.push(this.expr());
      }
      this.need(")");
      this.noGt = outer;
      if (ends()) args.push(...list);
      else this.p = save;
    }
    if (!args.length && !ends()) {
      args.push(this.expr());
      while (this.eat(",")) {
        this.lines();
        args.push(this.expr());
      }
    }
    this.noGt--;
    let to: { op: string; name: Expr } | null = null;
    for (const op of [">", ">>", "|"])
      if (this.is(op)) {
        this.p++;
        to = { op, name: this.concat(true) };
        break;
      }
    if (kind === "printf" && !args.length) this.fail();
    return () => {
      const ofmt = this.str(this.vars.get("OFMT")!);
      const show = (v: Val) => (typeof v === "number" && !Number.isInteger(v) ? this.fmt(ofmt, v) : this.str(v));
      const s = kind === "printf" ? this.sprintf(args.map((a) => a())) : (args.length ? args.map((a) => show(a())).join(this.str(this.get("OFS"))) : this.str(this.field(0))) + this.str(this.get("ORS"));
      if (to) this.target(to.op, this.str(to.name())).write(s);
      else this.write(s);
    };
  }
  write(s: string) {
    this.c.out(s);
  }
  target(op: string, name: string) {
    let t = this.outputs.get(name);
    if (t) return t;
    const { c } = this;
    if (op === "|") {
      let data = "";
      t = {
        write: (s) => (data += s),
        close: () => drain(c.sh.subshell([new Buf(data), c.fds[1], c.fds[2]]).run(name)),
      };
    } else if (name === "/dev/stderr") t = { write: (s) => c.err(s), close: () => 0 };
    else if (name === "/dev/stdout" || name === "-") t = { write: (s) => c.out(s), close: () => 0 };
    else {
      let n: Inode;
      try {
        n = c.fs.openWrite(name, c.sh.cwd, c.cred, c.sh.umask);
      } catch (e) {
        throw new AwkErr(`cannot open "${name}" for output`);
      }
      if (op === ">" && n.type === "file") c.fs.write(n, "");
      t = { write: (s) => n.type === "file" && c.fs.write(n, n.content + s), close: () => 0 };
    }
    this.outputs.set(name, t);
    return t;
  }
  close(name?: string): number {
    let r = -1;
    for (const [k, t] of [...this.outputs]) if (name === undefined || k === name) {
      this.outputs.delete(k);
      r = t.close();
    }
    if (name !== undefined && this.inputs.delete(name)) r = 0;
    return r;
  }
  sprintf(v: Val[]): string {
    const f = this.str(v[0]);
    const rest = v.slice(1);
    const kinds = [...f.matchAll(/%(?:%|[-+ 0#]*(\*|\d*)(?:\.(\*|\d*))?[lh]*([a-zA-Z]))/g)].filter((m) => m[3]).flatMap((m) => [...(m[1] === "*" ? ["*"] : []), ...(m[2] === "*" ? ["*"] : []), m[3]]);
    let i = 0;
    return format(
      f,
      {
        next: () => {
          const x = rest[i];
          const k = kinds[i++];
          if (x === undefined) {
            if (k && i > rest.length) throw new AwkErr("not enough arguments passed to sprintf(\"" + f.replace(/\n/g, "\\n") + "\")");
            return undefined;
          }
          if (k === "c" && typeof x !== "string") return String.fromCharCode(this.num(x));
          return "dioxXuUfFeEgG*".includes(k ?? "s") ? String(this.num(x)) : this.str(x);
        },
        integer: (s) => {
          const n = Math.trunc(this.num(s));
          return Number.isFinite(n) ? BigInt(n) : 0n;
        },
        float: (s) => Number(s),
      },
      false,
    ).text;
  }

  /* Expressions */

  expr(): Expr {
    return this.ternary();
  }
  ternary(): Expr {
    const t = this.or();
    if (this.eat("?")) {
      this.lines();
      const a = this.ternary();
      this.lines();
      this.need(":");
      this.lines();
      const b = this.ternary();
      return () => (this.bool(t()) ? a() : b());
    }
    const op = this.t;
    if (op.k === "op" && ["=", "+=", "-=", "*=", "/=", "%=", "^=", "**="].includes(op.v)) {
      const l = this.lv;
      if (!l || this.lvEnd !== this.p) this.fail();
      this.p++;
      this.lines();
      const v = this.ternary();
      if (op.v === "=")
        return () => {
          const x = v();
          l!.set(x);
          return x;
        };
      const f = op.v === "**=" ? "^" : op.v[0];
      return () => {
        const x = this.math(f, this.num(l!.get()), this.num(v()));
        l!.set(x);
        return x;
      };
    }
    return t;
  }
  /** The last thing that can be assigned, and where it ended. */
  lv: LValue | null = null;
  lvEnd = -1;

  or(): Expr {
    let a = this.and();
    while (this.eat("||")) {
      this.lines();
      const x = a;
      const y = this.and();
      a = () => (this.bool(x()) || this.bool(y()) ? 1 : 0);
    }
    return a;
  }
  and(): Expr {
    let a = this.member();
    while (this.eat("&&")) {
      this.lines();
      const x = a;
      const y = this.member();
      a = () => (this.bool(x()) && this.bool(y()) ? 1 : 0);
    }
    return a;
  }
  member(): Expr {
    let a = this.match();
    while (this.is("in") && !this.noIn) {
      this.p++;
      const name = this.t.v;
      if (this.t.k !== "id") this.fail();
      this.p++;
      const x = a;
      a = () => (this.array(name).has(this.str(x())) ? 1 : 0);
    }
    return a;
  }
  /** A regular expression from a literal or from a value. */
  pattern(): () => string {
    if (this.t.k === "re") {
      const s = this.t.v;
      const next = this.toks[this.p + 1];
      if (["nl", "end"].includes(next.k) || (next.k === "op" && [")", ",", ";", "{", "}", "&&", "||", "?", ":"].includes(next.v))) {
        this.p++;
        return () => s;
      }
    }
    const e = this.compare();
    return () => this.str(e());
  }
  match(): Expr {
    let a = this.compare();
    while (this.is("~") || this.is("!~")) {
      const want = this.t.v === "~";
      this.p++;
      const x = a;
      const r = this.pattern();
      a = () => (this.re(r()).test(this.str(x())) === want ? 1 : 0);
    }
    return a;
  }
  compare(): Expr {
    const start = this.p;
    const a = this.concat();
    const op = this.t.v;
    if (this.t.k !== "op" || !["<", "<=", "==", "!=", ">", ">="].includes(op) || (op === ">" && this.noGt)) return a;
    const single = (from: number) => (this.toks[from].k === "id" && this.p === from + 1 ? this.toks[from].v : null);
    const left = single(start);
    this.p++;
    const from = this.p;
    const b = this.concat();
    const right = single(from);
    /** An unset variable equals both 0 and "". */
    const val = (e: Expr, name: string | null, other: () => Val): Val => (name && this.isUnset(name) ? (typeof other() === "string" ? "" : 0) : e());
    return () => {
      const y = val(b, right, a);
      const x = val(a, left, () => y);
      const r = this.cmp(x, y);
      return (op === "<" ? r < 0 : op === "<=" ? r <= 0 : op === "==" ? r === 0 : op === "!=" ? r !== 0 : op === ">" ? r > 0 : r >= 0) ? 1 : 0;
    };
  }
  startsValue() {
    const t = this.t;
    return ["num", "str", "re", "id", "func", "bi"].includes(t.k) || (t.k === "op" && ["$", "!", "(", "-", "+", "++", "--"].includes(t.v));
  }
  concat(tight = false): Expr {
    let a = this.add();
    for (;;) {
      if (!tight && this.is("|") && this.toks[this.p + 1].v === "getline") {
        this.p += 2;
        const cmd = a;
        const l = this.optionalLvalue();
        a = () => this.getline(() => this.fromCommand(this.str(cmd())), l);
        continue;
      }
      if (tight || !this.startsValue() || this.is("+") || this.is("-")) return a;
      const x = a;
      const y = this.add();
      a = () => {
        const s = this.str(x());
        return s + this.str(y());
      };
    }
  }
  math(op: string, a: number, b: number): number {
    switch (op) {
      case "+": return a + b;
      case "-": return a - b;
      case "*": return a * b;
      case "/":
        return a / b;
      case "%":
        return a % b;
      default: return a ** b;
    }
  }
  chain(ops: string[], next: () => Expr): Expr {
    let a = next();
    while (this.t.k === "op" && ops.includes(this.t.v)) {
      const op = this.t.v;
      this.p++;
      const x = a;
      const y = next();
      a = () => {
        const l = this.num(x());
        return this.math(op, l, this.num(y()));
      };
    }
    return a;
  }
  add(): Expr {
    return this.chain(["+", "-"], () => this.mul());
  }
  mul(): Expr {
    return this.chain(["*", "/", "%"], () => this.unary());
  }
  unary(): Expr {
    if (this.eat("!")) {
      const a = this.unary();
      return () => (this.bool(a()) ? 0 : 1);
    }
    if (this.eat("-")) {
      const a = this.unary();
      return () => -this.num(a()) || 0;
    }
    if (this.eat("+")) {
      const a = this.unary();
      return () => this.num(a());
    }
    return this.power();
  }
  power(): Expr {
    const a = this.postfix();
    if (this.eat("^") || this.eat("**")) {
      const b = this.is("-") || this.is("+") || this.is("!") ? this.unary() : this.power();
      return () => this.num(a()) ** this.num(b());
    }
    return a;
  }
  postfix(): Expr {
    for (const op of ["++", "--"])
      if (this.eat(op)) {
        this.primary();
        const l = this.lv;
        if (!l || this.lvEnd !== this.p) this.fail();
        return () => {
          const x = this.num(l!.get()) + (op === "++" ? 1 : -1);
          l!.set(x);
          return x;
        };
      }
    const a = this.primary();
    const l = this.lvEnd === this.p ? this.lv : null;
    for (const op of ["++", "--"])
      if (l && this.eat(op))
        return () => {
          const x = this.num(l.get());
          l.set(x + (op === "++" ? 1 : -1));
          return x;
        };
    return a;
  }
  setLv(l: LValue): Expr {
    this.lv = l;
    this.lvEnd = this.p;
    return l.get;
  }
  optionalLvalue(): LValue | null {
    if (this.t.k !== "id" && !this.is("$")) return null;
    this.primary();
    return this.lvEnd === this.p ? this.lv : null;
  }
  primary(): Expr {
    const t = this.t;
    this.p++;
    if (t.k === "num") {
      const n = Number(t.v);
      return () => n;
    }
    if (t.k === "str") return () => t.v;
    if (t.k === "re") return () => (this.re(t.v).test(this.str(this.field(0))) ? 1 : 0);
    if (t.k === "op" && t.v === "$") {
      const e = this.is("++") || this.is("--") ? this.postfix() : this.is("-") ? this.unary() : this.primary();
      return this.setLv({ get: () => this.field(Math.trunc(this.num(e()))), set: (v) => this.setField(Math.trunc(this.num(e())), v) });
    }
    if (t.k === "op" && t.v === "(") {
      const [g, n] = [this.noGt, this.noIn];
      this.noGt = this.noIn = 0;
      const list = [this.expr()];
      while (this.eat(",")) list.push(this.expr());
      this.need(")");
      [this.noGt, this.noIn] = [g, n];
      if (list.length > 1) {
        // (i, j) in array
        if (!this.is("in")) this.fail();
        return () => list.map((e) => this.str(e())).join(this.str(this.vars.get("SUBSEP")!));
      }
      this.lvEnd = -1;
      return list[0];
    }
    if (t.k === "kw" && t.v === "getline") {
      const l = this.optionalLvalue();
      if (this.eat("<")) {
        const f = this.primary();
        return () => this.getline(() => this.fromFile(this.str(f())), l);
      }
      return () => {
        if (!this.pull()) return 0;
        if (l) {
          const s = this.record;
          l.set(this.input(s));
        }
        return 1;
      };
    }
    if (t.k === "bi") return this.builtin(t.v);
    if (t.k === "func") {
      this.p++;
      const args: { e: Expr; name: string | null }[] = [];
      const [g, n] = [this.noGt, this.noIn];
      this.noGt = this.noIn = 0;
      while (!this.is(")")) {
        const at = this.p;
        const e = this.expr();
        args.push({ e, name: this.toks[at].k === "id" && this.p === at + 1 ? this.toks[at].v : null });
        if (!this.eat(",")) break;
        this.lines();
      }
      this.need(")");
      [this.noGt, this.noIn] = [g, n];
      return () => {
        const fn = this.funcs.get(t.v);
        if (!fn) throw new AwkErr(`line ${t.line}: function ${t.v} never defined`);
        if (this.locals.length > 400) throw new StopErr("a function calls itself without end");
        const frame = new Map<string, Val | Arr | undefined>();
        fn.params.forEach((p, i) => {
          const a = args[i];
          if (!a) return frame.set(p, undefined);
          const f = this.locals[this.locals.length - 1];
          const arr = a.name ? (f?.has(a.name) ? f.get(a.name) : this.arrays.get(a.name)) : undefined;
          // An unset name may be used as an array inside the function.
          if (arr instanceof Map) return frame.set(p, arr);
          return frame.set(p, a.name && this.isUnset(a.name) ? undefined : a.e());
        });
        this.locals.push(frame);
        try {
          fn.body();
          return "";
        } catch (e) {
          if (e instanceof Flow && e.kind === "return") return e.v;
          throw e;
        } finally {
          this.locals.pop();
          fn.params.forEach((p, i) => {
            const a = args[i];
            const v = frame.get(p);
            if (a?.name && v instanceof Map && this.isUnset(a.name) && !this.arrays.has(a.name)) this.arrays.set(a.name, v);
          });
        }
      };
    }
    if (t.k === "id") {
      if (this.eat("[")) {
        const k = this.index();
        return this.setLv({
          get: () => {
            const a = this.array(t.v);
            const key = k();
            if (!a.has(key)) a.set(key, "");
            return a.get(key)!;
          },
          set: (v) => void this.array(t.v).set(k(), v),
        });
      }
      return this.setLv({ get: () => this.get(t.v), set: (v) => this.put(t.v, v) });
    }
    this.p--;
    return this.fail();
  }

  getline(from: () => Buf | null, l: LValue | null): number {
    const b = from();
    if (!b) return -1;
    const r = drain(b.line());
    if (r === null) return 0;
    const s = r.replace(/\n$/, "");
    if (l) l.set(this.input(s));
    else this.setRecord(s);
    if (!l) this.vars.set("NR", this.num(this.vars.get("NR")!) + 1);
    return 1;
  }
  fromFile(name: string): Buf | null {
    let b = this.inputs.get(name);
    if (!b) {
      try {
        b = new Buf(this.c.fs.read(this.c.node(name), this.c.cred));
      } catch {
        return null;
      }
      this.inputs.set(name, b);
    }
    return b;
  }
  fromCommand(cmd: string): Buf {
    let b = this.inputs.get(cmd);
    if (!b) {
      b = new Buf();
      drain(this.c.sh.subshell([this.c.fds[0], b, this.c.fds[2]]).run(cmd));
      this.inputs.set(cmd, b);
    }
    return b;
  }

  builtin(name: string): Expr {
    const line = this.t.line;
    if (name === "length" && !this.is("(")) return () => this.str(this.field(0)).length;
    this.need("(");
    const [g, n] = [this.noGt, this.noIn];
    this.noGt = this.noIn = 0;
    const args: Expr[] = [];
    const raw: Tok[] = [];
    let target: LValue | null = null;
    while (!this.is(")")) {
      const at = this.p;
      raw.push(this.t);
      if (this.t.k === "re" && [",", ")"].includes(this.toks[this.p + 1].v)) {
        const s = this.t.v;
        this.p++;
        args.push(() => s);
      } else {
        args.push(this.expr());
        if (this.lvEnd === this.p) target = this.lv;
        if (this.p !== at + 1) raw[raw.length - 1] = { k: "op", v: "", line };
      }
      if (!this.eat(",")) break;
      this.lines();
    }
    this.need(")");
    [this.noGt, this.noIn] = [g, n];
    const [a, b, c] = args;
    const S = (e: Expr) => this.str(e());
    const N = (e: Expr) => this.num(e());
    const min: Record<string, number> = { substr: 2, index: 2, split: 2, sub: 2, gsub: 2, match: 2, sprintf: 1, atan2: 2, int: 1, tolower: 1, toupper: 1, sqrt: 1, log: 1, exp: 1, sin: 1, cos: 1, system: 1, close: 1, gensub: 3 };
    if (args.length < (min[name] ?? 0)) throw new AwkErr(`line ${line}: not enough arguments in call to ${name}`.replace(/not enough.*/, `wrong number of arguments in call to ${name}`));
    switch (name) {
      case "length":
        if (raw[0]?.k === "id")
          return () => {
            const f = this.locals[this.locals.length - 1];
            const x = f?.has(raw[0].v) ? f.get(raw[0].v) : this.arrays.get(raw[0].v);
            return x instanceof Map ? x.size : S(a).length;
          };
        return a ? () => S(a).length : () => this.str(this.field(0)).length;
      case "substr":
        return () => {
          const s = S(a);
          const from = Math.round(N(b));
          const to = c ? from + Math.round(N(c)) : Infinity;
          return s.slice(Math.max(0, from - 1), Math.max(0, to - 1));
        };
      case "index":
        return () => S(a).indexOf(S(b)) + 1;
      case "tolower":
        return () => S(a).toLowerCase();
      case "toupper":
        return () => S(a).toUpperCase();
      case "int":
        return () => Math.trunc(N(a)) || 0;
      case "sqrt":
        return () => Math.sqrt(N(a));
      case "exp":
        return () => Math.exp(N(a));
      case "log":
        return () => Math.log(N(a));
      case "sin":
        return () => Math.sin(N(a));
      case "cos":
        return () => Math.cos(N(a));
      case "atan2":
        return () => Math.atan2(N(a), N(b));
      case "rand":
        return () => Math.random();
      case "srand":
        return () => {
          const old = this.seed;
          this.seed = a ? N(a) : Math.floor(this.c.m.now() / 1000);
          return old;
        };
      case "systime":
        return () => Math.floor(this.c.m.now() / 1000);
      case "strftime":
        return () => S(a);
      case "sprintf":
        return () => this.sprintf(args.map((e) => e()));
      case "split": {
        if (raw[1].k !== "id") throw new AwkErr(`line ${line}: syntax error at or near )`);
        return () => {
          const parts = this.splitBy(S(a), c ? S(c) : this.str(this.get("FS")));
          const arr = this.array(raw[1].v);
          arr.clear();
          parts.forEach((x, i) => arr.set(String(i + 1), this.input(x)));
          return parts.length;
        };
      }
      case "match":
        return () => {
          const m = this.re(S(b)).exec(S(a));
          this.vars.set("RSTART", m ? m.index + 1 : 0);
          this.vars.set("RLENGTH", m ? m[0].length : -1);
          return m ? m.index + 1 : 0;
        };
      case "sub":
      case "gsub": {
        const l: LValue | null = args.length > 2 ? target : { get: () => this.field(0), set: (v) => this.setField(0, v) };
        if (!l) return this.fail();
        return () => {
          let count = 0;
          const to = S(b);
          const s = this.str(l.get()).replace(this.re(S(a), name === "gsub" ? "g" : ""), (m) => {
            count++;
            return to.replace(/\\\\|\\&|&/g, (x) => (x === "&" ? m : x === "\\&" ? "&" : "\\"));
          });
          if (count) l.set(s);
          return count;
        };
      }
      case "gensub":
        return () => {
          const how = S(c);
          const nth = /^[gG]/.test(how) ? 0 : Number(how) || 1;
          let k = 0;
          return (args[3] ? S(args[3]) : this.str(this.field(0))).replace(this.re(S(a), "g"), (...m) => (nth && ++k !== nth ? m[0] : S(b).replace(/\\\\(\d)|\\(\d)|&/g, (x, p, r) => (x === "&" ? m[0] : (m[Number(p ?? r)] ?? "")))));
        };
      case "system":
        return () => {
          this.close();
          return drain(this.c.sh.subshell(this.c.fds).run(S(a)));
        };
      case "close":
        return () => this.close(S(a));
      default:
        return () => 0;
    }
  }
}

const one = (s: string) => ({ next: () => s, integer: () => BigInt(Math.trunc(Number(s))), float: () => Number(s) });

/** Runs a generator to its end without a keyboard. */
function drain<T>(g: Gen<T>): T {
  for (let r = g.next(); ; r = g.next(null)) if (r.done) return r.value;
}

export const awk: Program = function* (c, args): Gen<number> {
  let o;
  try {
    o = getopt(args, "F:v:f:W:", {}, { ordered: true, code: 2 });
  } catch (e) {
    if (e instanceof UsageErr) e.usage = "";
    throw e;
  }
  const say = (m: string) => {
    c.err(`awk: ${m}\n`);
    return 2;
  };
  const a = new Awk(c);
  let src = "";
  const rest = [...o.rest];
  try {
    if (o.all.f)
      for (const f of o.all.f)
        try {
          src += `${c.fs.read(c.node(f), c.cred)}\n`;
        } catch (e) {
          return say(`couldn't open file ${f}: ${why(e)}`);
        }
    else {
      const s = rest.shift();
      if (s === undefined) {
        c.err("Usage: mawk [Options] [Program] [file ...]\n");
        return 2;
      }
      src = s;
    }
    a.compile(src);
  } catch (e) {
    if (e instanceof AwkErr) return say(e.message);
    throw e;
  }
  const assign = (s: string): boolean => {
    const m = s.match(/^([A-Za-z_]\w*)=([^]*)$/);
    if (m) a.vars.set(m[1], a.input(unescape(m[2]).text));
    return !!m;
  };
  if (o.on.has("F")) a.vars.set("FS", o.val.F === "t" ? "\t" : unescape(o.val.F).text);
  for (const v of o.all.v ?? []) if (!assign(v)) return say(`improper assignment: -v ${v}`);
  const env = a.array("ENVIRON");
  for (const [k, v] of c.sh.vars) if (v.exported) env.set(k, a.input(v.v));
  a.vars.set("ARGC", rest.length + 1);
  const argv = a.array("ARGV");
  ["awk", ...rest].forEach((x, i) => argv.set(String(i), a.input(x)));

  let code = 0;
  let stop = false;
  const guard = (f: () => void): "ok" | "next" | "nextfile" | "exit" => {
    try {
      f();
      return "ok";
    } catch (e) {
      if (!(e instanceof Flow)) throw e;
      if (e.kind === "exit") {
        const v = e.v as number;
        if (!(typeof v === "number" && Number.isNaN(v))) code = a.num(e.v) & 255;
        return "exit";
      }
      return e.kind === "nextfile" ? "nextfile" : "next";
    }
  };
  try {
    for (const r of a.rules) if (r.kind === "BEGIN" && !stop && guard(r.body) === "exit") stop = true;
    const main = a.rules.filter((r) => r.kind === "main");
    const ends = a.rules.filter((r) => r.kind === "END");
    if (!stop && (main.length || ends.length)) {
      const bump = (rec: string) => {
        a.setRecord(rec);
        a.vars.set("NR", a.num(a.vars.get("NR")!) + 1);
        a.vars.set("FNR", a.num(a.vars.get("FNR")!) + 1);
      };
      const step = (): "ok" | "next" | "nextfile" | "exit" =>
        guard(() => {
          a.tick();
          for (const r of main) {
            let hit: boolean;
            if (r.end) {
              hit = !!r.on || a.bool(r.test!());
              if (hit) r.on = !a.bool(r.end());
            } else hit = !r.test || a.bool(r.test());
            if (hit) r.body();
          }
        });
      const names = rest.filter((f) => f !== "");
      let used = false;
      outer: for (const f of [...names, "-"]) {
        if (f === "-" && used) break;
        if (/^[A-Za-z_]\w*=/.test(f)) {
          assign(f);
          continue;
        }
        used = true;
        a.vars.set("FILENAME", f === "-" ? "" : f);
        a.vars.set("FNR", 0);
        const rs = a.str(a.vars.get("RS")!);
        if (f === "-" && c.fds[0].tty && rs === "\n") {
          for (let l = yield* c.line(); l !== null; l = yield* c.line()) {
            bump(l.replace(/\n$/, ""));
            if (step() === "exit") {
              stop = true;
              break outer;
            }
          }
          continue;
        }
        let body: string;
        try {
          if (f !== "-" && c.node(f).type === "dir") {
            c.err(`awk: cannot open "${f}" (Is a directory)\n`.replace("cannot open", "warning: command line argument").replace(/warning.*/, `${f}: Is a directory`));
            code = 2;
            continue;
          }
          body = yield* c.read(f);
        } catch (e) {
          say(`cannot open "${f}" (${why(e)})`);
          code = 2;
          continue;
        }
        const recs = rs === "\n" ? body.split("\n") : rs === "" ? body.replace(/^\n+|\n+$/g, "").split(/\n\n+/) : body.replace(/\n$/, rs.length === 1 ? "\n" : "").split(rs.length === 1 ? rs : a.re(rs));
        if (recs[recs.length - 1] === "" || (rs !== "\n" && recs[recs.length - 1] === "\n")) recs.pop();
        let i = 0;
        a.pull = () => {
          if (i >= recs.length) return false;
          bump(recs[i++]);
          return true;
        };
        while (i < recs.length) {
          bump(recs[i++]);
          const r = step();
          if (r === "nextfile") break;
          if (r === "exit") {
            stop = true;
            break outer;
          }
        }
      }
    }
    for (const r of ends) if (guard(r.body) === "exit") break;
    a.close();
  } catch (e) {
    a.close();
    if (e instanceof AwkErr) return say(e.message);
    throw e;
  }
  return code;
};
