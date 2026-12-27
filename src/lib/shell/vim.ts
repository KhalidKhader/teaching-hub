// A small Vim: the modes, motions, operators and ex commands that a first
// course needs. Keys are named: "a", "Enter", "Esc", "Backspace", "Left", "C-r".
type Mode = "normal" | "insert" | "replace" | "visual" | "vline" | "cmd" | "search" | "confirm";
interface Pos {
  row: number;
  col: number;
}
interface Snapshot extends Pos {
  lines: string[];
}
interface Target extends Pos {
  linewise?: boolean;
  /** The character under the target belongs to the range. */
  inclusive?: boolean;
  /** Text objects start somewhere else than the cursor. */
  from?: Pos;
}

export interface VimOptions {
  name: string;
  text: string;
  isNew?: boolean;
  /** Returns an error text, or null when the file was written. */
  save: (text: string, name?: string) => string | null;
}

const kind = (c: string | undefined, big = false) => (c === undefined || /\s/.test(c) ? 0 : big || /\w/.test(c) ? 1 : 2);
const PAIRS: Record<string, string> = { "(": ")", "[": "]", "{": "}", ")": "(", "]": "[", "}": "{" };

/** Vim pattern to JavaScript: ( ) + ? | { are plain unless they have a backslash. */
export function vimRegex(p: string, flags = "", ignoreCase = false): RegExp {
  let out = "";
  let ic = ignoreCase;
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (c === "\\") {
      const n = p[++i] ?? "\\";
      if (n === "c") ic = true;
      else if (n === "C") ic = false;
      else if ("()|+?{".includes(n)) out += n;
      else if (n === "=") out += "?";
      else if (n === "<" || n === ">") out += "\\b";
      else out += `\\${n}`;
    } else if (c === "[") {
      const e = p.indexOf("]", i + 2);
      if (e < 0) out += "\\[";
      else {
        out += p.slice(i, e + 1);
        i = e;
      }
    } else if ("()+?|{}".includes(c)) out += `\\${c}`;
    else if (c === "*" && (out === "" || out === "^")) out += "\\*";
    else out += c;
  }
  return new RegExp(out, flags + (ic ? "i" : ""));
}

export class Vim {
  lines: string[];
  row = 0;
  col = 0;
  mode: Mode = "normal";
  cmdline = "";
  message = "";
  error = false;
  number = false;
  relative = false;
  highlight = false;
  ignoreCase = false;
  modified = false;
  done = false;
  name: string;
  anchor: Pos = { row: 0, col: 0 };
  /** Keys of an unfinished command, for example "2d". */
  pending = "";
  lastSearch = "";
  private forward = true;
  private isNew: boolean;
  private want = 0; // column to return to when moving up and down
  private reg = { text: "", linewise: false };
  private undos: Snapshot[] = [];
  private redos: Snapshot[] = [];
  private find: { key: string; ch: string } | null = null;
  private rec: string[] = [];
  private last: string[] = [];
  private touched = false;
  private playing = false;
  private hist: string[] = [];
  private histAt = 0;
  private ask: { list: Pos[]; re: RegExp; to: string; n: number } | null = null;
  private save: VimOptions["save"];
  page = 20;

  constructor(o: VimOptions) {
    this.lines = o.text === "" ? [""] : o.text.replace(/\n$/, "").split("\n");
    this.name = o.name;
    this.isNew = !!o.isNew;
    this.save = o.save;
    this.message = !o.name ? "" : o.isNew ? `"${o.name}" [New]` : `"${o.name}" ${this.size()}`;
  }

  get text() {
    return this.lines.length === 1 && !this.lines[0] ? "" : `${this.lines.join("\n")}\n`;
  }
  private size() {
    const t = this.text;
    return `${t ? this.lines.length : 0}L, ${new TextEncoder().encode(t).length}B`;
  }
  private get line() {
    return this.lines[this.row];
  }

  /** What the bottom line of the screen shows. */
  get status(): string {
    if (this.mode === "cmd") return `:${this.cmdline}`;
    if (this.mode === "search") return `${this.forward ? "/" : "?"}${this.cmdline}`;
    if (this.mode === "confirm") return `replace with ${this.ask?.to} (y/n/a/q)?`;
    if (this.mode === "insert") return "-- INSERT --";
    if (this.mode === "replace") return "-- REPLACE --";
    if (this.mode === "visual") return "-- VISUAL --";
    if (this.mode === "vline") return "-- VISUAL LINE --";
    return this.message;
  }

  /* Editing */

  private snap() {
    this.undos.push({ lines: [...this.lines], row: this.row, col: this.col });
    if (this.undos.length > 500) this.undos.shift();
    this.redos = [];
    this.modified = true;
    this.touched = true;
  }
  private say(m: string, error = false) {
    this.message = m;
    this.error = error;
  }
  private clamp() {
    this.row = Math.max(0, Math.min(this.row, this.lines.length - 1));
    const max = this.line.length - (this.mode === "normal" ? 1 : 0);
    this.col = Math.max(0, Math.min(this.col, max));
  }
  private put(p: Pos) {
    this.row = p.row;
    this.col = p.col;
    this.clamp();
    this.want = this.col;
  }

