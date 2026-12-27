// Bash parser. Commands are read one at a time, as Bash does, so a script runs
// up to its first syntax error.

export type Part =
  | { t: "lit"; v: string } // unquoted text; a backslash escapes the next character for globbing
  | { t: "quoted"; v: string } // '…', \x and plain text inside "…"
  | { t: "dq"; parts: Part[] }
  | { t: "param"; name: string; index?: Word; op?: string; arg?: Word; arg2?: Word; length?: boolean; indirect?: boolean }
  | { t: "sub"; list: List; text: string }
  | { t: "arith"; expr: Word };
export type Word = { parts: Part[]; text: string };

export interface Redir {
  fd: number;
  op: string; // > >> < 2>&1 is { fd: 2, op: ">&" }
  target: Word;
  /** Here-document body. */
  body?: Word;
}
export interface Assign {
  name: string;
  index?: Word;
  append: boolean;
  value?: Word;
  array?: Word[];
}
interface Base {
  line: number;
  redirs: Redir[];
}
export type Cond =
  | { t: "un"; op: string; a: Word }
  | { t: "bin"; op: string; a: Word; b: Word }
  | { t: "and" | "or"; a: Cond; b: Cond }
  | { t: "not"; a: Cond }
  | { t: "word"; a: Word };
export type Command = Base &
  (
    | { t: "simple"; assigns: Assign[]; words: Word[]; text: string }
    | { t: "if"; branches: { test: List; body: List }[]; otherwise?: List }
    | { t: "for"; name: string; words: Word[] | null; body: List }
    | { t: "select"; name: string; words: Word[] | null; body: List }
    | { t: "cfor"; init: Word; test: Word; step: Word; body: List }
    | { t: "while"; until: boolean; test: List; body: List }
    | { t: "case"; word: Word; items: { patterns: Word[]; body: List; end: string }[] }
    | { t: "func"; name: string; body: Command }
    | { t: "group"; body: List }
    | { t: "subshell"; body: List }
    | { t: "cond"; expr: Cond }
    | { t: "math"; expr: Word }
  );
export interface Pipeline {
  cmds: Command[];
  negate: boolean;
  both: boolean[]; // |&
}
export interface AndOr {
  first: Pipeline;
  rest: { op: "&&" | "||"; p: Pipeline }[];
  background: boolean;
  text: string;
}
export type List = AndOr[];

export class SyntaxErr extends Error {
  constructor(
    message: string,
    public line: number,
    /** The input ended too early: the terminal shows the > prompt. */
    public incomplete = false,
    public source = "",
  ) {
    super(message);
  }
}

const RESERVED = new Set(["if", "then", "else", "elif", "fi", "for", "select", "while", "until", "do", "done", "case", "esac", "in", "function", "{", "}", "!", "[[", "]]"]);
const META = " \t\n|&;()<>";

export class Parser {
  i = 0;
  line = 1;
  private pendingDocs: { r: Redir; end: string; quoted: boolean; strip: boolean }[] = [];
  constructor(
    public src: string,
    private aliases: Map<string, string> = new Map(),
  ) {}

  private fail(token?: string): never {
    if (token === undefined) throw new SyntaxErr("syntax error: unexpected end of file", this.line, true);
    const at = this.src.split("\n")[this.line - (token === "newline" ? 2 : 1)] ?? "";
    throw new SyntaxErr(`syntax error near unexpected token \`${token}'`, token === "newline" ? this.line - 1 : this.line, false, at);
  }

  /** Next complete command, or null at the end. */
  next(): List | null {
    this.blankLines();
    if (this.i >= this.src.length) return null;
    const l = this.list(false);
    if (this.i < this.src.length && this.src[this.i] !== "\n") this.fail(this.peekToken());
    if (this.src[this.i] === "\n") this.newline();
    else if (this.pendingDocs.length) this.readDocs();
    return l;
  }

  private newline() {
    this.i++;
    this.line++;
    if (this.pendingDocs.length) this.readDocs();
  }