  key(k: string) {
    if (this.done) return;
    if (this.mode === "normal" && !this.pending) {
      this.rec = [];
      this.touched = false;
      if (!["C-g"].includes(k)) this.say("");
    }
    this.rec.push(k);
    this.press(k);
    if (this.done) return;
    this.clamp();
    if (this.mode === "normal" && !this.pending && this.touched && !this.playing && !/^(u|C-r|\.|:)/.test(this.rec[0])) this.last = this.rec;
  }

  private press(k: string) {
    if (k === "C-[" || k === "C-c") k = "Esc";
    switch (this.mode) {
      case "insert":
      case "replace":
        return this.insert(k);
      case "cmd":
      case "search":
        return this.prompt(k);
      case "confirm":
        return this.confirm(k);
      default:
        return this.normal(k);
    }
  }

  private insert(k: string) {
    const l = this.line;
    if (k === "Esc") {
      this.mode = "normal";
      this.col = Math.max(0, this.col - 1);
      this.want = this.col;
    } else if (k === "Enter") {
      this.lines.splice(this.row, 1, l.slice(0, this.col), l.slice(this.col));
      this.row++;
      this.col = 0;
    } else if (k === "Backspace" || k === "C-h") {
      if (this.col) {
        this.lines[this.row] = l.slice(0, this.col - 1) + l.slice(this.col);
        this.col--;
      } else if (this.row) {
        this.col = this.lines[this.row - 1].length;
        this.lines.splice(this.row - 1, 2, this.lines[this.row - 1] + l);
        this.row--;
      }
    } else if (k === "C-w") {
      const cut = l.slice(0, this.col).replace(/(\w+|[^\w\s]+)?\s*$/, "");
      this.lines[this.row] = cut + l.slice(this.col);
      this.col = cut.length;
    } else if (k === "Delete") {
      if (this.col < l.length) this.lines[this.row] = l.slice(0, this.col) + l.slice(this.col + 1);
      else if (this.row < this.lines.length - 1) this.lines.splice(this.row, 2, l + this.lines[this.row + 1]);
    } else if (k === "Tab" || k.length === 1) {
      const c = k === "Tab" ? "\t" : k;
      this.lines[this.row] = l.slice(0, this.col) + c + l.slice(this.col + (this.mode === "replace" ? 1 : 0));
      this.col++;
    } else this.arrow(k);
  }

  private arrow(k: string) {
    const page = Math.max(1, this.page - 2);
    const move: Record<string, () => void> = {
      Left: () => this.col--,
      Right: () => this.col++,
      Up: () => this.row--,
      Down: () => this.row++,
      Home: () => (this.col = 0),
      End: () => (this.col = Infinity),
      PageUp: () => (this.row -= page),
      PageDown: () => (this.row += page),
    };
    move[k]?.();
    if (Math.abs(this.row) === Infinity) this.row = 0;
    this.clamp();
  }

  /* Command line and search */

  private prompt(k: string) {
    if (k === "Esc" || (k === "Backspace" && !this.cmdline)) {
      this.mode = "normal";
      return;
    }
    if (k === "Backspace") this.cmdline = this.cmdline.slice(0, -1);
    else if (k === "C-u") this.cmdline = "";
    else if (k === "Up" || k === "Down") {
      this.histAt = Math.max(0, Math.min(this.hist.length, this.histAt + (k === "Up" ? -1 : 1)));
      this.cmdline = this.hist[this.histAt] ?? "";
    } else if (k === "Enter") {
      const was = this.mode;
      this.mode = "normal";
      if (was === "search") {
        this.lastSearch = this.cmdline || this.lastSearch;
        this.search(this.forward);
      } else if (this.cmdline.trim()) {
        this.hist.push(this.cmdline);
        this.ex(this.cmdline.trim());
      }
    } else if (k.length === 1) this.cmdline += k;
  }

  private search(forward: boolean) {
    if (!this.lastSearch) return this.say("E35: No previous regular expression", true);
    let re: RegExp;
    try {
      re = vimRegex(this.lastSearch, "g", this.ignoreCase);
    } catch {
      return this.say(`E486: Pattern not found: ${this.lastSearch}`, true);
    }
    const hits = this.lines.flatMap((l, row) => [...l.matchAll(re)].map((m) => ({ row, col: m.index })));
    if (!hits.length) return this.say(`E486: Pattern not found: ${this.lastSearch}`, true);
    const after = (p: Pos) => p.row > this.row || (p.row === this.row && p.col > this.col);
    const before = (p: Pos) => p.row < this.row || (p.row === this.row && p.col < this.col);
    let to = forward ? hits.find(after) : hits.filter(before).pop();
    if (to) this.say(`${forward ? "/" : "?"}${this.lastSearch}`);
    else {
      to = forward ? hits[0] : hits[hits.length - 1];
      this.say(forward ? "search hit BOTTOM, continuing at TOP" : "search hit TOP, continuing at BOTTOM", true);
    }
    this.put(to);
  }