  private readDocs() {
    for (const d of this.pendingDocs.splice(0)) {
      let body = "";
      for (;;) {
        if (this.i >= this.src.length) {
          throw new SyntaxErr("here-document delimited by end-of-file", this.line, true);
        }
        let end = this.src.indexOf("\n", this.i);
        if (end < 0) end = this.src.length;
        let text = this.src.slice(this.i, end);
        if (d.strip) text = text.replace(/^\t+/, "");
        this.i = Math.min(end + 1, this.src.length);
        this.line++;
        if (text === d.end) break;
        body += `${text}\n`;
        if (end === this.src.length) throw new SyntaxErr("here-document delimited by end-of-file", this.line, true);
      }
      d.r.body = d.quoted ? { parts: [{ t: "quoted", v: body }], text: body } : { parts: new Parser(body).dqParts(true), text: body };
    }
  }

  private space() {
    for (;;) {
      const c = this.src[this.i];
      if (c === " " || c === "\t" || c === "\r") this.i++;
      else if (c === "\\" && this.src[this.i + 1] === "\n") {
        this.i += 2;
        this.line++;
      } else if (c === "#" && (this.i === 0 || META.includes(this.src[this.i - 1]))) {
        while (this.i < this.src.length && this.src[this.i] !== "\n") this.i++;
      } else return;
    }
  }

  private blankLines() {
    for (;;) {
      this.space();
      if (this.src[this.i] !== "\n") return;
      this.newline();
    }
  }

  private peekToken(): string {
    this.space();
    const s = this.src.slice(this.i);
    if (!s) return "newline";
    if (s[0] === "\n") {
      this.newline();
      return "newline";
    }
    const op = s.match(/^(;;&|;;|;&|&&|\|\||\|&|<<<|<<-?|>>|>&|<&|&>|[|&;()<>])/);
    if (op) return op[0];
    let j = 0;
    while (j < s.length && !META.includes(s[j])) j++;
    return s.slice(0, j);
  }

  /** Is the next token this reserved word? */
  private isWord(w: string): boolean {
    this.space();
    if (!this.src.startsWith(w, this.i)) return false;
    const c = this.src[this.i + w.length];
    return c === undefined || META.includes(c);
  }
  private takeWord(w: string): boolean {
    if (!this.isWord(w)) return false;
    this.i += w.length;
    return true;
  }
  private expect(w: string) {
    this.blankLines();
    if (this.takeWord(w)) return;
    if (this.i >= this.src.length) this.fail();
    this.fail(this.peekToken());
  }

  /** `multi` lists may span lines; they end at a closing word or symbol. */
  private list(multi: boolean): List {
    const out: List = [];
    for (;;) {
      if (multi) this.blankLines();
      else this.space();
      const c = this.src[this.i];
      if (c === undefined || c === ")" || (!multi && c === "\n") || this.src.startsWith(";;", this.i) || this.src.startsWith(";&", this.i)) break;
      if (["then", "else", "elif", "fi", "do", "done", "esac", "}"].some((w) => this.isWord(w))) break;
      const start = this.i;
      const item: AndOr = { first: this.pipeline(), rest: [], background: false, text: "" };
      for (;;) {
        this.space();
        const op = this.src.slice(this.i, this.i + 2);
        if (op !== "&&" && op !== "||") break;
        this.i += 2;
        this.blankLines();
        if (this.i >= this.src.length) this.fail();
        item.rest.push({ op, p: this.pipeline() });
      }
      item.text = this.src.slice(start, this.i).trim();
      out.push(item);
      this.space();
      const e = this.src[this.i];
      if (e === "&") {
        item.background = true;
        this.i++;
        if (this.src[this.i] === ";" || this.src[this.i] === "&") this.fail(this.peekToken());
      } else if (e === ";" && this.src[this.i + 1] !== ";" && this.src[this.i + 1] !== "&") this.i++;
      else if (e !== "\n" || !multi) break;
    }
    return out;
  }

  private body(...stop: string[]): List {
    const l = this.list(true);
    if (!l.length) {
      if (this.i >= this.src.length) this.fail();
      this.fail(this.peekToken());
    }
    this.blankLines();
    if (this.i >= this.src.length) this.fail();
    if (!stop.some((w) => this.isWord(w))) this.fail(this.peekToken());
    return l;
  }

  private pipeline(): Pipeline {
    const p: Pipeline = { cmds: [], negate: false, both: [] };
    while (this.takeWord("!")) p.negate = !p.negate;
    for (;;) {
      p.cmds.push(this.command());
      this.space();
      if (this.src[this.i] !== "|" || this.src[this.i + 1] === "|") return p;
      this.i++;
      const both = this.src[this.i] === "&";
      if (both) this.i++;
      p.both.push(both);
      this.blankLines();
      if (this.i >= this.src.length) this.fail();
    }
  }