  private write(name?: string): boolean {
    const f = name || this.name;
    if (!f) {
      this.say("E32: No file name", true);
      return false;
    }
    const err = this.save(this.text, name);
    if (err) {
      this.say(`"${f}" E212: Can't open file for writing (${err})`, true);
      return false;
    }
    const fresh = this.isNew || (!!name && name !== this.name);
    this.name ||= f;
    if (!name || name === this.name) {
      this.modified = false;
      this.isNew = false;
    }
    this.say(`"${f}" ${fresh ? "[New] " : ""}${this.size()} written`);
    return true;
  }

  private ex(line: string) {
    // Line range: %, 3, 2,5, ., $, '<,'>
    let from = this.row;
    let to = this.row;
    let ranged = false;
    const spot = "(?:\\d+|\\.|\\$|'<|'>)(?:[+-]\\d+)?";
    const r = line.match(new RegExp(`^(?:(%)|(${spot})(?:,(${spot}))?)`));
    const at = (s: string) => {
      const [, base, off] = s.match(/^(\d+|\.|\$|'<|'>)([+-]\d+)?$/)!;
      const sel = [this.anchor.row, this.row].sort((a, b) => a - b);
      const n = base === "." ? this.row : base === "$" ? this.lines.length - 1 : base === "'<" ? sel[0] : base === "'>" ? sel[1] : Number(base) - 1;
      return Math.max(0, n + Number(off ?? 0));
    };
    if (r) {
      ranged = true;
      if (r[1]) [from, to] = [0, this.lines.length - 1];
      else {
        from = at(r[2]);
        to = r[3] ? at(r[3]) : from;
      }
      line = line.slice(r[0].length).trim();
      if (to >= this.lines.length || from > to) {
        if (line) return this.say("E16: Invalid range", true);
        to = Math.min(to, this.lines.length - 1);
      }
      if (!line) return this.put({ row: to, col: this.lines[to].search(/\S|$/) });
    }
    const m = line.match(/^(s(?=[^\w\s])|[a-z]+)(!?)\s*(.*)$/i);
    if (!m) return this.say(line.startsWith("!") ? "Shell commands inside Vim are not part of this practice editor" : `E492: Not an editor command: ${line}`, true);
    const [, cmd, bang, arg] = m;
    switch (cmd) {
      case "w":
      case "write":
        this.write(arg || undefined);
        return;
      case "wq":
      case "x":
      case "xit":
      case "wqa":
      case "xa":
        if (cmd.startsWith("x") && !this.modified && !arg) this.done = true;
        else if (this.write(arg || undefined)) this.done = true;
        return;
      case "q":
      case "quit":
      case "qa":
      case "qall":
        if (this.modified && !bang) return this.say("E37: No write since last change (add ! to override)", true);
        this.done = true;
        return;
      case "s":
      case "substitute":
        return this.substitute(arg, from, to);
      case "d":
      case "delete":
        this.snap();
        this.cut(from, to);
        return;
      case "y":
      case "yank":
        this.reg = { text: this.lines.slice(from, to + 1).join("\n"), linewise: true };
        return;
      case "set":
      case "se": {
        const on: Record<string, () => void> = {
          number: () => (this.number = true),
          nu: () => (this.number = true),
          nonumber: () => (this.number = false),
          nonu: () => (this.number = false),
          relativenumber: () => (this.relative = true),
          rnu: () => (this.relative = true),
          norelativenumber: () => (this.relative = false),
          nornu: () => (this.relative = false),
          hlsearch: () => (this.highlight = true),
          hls: () => (this.highlight = true),
          nohlsearch: () => (this.highlight = false),
          nohls: () => (this.highlight = false),
          ignorecase: () => (this.ignoreCase = true),
          ic: () => (this.ignoreCase = true),
          noignorecase: () => (this.ignoreCase = false),
          noic: () => (this.ignoreCase = false),
        };
        for (const o of arg.split(/\s+/).filter(Boolean)) {
          if (on[o]) on[o]();
          else if (!/^(no)?(ai|autoindent|si|smartindent|et|expandtab|wrap|ruler|showcmd|showmode|incsearch|is|syntax|paste|(ts|tabstop|sw|shiftwidth|sts|softtabstop|mouse)=\w*)$/.test(o)) return this.say(`E518: Unknown option: ${o}`, true);
        }
        return;
      }
      case "noh":
      case "nohlsearch":
        this.highlight = false;
        return;
      case "syntax":
        return;
      case "e":
      case "edit":
        if (bang && !arg) {
          while (this.undos.length) this.lines = this.undos.pop()!.lines;
          this.modified = false;
          return this.say(`"${this.name}" ${this.size()}`);
        }
        return this.say("Leave Vim first (:wq or :q!), then open the other file", true);
      case "help":
      case "h":
        return this.say("i insert · Esc normal · :w save · :q quit · :q! quit without saving · /text search");
      default:
        if (ranged && !cmd) return;
        return this.say(`E492: Not an editor command: ${line}`, true);
    }
  }

  private substitute(arg: string, from: number, to: number) {
    const d = arg[0];
    if (!d) return this.say("E486: Pattern not found", true);
    const parts = [""];
    for (let i = 1; i < arg.length; i++) {
      if (arg[i] === "\\" && arg[i + 1] === d) parts[parts.length - 1] += arg[++i];
      else if (arg[i] === "\\") parts[parts.length - 1] += arg[i] + (arg[++i] ?? "");
      else if (arg[i] === d && parts.length < 3) parts.push("");
      else parts[parts.length - 1] += arg[i];
    }
    const [pat, to2 = "", flags = ""] = parts;
    const source = pat || this.lastSearch;
    let re: RegExp;
    try {
      re = vimRegex(source, flags.includes("g") ? "g" : "", this.ignoreCase || flags.includes("i"));
    } catch {
      return this.say(`E486: Pattern not found: ${source}`, true);
    }
    this.lastSearch = source;
    if (!this.lines.slice(from, to + 1).some((l) => l.search(re) >= 0)) return this.say(`E486: Pattern not found: ${source}`, true);
    this.snap();
    if (flags.includes("c")) {
      const list: Pos[] = [];
      for (let r = from; r <= to; r++) for (const m of flags.includes("g") ? this.lines[r].matchAll(re) : [this.lines[r].match(re)]) if (m) list.push({ row: r, col: m.index! });
      this.ask = { list, re: new RegExp(re.source, re.flags.replace("g", "")), to: to2, n: 0 };
      this.mode = "confirm";
      Object.assign(this, list[0]);
      return;
    }
    let n = 0;
    let rows = 0;
    const out: string[] = [];
    this.lines.forEach((l, i) => {
      if (i < from || i > to) return void out.push(l);
      const before = n;
      const next = l.replace(re, (...m) => {
        n++;
        return this.fill(to2, m as string[]);
      });
      if (n > before) {
        rows++;
        this.row = out.length;
        this.col = 0;
      }
      out.push(...next.split("\n"));
    });
    this.lines = out;
    if (n > 2) this.say(`${n} substitutions on ${rows} line${rows > 1 ? "s" : ""}`);
  }
  private fill(to: string, m: string[]) {
    return to.replace(/\\(.)|&/g, (x, c) => (x === "&" ? m[0] : /\d/.test(c) ? (typeof m[Number(c)] === "string" ? m[Number(c)] : "") : c === "r" || c === "n" ? "\n" : c === "t" ? "\t" : c));
  }
  private confirm(k: string) {
    const a = this.ask!;
    const one = () => {
      const p = a.list.shift()!;
      const l = this.lines[p.row];
      const m = l.slice(p.col).match(a.re);
      if (!m) return;
      const t = this.fill(a.to, m);
      this.lines[p.row] = l.slice(0, p.col) + t + l.slice(p.col + m[0].length);
      for (const q of a.list) if (q.row === p.row) q.col += t.length - m[0].length;
      a.n++;
    };
    if (k === "y" || k === "l") one();
    else if (k === "n") a.list.shift();
    else if (k === "a") while (a.list.length) one();
    if (k === "q" || k === "l" || k === "Esc") a.list = [];
    if (a.list.length) Object.assign(this, { row: a.list[0].row, col: a.list[0].col });
    else {
      this.mode = "normal";
      if (a.n > 2) this.say(`${a.n} substitutions`);
      this.ask = null;
    }
  }

  /* Normal and visual mode */

  private cut(from: number, to: number) {
    this.reg = { text: this.lines.slice(from, to + 1).join("\n"), linewise: true };
    this.lines.splice(from, to - from + 1);
    if (!this.lines.length) {
      this.lines = [""];
      this.say("--No lines in buffer--");
    } else if (to - from >= 2) this.say(`${to - from + 1} fewer lines`);
    this.row = Math.min(from, this.lines.length - 1);
    this.col = Math.max(0, this.line.search(/\S|$/));
  }

  private normal(k: string) {
    if (k === "Esc") {
      this.pending = "";
      this.mode = "normal";
      return;
    }
    const keys = this.pending + (k.length === 1 ? k : `<${k}>`);
    const visual = this.mode !== "normal";
    // [count] operator [count] motion
    const m = keys.match(/^([1-9]\d*)?([dcy>]|<(?![A-Z][\w-]+>)|g[uU~])?([1-9]\d*)?(.*)$/s)!;
    const [, c1, op, c2, rest] = visual ? [keys, keys.match(/^[1-9]\d*/)?.[0], undefined, undefined, keys.replace(/^[1-9]\d*/, "")] : m;
    const count = c1 || c2 ? Number(c1 ?? 1) * Number(c2 ?? 1) : 0;
    const n = count || 1;
    if (!rest || rest === "g" || /^[fFtTr]$/.test(rest) || ((op || visual) && /^[ia]$/.test(rest)) || rest === "Z" || rest === "z" || rest === "m" || rest === "'" || rest === '"') {
      this.pending = keys;
      return;
    }
    this.pending = "";
    if (visual) return this.visual(rest, n, count);
    if (op) {
      const same = rest === op || (op.length === 2 && rest === op[1]);
      if (same) return this.operate(op, { row: Math.min(this.row + n - 1, this.lines.length - 1), col: 0, linewise: true });
      // cw keeps the space after the word, like ce.
      const motion = op === "c" && /^[wW]$/.test(rest) && kind(this.line[this.col]) ? (rest === "w" ? "e" : "E") : rest;
      const t = this.object(motion) ?? this.motion(motion, n, count, true);
      if (t) this.operate(op, t);
      return;
    }
    const t = this.motion(rest, n, count);
    if (t) {
      this.row = t.row;
      this.col = t.col;
      const keep = /^([jk]|<(Up|Down)>)$/.test(rest);
      if (keep) this.col = Math.min(this.want, Math.max(0, this.line.length - 1));
      this.clamp();
      if (!keep) this.want = rest === "$" || rest === "<End>" ? Infinity : this.col;
      return;
    }
    this.command(rest, n, count);
  }