  private redirs(into: Redir[]): boolean {
    this.space();
    const m = this.src.slice(this.i).match(/^(\d*)(<<<|<<-|<<|<&|<>|<|>>|>&|>\||>)/) ?? this.src.slice(this.i).match(/^()(&>>|&>)/);
    if (!m || (m[1] && this.i > 0 && !META.includes(this.src[this.i - 1]))) return false;
    this.i += m[0].length;
    this.space();
    const op = m[2] === ">|" ? ">" : m[2];
    const c = this.src[this.i];
    if (c === undefined || c === "\n") {
      if (c === "\n") this.newline();
      else this.line++;
      this.fail("newline");
    }
    if (META.includes(c)) this.fail(this.peekToken());
    const r: Redir = { fd: m[1] ? Number(m[1]) : op[0] === "<" ? 0 : 1, op, target: this.word() };
    into.push(r);
    if (op === "<<" || op === "<<-") {
      const quoted = r.target.parts.some((p) => p.t !== "lit") || r.target.text.includes("\\");
      const end = r.target.parts.map((p) => (p.t === "lit" || p.t === "quoted" ? p.v : p.t === "dq" ? p.parts.map((q) => ("v" in q ? q.v : "")).join("") : "")).join("");
      this.pendingDocs.push({ r, end, quoted, strip: op === "<<-" });
    }
    return true;
  }