  private startInsert(snap = true) {
    if (snap) this.snap();
    this.mode = "insert";
  }

  private command(k: string, n: number, count: number) {
    const l = this.line;
    const indent = l.search(/\S|$/);
    switch (k) {
      case "i":
      case "<Insert>":
        return this.startInsert();
      case "a":
        this.startInsert();
        this.col = Math.min(l.length, this.col + 1);
        return;
      case "I":
        this.startInsert();
        this.col = indent;
        return;
      case "A":
        this.startInsert();
        this.col = l.length;
        return;
      case "o":
      case "O":
        this.startInsert();
        if (k === "o") this.row++;
        this.lines.splice(this.row, 0, "");
        this.col = 0;
        return;
      case "R":
        this.snap();
        this.mode = "replace";
        return;
      case "x":
      case "<Delete>":
        if (l) this.operate("d", { row: this.row, col: Math.min(l.length, this.col + n) });
        return;
      case "X":
        if (this.col) this.operate("d", { row: this.row, col: this.col, from: { row: this.row, col: Math.max(0, this.col - n) } });
        return;
      case "s":
        return this.operate("c", { row: this.row, col: Math.min(l.length, this.col + n) });
      case "S":
        return this.operate("c", { row: Math.min(this.row + n - 1, this.lines.length - 1), col: 0, linewise: true });
      case "D":
      case "C":
        return this.operate(k.toLowerCase(), { row: this.row, col: l.length });
      case "Y":
        return this.operate("y", { row: Math.min(this.row + n - 1, this.lines.length - 1), col: 0, linewise: true });
      case "p":
      case "P": {
        const { text, linewise } = this.reg;
        if (!text && !linewise) return;
        this.snap();
        const all = Array.from({ length: n }, () => text).join(linewise ? "\n" : "");
        if (linewise) {
          if (k === "p") this.row++;
          this.lines.splice(this.row, 0, ...all.split("\n"));
          this.col = Math.max(0, this.line.search(/\S|$/));
        } else {
          const at = k === "p" && l ? this.col + 1 : this.col;
          const parts = `${l.slice(0, at)}${all}${l.slice(at)}`.split("\n");
          this.lines.splice(this.row, 1, ...parts);
          this.col = parts.length > 1 ? at : at + all.length - 1;
        }
        return;
      }
      case "J":
        if (this.row < this.lines.length - 1) {
          this.snap();
          for (let i = 0; i < Math.max(1, n - 1) && this.row < this.lines.length - 1; i++) {
            const a = this.line.trimEnd();
            this.col = a.length;
            const b = this.lines[this.row + 1].trimStart();
            this.lines.splice(this.row, 2, a && b ? `${a} ${b}` : a + b);
          }
        }
        return;
      case "~":
        if (l) {
          this.snap();
          const s = l.slice(this.col, this.col + n);
          this.lines[this.row] = l.slice(0, this.col) + [...s].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join("") + l.slice(this.col + n);
          this.col += s.length;
        }
        return;
      case "u":
      case "<C-r>": {
        const [a, b] = k === "u" ? [this.undos, this.redos] : [this.redos, this.undos];
        for (let i = 0; i < n; i++) {
          const s = a.pop();
          if (!s) return this.say(k === "u" ? "Already at oldest change" : "Already at newest change");
          b.push({ lines: [...this.lines], row: this.row, col: this.col });
          this.lines = s.lines;
          this.row = s.row;
          this.col = s.col;
        }
        this.modified = true;
        this.say(k === "u" ? "1 change undone" : "1 change redone");
        return;
      }
      case ".": {
        if (!this.last.length) return;
        const keys = [...this.last];
        this.playing = true;
        for (let i = 0; i < n; i++) for (const x of keys) this.key(x);
        this.playing = false;
        this.rec = ["."];
        return;
      }
      case "v":
      case "V":
        this.mode = k === "v" ? "visual" : "vline";
        this.anchor = { row: this.row, col: this.col };
        return;
      case ":":
        this.mode = "cmd";
        this.cmdline = count ? `.,.+${count - 1}` : "";
        this.histAt = this.hist.length;
        return;
      case "/":
      case "?":
        this.mode = "search";
        this.forward = k === "/";
        this.cmdline = "";
        this.histAt = this.hist.length;
        return;
      case "n":
      case "N":
        for (let i = 0; i < n; i++) this.search((k === "n") === this.forward);
        return;
      case "*":
      case "#": {
        const w = [...l.matchAll(/\w+/g)].find((x) => x.index + x[0].length > this.col);
        if (!w) return this.say("E348: No string under cursor", true);
        this.lastSearch = `\\<${w[0]}\\>`;
        this.forward = k === "*";
        this.search(this.forward);
        return;
      }
      case "ZZ":
        if (!this.modified || this.write()) this.done = true;
        return;
      case "ZQ":
        this.done = true;
        return;
      case "<C-g>":
        return this.say(`"${this.name || "[No Name]"}"${this.modified ? " [Modified]" : ""} ${this.lines.length} lines --${Math.round(((this.row + 1) / this.lines.length) * 100)}%--`);
      default:
        if (/^r./s.test(k)) {
          const c = k === "r<Enter>" ? "\n" : k.length === 2 ? k[1] : "";
          if (!c || this.col + n > l.length) return;
          this.snap();
          this.lines.splice(this.row, 1, ...`${l.slice(0, this.col)}${c.repeat(n)}${l.slice(this.col + n)}`.split("\n"));
          this.col += n - 1;
        }
    }
  }

  private visual(k: string, n: number, count: number) {
    const line = this.mode === "vline";
    if (k === "v" || k === "V") {
      const next = k === "v" ? "visual" : "vline";
      this.mode = this.mode === next ? "normal" : next;
      return;
    }
    if (k === "o") {
      [this.anchor, { row: this.row, col: this.col }] = [{ row: this.row, col: this.col }, this.anchor];
      return;
    }
    if (k === ":") {
      this.mode = "cmd";
      this.cmdline = "'<,'>";
      return;
    }
    const op = { d: "d", x: "d", "<Delete>": "d", y: "y", c: "c", s: "c", ">": ">", "<": "<", u: "gu", U: "gU", "~": "g~", D: "d", Y: "y" }[k];
    if (op) {
      const [a, b] = this.before(this.anchor, this) ? [this.anchor, { row: this.row, col: this.col }] : [{ row: this.row, col: this.col }, this.anchor];
      this.mode = "normal";
      this.operate(op, { ...b, from: a, linewise: line || k === "D" || k === "Y", inclusive: true });
      return;
    }
    if (k === "J") {
      const [a, b] = [Math.min(this.anchor.row, this.row), Math.max(this.anchor.row, this.row)];
      this.mode = "normal";
      this.row = a;
      return this.command("J", b - a + 1, 0);
    }
    const o = this.object(k);
    if (o) {
      this.anchor = o.from!;
      this.row = o.row;
      this.col = o.col - (o.inclusive ? 0 : 1);
      return;
    }
    const t = this.motion(k, n, count);
    if (t) this.put(t);
  }
  private before(a: Pos, b: Pos) {
    return a.row < b.row || (a.row === b.row && a.col <= b.col);
  }

  /** Is this character selected? */
  selected(row: number, col: number): boolean {
    if (this.mode !== "visual" && this.mode !== "vline") return false;
    const here = { row: this.row, col: this.col };
    const [a, b] = this.before(this.anchor, here) ? [this.anchor, here] : [here, this.anchor];
    if (this.mode === "vline") return row >= a.row && row <= b.row;
    return this.before(a, { row, col }) && this.before({ row, col }, b);
  }

  private operate(op: string, t: Target) {
    let a: Pos = t.from ?? { row: this.row, col: this.col };
    let b: Pos = { row: t.row, col: t.col + (t.inclusive ? 1 : 0) };
    if (!t.from && !this.before(a, t)) [a, b] = [{ row: t.row, col: t.col }, { row: this.row, col: this.col + (t.inclusive ? 1 : 0) }];
    if (op === ">" || op === "<") {
      this.snap();
      for (let r = a.row; r <= b.row; r++) this.lines[r] = op === ">" ? (this.lines[r] ? `\t${this.lines[r]}` : "") : this.lines[r].replace(/^(\t| {1,8})/, "");
      this.row = a.row;
      this.col = Math.max(0, this.line.search(/\S|$/));
      return;
    }
    if (t.linewise) {
      if (op === "y") {
        this.reg = { text: this.lines.slice(a.row, b.row + 1).join("\n"), linewise: true };
        this.row = a.row;
        if (b.row - a.row >= 2) this.say(`${b.row - a.row + 1} lines yanked`);
      } else if (op === "d") {
        this.snap();
        this.cut(a.row, b.row);
      } else if (op === "c") {
        this.snap();
        this.reg = { text: this.lines.slice(a.row, b.row + 1).join("\n"), linewise: true };
        this.lines.splice(a.row, b.row - a.row + 1, "");
        this.row = a.row;
        this.col = 0;
        this.mode = "insert";
      } else this.recase(op, { row: a.row, col: 0 }, { row: b.row, col: this.lines[b.row].length });
      return;
    }
    const text = a.row === b.row ? this.lines[a.row].slice(a.col, b.col) : [this.lines[a.row].slice(a.col), ...this.lines.slice(a.row + 1, b.row), this.lines[b.row].slice(0, b.col)].join("\n");
    if (op.startsWith("g")) return this.recase(op, a, b);
    this.reg = { text, linewise: false };
    if (op !== "y") {
      this.snap();
      this.lines.splice(a.row, b.row - a.row + 1, this.lines[a.row].slice(0, a.col) + this.lines[b.row].slice(b.col));
    }
    this.row = a.row;
    this.col = a.col;
    if (op === "c") this.mode = "insert";
    else this.clamp();
    this.want = this.col;
  }
  private recase(op: string, a: Pos, b: Pos) {
    this.snap();
    for (let r = a.row; r <= b.row; r++) {
      const l = this.lines[r];
      const [s, e] = [r === a.row ? a.col : 0, r === b.row ? b.col : l.length];
      const mid = l.slice(s, e);
      this.lines[r] = l.slice(0, s) + (op === "gu" ? mid.toLowerCase() : op === "gU" ? mid.toUpperCase() : [...mid].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join("")) + l.slice(e);
    }
    this.row = a.row;
    this.col = a.col;
  }