  private command(): Command {
    this.space();
    const line = this.line;
    const base = { line, redirs: [] as Redir[] };
    const finish = (c: Command): Command => {
      while (this.redirs(c.redirs));
      return c;
    };
    const c = this.src[this.i];
    if (c === undefined) this.fail();
    if (c === "(") {
      if (this.src[this.i + 1] === "(") {
        const save = this.i;
        const e = this.mathBody(2);
        if (e) return finish({ ...base, t: "math", expr: e });
        this.i = save;
      }
      this.i++;
      const body = this.list(true);
      this.blankLines();
      if (this.src[this.i] !== ")") this.i >= this.src.length ? this.fail() : this.fail(this.peekToken());
      if (!body.length) this.fail(")");
      this.i++;
      return finish({ ...base, t: "subshell", body });
    }
    if (this.takeWord("{")) {
      const body = this.body("}");
      this.takeWord("}");
      return finish({ ...base, t: "group", body });
    }
    if (this.takeWord("if")) {
      const branches: { test: List; body: List }[] = [];
      let otherwise: List | undefined;
      do {
        const test = this.body("then");
        this.expect("then");
        branches.push({ test, body: this.body("elif", "else", "fi") });
      } while (this.takeWord("elif"));
      if (this.takeWord("else")) otherwise = this.body("fi");
      this.expect("fi");
      return finish({ ...base, t: "if", branches, otherwise });
    }
    if (this.isWord("while") || this.isWord("until")) {
      const until = this.takeWord("until");
      if (!until) this.takeWord("while");
      const test = this.body("do");
      this.expect("do");
      const body = this.body("done");
      this.expect("done");
      return finish({ ...base, t: "while", until, test, body });
    }
    if (this.takeWord("for")) return finish(this.forLoop(base));
    if (this.takeWord("select")) return finish({ ...this.forLoop(base), t: "select" } as Command);
    if (this.takeWord("case")) {
      this.space();
      const word = this.word();
      this.expect("in");
      const items: { patterns: Word[]; body: List; end: string }[] = [];
      for (;;) {
        this.blankLines();
        if (this.i >= this.src.length) this.fail();
        if (this.takeWord("esac")) break;
        if (this.src[this.i] === "(") this.i++;
        const patterns: Word[] = [];
        for (;;) {
          this.space();
          if (META.includes(this.src[this.i] ?? "\n")) this.i >= this.src.length ? this.fail() : this.fail(this.peekToken());
          patterns.push(this.word());
          this.space();
          if (this.src[this.i] === "|") this.i++;
          else break;
        }
        if (this.src[this.i] !== ")") this.i >= this.src.length ? this.fail() : this.fail(this.peekToken());
        this.i++;
        const body = this.list(true);
        this.blankLines();
        const end = this.src.slice(this.i).match(/^(;;&|;;|;&)/)?.[0] ?? "";
        this.i += end.length;
        items.push({ patterns, body, end });
        if (!end) {
          this.expect("esac");
          break;
        }
      }
      return finish({ ...base, t: "case", word, items });
    }
    if (this.isWord("[[")) {
      this.takeWord("[[");
      const expr = this.condOr();
      this.blankLines();
      if (!this.takeWord("]]")) this.i >= this.src.length ? this.fail() : this.condFail();
      return finish({ ...base, t: "cond", expr });
    }
    for (const w of ["then", "else", "elif", "fi", "do", "done", "esac", "}"]) if (this.isWord(w)) this.fail(w);
    if (";|&)".includes(c)) this.fail(this.peekToken());
    if (this.takeWord("function")) {
      this.space();
      const name = this.word().text;
      this.space();
      if (/^\(\s*\)/.test(this.src.slice(this.i))) this.i = this.src.indexOf(")", this.i) + 1;
      this.blankLines();
      return { ...base, t: "func", name, body: this.command() };
    }
    const fn = this.src.slice(this.i).match(/^([^\s|&;()<>$'"\\=]+)[ \t]*\([ \t]*\)/);
    if (fn && !RESERVED.has(fn[1])) {
      this.i += fn[0].length;
      this.blankLines();
      if (this.i >= this.src.length) this.fail();
      return { ...base, t: "func", name: fn[1], body: this.command() };
    }
    return this.simple(base);
  }

  private forLoop(base: Base): Command {
    this.space();
    if (this.src.startsWith("((", this.i)) {
      const e = this.mathBody(2);
      if (!e) this.fail();
      const [init = "", test = "", step = ""] = e.text.split(";");
      const w = (t: string): Word => ({ parts: new Parser(t.trim()).dqParts(false), text: t.trim() });
      const body = this.doBody();
      return { ...base, t: "cfor", init: w(init), test: w(test), step: w(step), body };
    }
    const name = this.src.slice(this.i).match(/^[A-Za-z_]\w*/)?.[0];
    if (!name) {
      const t = this.peekToken();
      if (META.includes(t[0]) || t === "newline") this.fail(t);
      throw new SyntaxErr(`\`${t}': not a valid identifier`, this.line);
    }
    this.i += name.length;
    let words: Word[] | null = null;
    this.blankLines();
    if (this.takeWord("in")) {
      words = [];
      for (;;) {
        this.space();
        const c = this.src[this.i];
        if (c === undefined) this.fail();
        if (c === ";" || c === "\n") break;
        if (META.includes(c)) this.fail(this.peekToken());
        words.push(this.word());
      }
    }
    return { ...base, t: "for", name, words, body: this.doBody() };
  }

  private doBody(): List {
    this.space();
    if (this.src[this.i] === ";" && this.src[this.i + 1] !== ";") this.i++;
    this.expect("do");
    const body = this.body("done");
    this.expect("done");
    return body;
  }

  private simple(base: Base): Command {
    const cmd: Command = { ...base, t: "simple", assigns: [], words: [], text: "" };
    const start = this.i;
    for (;;) {
      if (this.redirs(cmd.redirs)) continue;
      const c = this.src[this.i];
      if (c === undefined || "\n;|&)".includes(c)) break;
      if (c === "(") this.fail("(");
      if (!cmd.words.length) {
        const a = this.src.slice(this.i).match(/^([A-Za-z_]\w*)(\+?=)/) ?? null;
        const ai = a ? null : this.src.slice(this.i).match(/^([A-Za-z_]\w*)\[/);
        if (a) {
          this.i += a[0].length;
          cmd.assigns.push(this.assignValue(a[1], a[2] === "+="));
          continue;
        }
        if (ai) {
          const save = this.i;
          this.i += ai[0].length;
          const index = this.until("]");
          const eq = this.src.slice(this.i).match(/^\+?=/)?.[0];
          if (eq) {
            this.i += eq.length;
            cmd.assigns.push({ ...this.assignValue(ai[1], eq === "+="), index });
            continue;
          }
          this.i = save;
        }
        const plain = this.src.slice(this.i).match(/^[^\s|&;()<>$'"\\`]+/)?.[0];
        const alias = plain && this.aliases.get(plain);
        if (alias && META.includes(this.src[this.i + plain.length] ?? "\n")) {
          this.src = this.src.slice(0, this.i) + alias + this.src.slice(this.i + plain.length);
          const without = new Map(this.aliases);
          without.delete(plain);
          this.aliases = without;
          continue;
        }
      }
      // declare/export/local take assignments as arguments, also with arrays.
      const first = cmd.words[0]?.text;
      const m = /^(export|declare|local|typeset|readonly)$/.test(first ?? "") && this.src.slice(this.i).match(/^([A-Za-z_]\w*)(\+?=)\(/);
      if (m) {
        this.i += m[0].length - 1;
        cmd.assigns.push(this.assignValue(m[1], m[2] === "+="));
        cmd.words.push({ parts: [{ t: "quoted", v: m[1] }], text: m[1] });
        continue;
      }
      cmd.words.push(this.word());
    }
    cmd.text = this.src.slice(start, this.i).trim();
    return cmd;
  }

  private assignValue(name: string, append: boolean): Assign {
    if (this.src[this.i] === "(") {
      this.i++;
      const array: Word[] = [];
      for (;;) {
        this.blankLines();
        if (this.i >= this.src.length) this.fail();
        if (this.src[this.i] === ")") break;
        array.push(this.word());
      }
      this.i++;
      return { name, append, array };
    }
    const c = this.src[this.i];
    if (c === undefined || META.includes(c)) return { name, append, value: { parts: [], text: "" } };
    return { name, append, value: this.word() };
  }

  /* [[ … ]] */
  private condFail(): never {
    const t = this.peekToken();
    throw new SyntaxErr(`syntax error in conditional expression: unexpected token \`${t}'`, this.line, false, this.src.split("\n")[this.line - 1]);
  }
  private condOr(): Cond {
    let a = this.condAnd();
    for (this.blankLines(); this.src.startsWith("||", this.i); this.blankLines()) {
      this.i += 2;
      a = { t: "or", a, b: this.condAnd() };
    }
    return a;
  }
  private condAnd(): Cond {
    let a = this.condNot();
    for (this.blankLines(); this.src.startsWith("&&", this.i); this.blankLines()) {
      this.i += 2;
      a = { t: "and", a, b: this.condNot() };
    }
    return a;
  }
  private condNot(): Cond {
    this.blankLines();
    if (this.takeWord("!")) return { t: "not", a: this.condNot() };
    if (this.src[this.i] === "(") {
      this.i++;
      const e = this.condOr();
      this.blankLines();
      if (this.src[this.i] !== ")") this.condFail();
      this.i++;
      return e;
    }
    if (this.i >= this.src.length) this.fail();
    if (this.isWord("]]")) this.condFail();
    const a = this.word();
    this.space();
    if (/^-[a-zA-Z]$/.test(a.text) && !this.isWord("]]") && !/^(&&|\|\||\))/.test(this.src.slice(this.i))) return { t: "un", op: a.text, a: this.word() };
    const op = this.src.slice(this.i).match(/^(==|=~|=|!=|<|>|-(?:eq|ne|lt|le|gt|ge|nt|ot|ef)(?=\s))/)?.[0];
    if (!op) return { t: "word", a };
    this.i += op.length;
    this.space();
    if (this.i >= this.src.length) this.fail();
    if (this.isWord("]]")) this.condFail();
    if (op !== "=~") return { t: "bin", op, a, b: this.word() };
    // A regular expression may hold ( ) | without quotes.
    const start = this.i;
    let depth = 0;
    while (this.i < this.src.length) {
      const c = this.src[this.i];
      if (c === "\\") this.i++;
      else if (c === "(") depth++;
      else if (c === ")") depth--;
      else if (/\s/.test(c) && depth <= 0) break;
      else if (c === '"' || c === "'") this.i = this.src.indexOf(c, this.i + 1);
      this.i++;
    }
    const text = this.src.slice(start, this.i);
    return { t: "bin", op, a, b: { parts: new Parser(text).allParts(), text } };
  }

  /* Words */

  private allParts(): Part[] {
    const out: Part[] = [];
    while (this.i < this.src.length) {
      const c = this.src[this.i];
      if ("()|<>&; \t".includes(c)) {
        out.push({ t: "lit", v: c });
        this.i++;
      } else out.push(...this.word().parts);
    }
    return out;
  }

  /** Reads "((" … "))" and returns the text between. Null when it is not arithmetic. */
  private mathBody(open: number): Word | null {
    this.i += open;
    let depth = 0;
    const start = this.i;
    while (this.i < this.src.length) {
      const c = this.src[this.i];
      if (c === "(") depth++;
      else if (c === ")") {
        if (depth === 0) {
          if (this.src[this.i + 1] !== ")") return null;
          const text = this.src.slice(start, this.i);
          this.i += 2;
          return { parts: new Parser(text).dqParts(false), text };
        }
        depth--;
      } else if (c === "\n") this.line++;
      this.i++;
    }
    this.fail();
  }

  /** Text up to a closing character, with expansions, e.g. an array index. */
  private until(close: string): Word {
    const start = this.i;
    const parts: Part[] = [];
    while (this.src[this.i] !== close) {
      if (this.i >= this.src.length) this.fail();
      this.piece(parts);
    }
    const text = this.src.slice(start, this.i);
    this.i++;
    return { parts, text };
  }

  /** One unit of a word: a quote, an expansion or a character. */
  private piece(parts: Part[]) {
    const s = this.src;
    const c = s[this.i];
    const lit = (v: string) => {
      const last = parts[parts.length - 1];
      if (last?.t === "lit") last.v += v;
      else parts.push({ t: "lit", v });
    };
    if (c === "'") {
      const e = s.indexOf("'", this.i + 1);
      if (e < 0) throw new SyntaxErr("unexpected EOF while looking for matching `''", this.line, true);
      const v = s.slice(this.i + 1, e);
      this.line += v.split("\n").length - 1;
      parts.push({ t: "quoted", v });
      this.i = e + 1;
    } else if (c === '"') {
      this.i++;
      const from = this.line;
      const inner = this.dqParts(false, '"');
      if (s[this.i] !== '"') throw new SyntaxErr("unexpected EOF while looking for matching `\"'", from, true);
      this.i++;
      parts.push({ t: "dq", parts: inner });
    } else if (c === "\\") {
      if (s[this.i + 1] === "\n") {
        this.i += 2;
        this.line++;
      } else if (this.i + 1 >= s.length) {
        throw new SyntaxErr("syntax error: unexpected end of file", this.line, true);
      } else {
        parts.push({ t: "quoted", v: s[this.i + 1] });
        this.i += 2;
      }
    } else if (c === "$" && s[this.i + 1] === "'") {
      let v = "";
      this.i += 2;
      while (s[this.i] !== "'") {
        if (this.i >= s.length) throw new SyntaxErr("unexpected EOF while looking for matching `''", this.line, true);
        if (s[this.i] === "\\") {
          const m = s.slice(this.i).match(/^\\([abefnrtv\\'"?]|x[0-9a-fA-F]{1,2}|[0-7]{1,3}|u[0-9a-fA-F]{1,4})/);
          v += m ? unescape1(m[1]) : s.slice(this.i, this.i + 2);
          this.i += m ? m[0].length : 2;
        } else v += s[this.i++];
      }
      this.i++;
      parts.push({ t: "quoted", v });
    } else if (c === "$" || c === "`") {
      const p = this.dollar();
      if (p) parts.push(p);
      else lit("$");
    } else {
      if (c === "\n") this.line++;
      lit(c);
      this.i++;
    }
  }

  word(): Word {
    const start = this.i;
    const parts: Part[] = [];
    while (this.i < this.src.length && !META.includes(this.src[this.i])) this.piece(parts);
    if (this.i === start) this.fail(this.peekToken());
    return { parts, text: this.src.slice(start, this.i) };
  }

  /** Text inside double quotes, a here-document (`doc`) or an arithmetic expression. */
  dqParts(doc: boolean, close = ""): Part[] {
    const parts: Part[] = [];
    let text = "";
    const flush = () => {
      if (text) parts.push({ t: "quoted", v: text });
      text = "";
    };
    while (this.i < this.src.length) {
      const c = this.src[this.i];
      if (close && c === close) break;
      if (c === "\\") {
        const n = this.src[this.i + 1];
        if (n === "\n") this.line++;
        else if (n !== undefined && ("$`\\".includes(n) || (n === '"' && !doc))) text += n;
        else text += c + (n ?? "");
        this.i += 2;
      } else if (c === "$" || c === "`") {
        const p = this.dollar();
        if (p) {
          flush();
          parts.push(p);
        } else text += "$";
      } else {
        if (c === "\n") this.line++;
        text += c;
        this.i++;
      }
    }
    flush();
    return parts;
  }

  /** $name, ${…}, $(…), $((…)) or `…`. Returns null for a lone $. */
  private dollar(): Part | null {
    const s = this.src;
    if (s[this.i] === "`") {
      const m = s.slice(this.i).match(/^`((?:[^`\\]|\\[^])*)`/);
      if (!m) throw new SyntaxErr("unexpected EOF while looking for matching ``'", this.line, true);
      this.i += m[0].length;
      const text = m[1].replace(/\\([`$\\])/g, "$1");
      return { t: "sub", list: this.nested(text), text };
    }
    this.i++;
    const c = s[this.i];
    if (c === "(") {
      if (s[this.i + 1] === "(") {
        const save = this.i;
        const line = this.line;
        const e = this.mathBody(2);
        if (e) return { t: "arith", expr: e };
        this.i = save;
        this.line = line;
      }
      this.i++;
      const start = this.i;
      const list = this.list(true);
      this.blankLines();
      if (s[this.i] !== ")") {
        if (this.i >= s.length) throw new SyntaxErr("unexpected EOF while looking for matching `)'", this.line, true);
        this.fail(this.peekToken());
      }
      const text = s.slice(start, this.i);
      this.i++;
      return { t: "sub", list, text };
    }
    if (c === "{") {
      this.i++;
      return this.braceParam();
    }
    const m = s.slice(this.i).match(/^([A-Za-z_]\w*|[0-9@*#?$!-])/);
    if (!m) return null;
    this.i += m[0].length;
    return { t: "param", name: m[0] };
  }

  private nested(text: string): List {
    const p = new Parser(text);
    p.line = this.line;
    const l = p.list(true);
    if (p.i < text.length) p.fail(p.peekToken());
    return l;
  }

  private braceParam(): Part {
    const s = this.src;
    const start = this.i;
    const bad = (): never => {
      const e = s.indexOf("}", start);
      if (e < 0) throw new SyntaxErr("unexpected EOF while looking for matching `}'", this.line, true);
      throw new SyntaxErr(`\${${s.slice(start, e)}}: bad substitution`, this.line);
    };
    const length = s[this.i] === "#" && /[A-Za-z_0-9@*]/.test(s[this.i + 1] ?? "");
    if (length) this.i++;
    const indirect = s[this.i] === "!" && /[A-Za-z_]/.test(s[this.i + 1] ?? "");
    if (indirect) this.i++;
    const m = s.slice(this.i).match(/^([A-Za-z_]\w*|\d+|[@*#?$!-])/);
    if (!m) return bad();
    this.i += m[0].length;
    const p: Part = { t: "param", name: m[0], length, indirect };
    if (s[this.i] === "[") {
      this.i++;
      p.index = this.until("]");
    }
    if (s[this.i] === "}") {
      this.i++;
      return p;
    }
    const op = s.slice(this.i).match(/^(:[-=+?]|[-=+?]|##?|%%?|\/\/|\/#|\/%|\/|\^\^?|,,?|:|@[QUuLAa])/);
    if (!op || length) return bad();
    this.i += op[0].length;
    p.op = op[0];
    const grab = (stops: string): Word => {
      const from = this.i;
      const parts: Part[] = [];
      while (!stops.includes(s[this.i])) {
        if (this.i >= s.length) throw new SyntaxErr("unexpected EOF while looking for matching `}'", this.line, true);
        this.piece(parts);
      }
      return { parts, text: s.slice(from, this.i) };
    };
    if (op[0][0] === "/") {
      p.arg = grab("/}");
      if (s[this.i] === "/") {
        this.i++;
        p.arg2 = grab("}");
      }
    } else if (op[0] === ":") {
      p.arg = grab(":}");
      if (s[this.i] === ":") {
        this.i++;
        p.arg2 = grab("}");
      }
    } else p.arg = grab("}");
    this.i++;
    return p;
  }
}

export function unescape1(e: string): string {
  const map: Record<string, string> = { a: "\x07", b: "\b", e: "\x1b", f: "\f", n: "\n", r: "\r", t: "\t", v: "\v" };
  if (map[e]) return map[e];
  if (/^[xu]/.test(e)) return String.fromCharCode(parseInt(e.slice(1), 16));
  if (/^[0-7]/.test(e)) return String.fromCharCode(parseInt(e, 8) & 255);
  return e;
}

/** Does the text need more lines before it can run? */
export function isIncomplete(text: string): boolean {
  if (/(^|[^\\])(\\\\)*\\$/.test(text)) return true;
  try {
    const p = new Parser(`${text}\n`);
    while (p.next());
    return false;
  } catch (e) {
    return e instanceof SyntaxErr && e.incomplete;
  }
}