  /** iw, aw, i", a(, ip … */
  private object(k: string): Target | null {
    if (!/^[ia].$/.test(k)) return null;
    const around = k[0] === "a";
    const o = k[1];
    const l = this.line;
    const row = this.row;
    if (o === "w" || o === "W") {
      const big = o === "W";
      const t = kind(l[this.col], big);
      let [s, e] = [this.col, this.col];
      while (s > 0 && kind(l[s - 1], big) === t) s--;
      while (e < l.length && kind(l[e], big) === t) e++;
      if (around) {
        if (/\s/.test(l[e] ?? "")) while (/\s/.test(l[e] ?? "")) e++;
        else while (s > 0 && /\s/.test(l[s - 1])) s--;
      }
      return { row, col: e, from: { row, col: s } };
    }
    if (o === "p") {
      const blank = (r: number) => !this.lines[r]?.trim();
      let [s, e] = [row, row];
      while (s > 0 && blank(s - 1) === blank(row)) s--;
      while (e < this.lines.length - 1 && blank(e + 1) === blank(row)) e++;
      if (around) while (e < this.lines.length - 1 && blank(e + 1)) e++;
      return { row: e, col: 0, from: { row: s, col: 0 }, linewise: true };
    }
    if (`"'\``.includes(o)) {
      const at = [...l].map((c, i) => (c === o ? i : -1)).filter((i) => i >= 0);
      for (let i = 0; i + 1 < at.length; i += 2) if (at[i + 1] >= this.col) return { row, col: at[i + 1] + (around ? 1 : 0), from: { row, col: at[i] + (around ? 0 : 1) } };
      return null;
    }
    const open = { b: "(", B: "{", ")": "(", "]": "[", "}": "{" }[o] ?? o;
    if (!"([{".includes(open)) return null;
    let depth = 0;
    for (let r = row, c = this.col; r >= 0; r--, c = (this.lines[r] ?? "").length - 1)
      for (; c >= 0; c--) {
        const x = this.lines[r][c];
        if (x === PAIRS[open] && !(r === row && c === this.col)) depth++;
        else if (x === open && depth-- === 0) {
          const end = this.pair({ row: r, col: c });
          return end && { row: end.row, col: end.col + (around ? 1 : 0), from: { row: r, col: c + (around ? 0 : 1) } };
        }
      }
    return null;
  }
  private pair(p: Pos): Pos | null {
    const x = this.lines[p.row][p.col];
    const y = PAIRS[x];
    const dir = "([{".includes(x) ? 1 : -1;
    let depth = 0;
    for (let r = p.row, c = p.col; r >= 0 && r < this.lines.length; r += dir, c = dir > 0 ? 0 : (this.lines[r] ?? "").length - 1)
      for (; c >= 0 && c < this.lines[r].length; c += dir) {
        if (this.lines[r][c] === x) depth++;
        else if (this.lines[r][c] === y && --depth === 0) return { row: r, col: c };
      }
    return null;
  }

  private motion(k: string, n: number, count: number, op = false): Target | null {
    const l = this.line;
    const { row, col } = this;
    const last = this.lines.length - 1;
    const first = (r: number) => Math.max(0, this.lines[r].search(/\S|$/));
    switch (k) {
      case "h":
      case "<Left>":
      case "<Backspace>":
        return { row, col: Math.max(0, col - n) };
      case "l":
      case "<Right>":
      case " ":
        return { row, col: Math.min(l.length, col + n) };
      case "j":
      case "<Down>":
      case "k":
      case "<Up>": {
        const r = row + (k === "j" || k === "<Down>" ? n : -n);
        if (op && (r < 0 || r > last)) return null;
        return { row: Math.max(0, Math.min(last, r)), col, linewise: true };
      }
      case "+":
      case "<Enter>":
      case "-": {
        const r = Math.max(0, Math.min(last, row + (k === "-" ? -n : n)));
        return { row: r, col: first(r), linewise: true };
      }
      case "0":
      case "<Home>":
        return { row, col: 0 };
      case "^":
        return { row, col: first(row) };
      case "$":
      case "<End>": {
        const r = Math.min(last, row + n - 1);
        return { row: r, col: op ? this.lines[r].length : Math.max(0, this.lines[r].length - 1) };
      }
      case "gg":
      case "G": {
        const r = count ? Math.min(last, count - 1) : k === "G" ? last : 0;
        return { row: r, col: first(r), linewise: true };
      }
      case "H":
      case "M":
      case "L":
        return null;
      case "<PageDown>":
      case "<C-f>":
      case "<PageUp>":
      case "<C-b>":
      case "<C-d>":
      case "<C-u>": {
        const step = /d|u/.test(k) && k.length === 5 ? Math.ceil(this.page / 2) : this.page - 2;
        const r = Math.max(0, Math.min(last, row + (/Down|f|d/.test(k) ? step : -step)));
        return { row: r, col: first(r), linewise: true };
      }
      case "w":
      case "W": {
        let p: Pos = { row, col };
        for (let i = 0; i < n; i++) p = this.nextWord(p, k === "W");
        // dw on the last word of a line stops at the end of the line.
        if (op && p.row > row && n === 1) return { row, col: l.length };
        return p;
      }
      case "b":
      case "B": {
        let p: Pos = { row, col };
        for (let i = 0; i < n; i++) p = this.prevWord(p, k === "B");
        return p;
      }
      case "e":
      case "E": {
        let p: Pos = { row, col };
        for (let i = 0; i < n; i++) p = this.wordEnd(p, k === "E");
        return { ...p, inclusive: true };
      }
      case "{":
      case "}": {
        const d = k === "}" ? 1 : -1;
        let r = row;
        for (let i = 0; i < n; i++) {
          while (r + d >= 0 && r + d <= last && !this.lines[r]) r += d;
          while (r + d >= 0 && r + d <= last && this.lines[r]) r += d;
        }
        return { row: r, col: this.lines[r] && d > 0 ? this.lines[r].length : 0 };
      }
      case "%": {
        const c = l.slice(col).search(/[()[\]{}]/);
        const p = c < 0 ? null : this.pair({ row, col: col + c });
        return p && { ...p, inclusive: true };
      }
      case ";":
      case ",": {
        if (!this.find) return null;
        const f = this.find.key;
        const flip = f === f.toLowerCase() ? f.toUpperCase() : f.toLowerCase();
        return this.findChar(k === ";" ? f : flip, this.find.ch, n);
      }
    }
    if (/^[fFtT]./.test(k) && k.length === 2) {
      this.find = { key: k[0], ch: k[1] };
      return this.findChar(k[0], k[1], n);
    }
    return null;
  }
  private findChar(key: string, ch: string, n: number): Target | null {
    const l = this.line;
    const fwd = key === "f" || key === "t";
    let at = this.col;
    for (let i = 0; i < n; i++) {
      at = fwd ? l.indexOf(ch, at + 1) : at > 0 ? l.lastIndexOf(ch, at - 1) : -1;
      if (at < 0) return null;
    }
    return { row: this.row, col: at + (key === "t" ? -1 : key === "T" ? 1 : 0), inclusive: fwd };
  }
  private nextWord(p: Pos, big: boolean): Pos {
    let { row, col } = p;
    let l = this.lines[row];
    const t = kind(l[col], big);
    if (t) while (kind(l[col], big) === t) col++;
    for (;;) {
      while (col < l.length && !kind(l[col], big)) col++;
      if (col < l.length) return { row, col };
      if (row === this.lines.length - 1) return { row, col: l.length };
      l = this.lines[++row];
      col = 0;
      if (!l) return { row, col };
    }
  }
  private prevWord(p: Pos, big: boolean): Pos {
    let { row, col } = p;
    col--;
    for (;;) {
      const l = this.lines[row];
      while (col >= 0 && !kind(l[col], big)) col--;
      if (col >= 0) {
        const t = kind(l[col], big);
        while (col > 0 && kind(l[col - 1], big) === t) col--;
        return { row, col };
      }
      if (row === 0) return { row, col: 0 };
      col = this.lines[--row].length - 1;
      if (col < 0) return { row, col: 0 };
    }
  }
  private wordEnd(p: Pos, big: boolean): Pos {
    let { row, col } = p;
    col++;
    for (;;) {
      const l = this.lines[row];
      while (col < l.length && !kind(l[col], big)) col++;
      if (col < l.length) {
        const t = kind(l[col], big);
        while (col + 1 < l.length && kind(l[col + 1], big) === t) col++;
        return { row, col };
      }
      if (row === this.lines.length - 1) return { row, col: Math.max(0, l.length - 1) };
      row++;
      col = 0;
    }
  }
}
