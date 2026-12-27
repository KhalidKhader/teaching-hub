// A small assembler for the TASM dialect used in the lab (8086 instructions,
// .MODEL/.DATA/.CODE or SEGMENT/ENDS, PROC, DB/DW/DD/DUP, EQU).
//
// It does not produce machine code. It checks each line the way TASM does,
// lays out segments with real instruction lengths (so offsets, IP values and
// short-jump limits are realistic) and returns instructions the CPU can run.

export type SegIndex = 0 | 1 | 2 | 3; // ES CS SS DS
export type OpSize = 1 | 2;

export const REG16 = ["ax", "cx", "dx", "bx", "sp", "bp", "si", "di"];
export const REG8 = ["al", "cl", "dl", "bl", "ah", "ch", "dh", "bh"];
export const SREG = ["es", "cs", "ss", "ds"];

export interface MemOperand {
  k: "mem";
  base?: "bx" | "bp";
  index?: "si" | "di";
  disp: number;
  size: 0 | 1 | 2 | 4;
  seg?: SegIndex; // explicit or assembler-generated override
  /** Variable named in the source, for translations and explanations. */
  name?: string;
}
export type Operand =
  | { k: "reg"; r: number; size: OpSize }
  | { k: "seg"; r: SegIndex }
  | { k: "imm"; v: number; name?: string; segment?: boolean }
  | { k: "label"; off: number; name?: string; short?: boolean; far?: boolean }
  | MemOperand;

export interface Instr {
  op: string;
  rep?: "rep" | "repe" | "repne";
  args: Operand[];
  size: OpSize; // operand size where it matters
  line: number; // 1-based source line
  off: number;
  len: number;
  seg: number; // index into Program.segments
}

export interface Segment {
  name: string;
  kind: "code" | "data" | "stack";
  bytes: Map<number, number>;
  size: number;
  /** Paragraph (segment register value), assigned when the program is laid out. */
  para: number;
}

export interface SymbolInfo {
  name: string;
  kind: "var" | "label" | "const";
  value: number; // offset or constant
  size: 0 | 1 | 2 | 4;
  seg: number;
  /** Number of elements in the definition, for LENGTH / the memory view. */
  count: number;
  line: number;
}

/** One DB/DW/DD line. */
export interface DataDef {
  name?: string;
  line: number;
  seg: number;
  off: number;
  len: number;
  size: 1 | 2 | 4;
}

export interface AsmError {
  line: number;
  message: string;
}

export interface Program {
  segments: Segment[];
  instrs: Instr[];
  symbols: Map<string, SymbolInfo>;
  data: DataDef[];
  procs: { name: string; line: number; end: number }[];
  entry: { seg: number; off: number };
  /** "exe" = .MODEL small etc., "com" = ORG 100h, "snippet" = bare instructions. */
  format: "exe" | "com" | "snippet";
  stackSize: number;
  errors: AsmError[];
  warnings: AsmError[];
}

export const PSP = 0x0a00;

/* ------------------------------------------------------------------ */
/* Tokens                                                              */
/* ------------------------------------------------------------------ */

type Tok = { t: "id"; s: string } | { t: "num"; v: number } | { t: "str"; s: string } | { t: "p"; s: string };

class Problem extends Error {}
const fail = (m: string): never => {
  throw new Problem(m);
};

function parseNumber(s: string): number {
  const l = s.toLowerCase();
  if (/^[0-9][0-9a-f]*h$/.test(l)) return parseInt(l, 16);
  if (/^[01]+b$/.test(l)) return parseInt(l, 2);
  if (/^[0-7]+[oq]$/.test(l)) return parseInt(l, 8);
  if (/^[0-9]+d?$/.test(l)) return parseInt(l, 10);
  if (/^0x[0-9a-f]+$/.test(l)) return fail(`TASM does not use 0x. Write ${/^[a-f]/.test(l.slice(2)) ? "0" : ""}${l.slice(2).toUpperCase()}h instead of ${s}`);
  if (/^[0-9][0-9a-f]*$/.test(l)) return fail(`"${s}" looks hexadecimal but has no h at the end`);
  return fail(`"${s}" is not a valid number`);
}

function tokenize(line: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < line.length) {
    const c = line[i];
    if (c === ";") break;
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (c === "'" || c === '"') {
      let s = "";
      let j = i + 1;
      for (;;) {
        if (j >= line.length) fail("Missing closing quote");
        if (line[j] === c) {
          if (line[j + 1] === c) {
            s += c;
            j += 2;
            continue;
          }
          break;
        }
        s += line[j++];
      }
      out.push({ t: "str", s });
      i = j + 1;
      continue;
    }
    const num = line.slice(i).match(/^\d\w*/);
    if (num) {
      out.push({ t: "num", v: parseNumber(num[0]) });
      i += num[0].length;
      continue;
    }
    const id = line.slice(i).match(/^(\.?[A-Za-z_@?$][\w@?$]*)/);
    if (id) {
      out.push({ t: "id", s: id[0] });
      i += id[0].length;
      continue;
    }
    if ("[]():,+-*/=<>".includes(c)) {
      out.push({ t: "p", s: c });
      i++;
      continue;
    }
    fail(`Unexpected character "${c}"`);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Expressions                                                         */
/* ------------------------------------------------------------------ */

interface Val {
  n: number;
  reg?: { cls: "r8" | "r16" | "seg"; r: number };
  base?: "bx" | "bp";
  index?: "si" | "di";
  mem?: boolean;
  /** Came from a bare [number] with no symbol, register or segment. */
  bareBracket?: boolean;
  size?: 0 | 1 | 2 | 4;
  seg?: SegIndex;
  /** Segment the symbol lives in (index), when relocatable. */
  sym?: number;
  label?: boolean;
  short?: boolean;
  far?: boolean;
  unknown?: boolean;
  /** OFFSET / SEG result: a plain number, but tied to an address. */
  addr?: boolean;
  name?: string;
  segment?: boolean;
}

const WORD_OPS = new Set(["and", "or", "xor", "not", "mod", "shl", "shr", "ptr", "offset", "seg", "dup", "length", "size", "type", "low", "high", "short", "near", "far"]);

class Parser {
  pos = 0;
  depth = 0;
  constructor(
    readonly toks: Tok[],
    readonly ctx: Pass,
  ) {}
  peek(): Tok | undefined {
    return this.toks[this.pos];
  }
  isP(s: string, at = 0) {
    const t = this.toks[this.pos + at];
    return t?.t === "p" && t.s === s;
  }
  isW(s: string, at = 0) {
    const t = this.toks[this.pos + at];
    return t?.t === "id" && t.s.toLowerCase() === s;
  }
  eatP(s: string) {
    if (!this.isP(s)) fail(`Expected "${s}"`);
    this.pos++;
  }
  done() {
    return this.pos >= this.toks.length;
  }

  expr(): Val {
    let a = this.andExpr();
    while (this.isW("or") || this.isW("xor")) {
      const xor = this.isW("xor");
      this.pos++;
      const b = this.andExpr();
      a = this.konst(a, b, (x, y) => (xor ? x ^ y : x | y));
    }
    return a;
  }
  andExpr(): Val {
    let a = this.notExpr();
    while (this.isW("and")) {
      this.pos++;
      a = this.konst(a, this.notExpr(), (x, y) => x & y);
    }
    return a;
  }
  notExpr(): Val {
    if (this.isW("not")) {
      this.pos++;
      const v = this.notExpr();
      return this.konst(v, { n: 0 }, (x) => ~x & 0xffff);
    }
    return this.sum();
  }
  konst(a: Val, b: Val, f: (x: number, y: number) => number): Val {
    for (const v of [a, b]) if (v.reg || v.mem || v.base || v.index) fail("This operator only works on constants");
    return { n: f(a.n, b.n), unknown: a.unknown || b.unknown };
  }
  sum(): Val {
    let a = this.product();
    while (this.isP("+") || this.isP("-")) {
      const minus = this.isP("-");
      this.pos++;
      const b = this.product();
      a = minus ? this.sub(a, b) : this.add(a, b);
    }
    return a;
  }
  add(a: Val, b: Val): Val {
    if (a.reg || b.reg) fail("A register can only be added inside square brackets, for example [BX+2]");
    if (a.base && b.base) fail("Only one base register is allowed: use BX or BP, not both");
    if (a.index && b.index) fail("Only one index register is allowed: use SI or DI, not both");
    return {
      n: a.n + b.n,
      base: a.base ?? b.base,
      index: a.index ?? b.index,
      mem: a.mem || b.mem,
      bareBracket: (a.bareBracket || !a.mem) && (b.bareBracket || !b.mem) && (a.bareBracket || b.bareBracket),
      size: a.size || b.size,
      seg: a.seg ?? b.seg,
      sym: a.sym ?? b.sym,
      label: a.label || b.label,
      unknown: a.unknown || b.unknown,
      addr: a.addr || b.addr,
      name: a.name ?? b.name,
    };
  }
  sub(a: Val, b: Val): Val {
    if (b.reg || b.base || b.index) fail("A register cannot be subtracted in an address");
    if (b.sym !== undefined || b.addr) return { n: a.n - b.n, unknown: a.unknown || b.unknown }; // distance between two addresses
    return { ...a, n: a.n - b.n, unknown: a.unknown || b.unknown };
  }
  product(): Val {
    let a = this.unary();
    for (;;) {
      let f: ((x: number, y: number) => number) | undefined;
      if (this.isP("*")) f = (x, y) => x * y;
      else if (this.isP("/")) f = (x, y) => (y === 0 ? fail("Division by zero in a constant expression") : Math.trunc(x / y));
      else if (this.isW("mod")) f = (x, y) => (y === 0 ? fail("Division by zero in a constant expression") : x % y);
      else if (this.isW("shl")) f = (x, y) => (x << y) & 0xffff;
      else if (this.isW("shr")) f = (x, y) => (x & 0xffff) >> y;
      else return a;
      this.pos++;
      const b = this.unary();
      if (b.unknown && b.n === 0) b.n = 1; // first pass: value not known yet
      a = this.konst(a, b, f);
    }
  }
  unary(): Val {
    const t = this.peek();
    if (!t) return fail("An operand is missing");
    if (t.t === "p" && (t.s === "-" || t.s === "+")) {
      this.pos++;
      const v = this.unary();
      if (v.reg || v.mem || v.base || v.index) fail(`"${t.s}" can only be used with a constant here`);
      return t.s === "-" ? { n: -v.n, unknown: v.unknown } : v;
    }
    if (t.t === "id") {
      const w = t.s.toLowerCase();
      if (w === "offset" || w === "seg") {
        this.pos++;
        const v = this.unary();
        if (v.reg || v.base || v.index) fail(`${w.toUpperCase()} needs a variable or label, not a register. Use LEA for register addresses`);
        if (w === "offset") return { n: v.n, unknown: v.unknown, addr: true, name: v.name };
        return { n: v.sym === undefined ? 0 : (this.ctx.segments[v.sym]?.para ?? 0), addr: true, unknown: v.unknown, segment: true };
      }
      if (["byte", "word", "dword", "near", "far"].includes(w) && this.isW("ptr", 1)) {
        this.pos += 2;
        const v = this.unary();
        if (w === "near") return v;
        if (w === "far") return { ...v, far: true };
        if (v.reg) fail(`${w.toUpperCase()} PTR is for memory operands, not registers`);
        const size = w === "byte" ? 1 : w === "word" ? 2 : 4;
        return { ...v, size, bareBracket: v.bareBracket };
      }
      if (w === "short") {
        this.pos++;
        return { ...this.unary(), short: true };
      }
      if (w === "low" || w === "high") {
        this.pos++;
        const v = this.unary();
        return { n: w === "low" ? v.n & 255 : (v.n >> 8) & 255, unknown: v.unknown };
      }
      if (w === "length" || w === "size" || w === "type") {
        this.pos++;
        const n = this.peek();
        this.pos++;
        const s = n?.t === "id" ? this.ctx.lookup(n.s) : undefined;
        if (!s) {
          this.ctx.need(`${w.toUpperCase()} needs a variable name`);
          return { n: 1, unknown: true };
        }
        return { n: w === "type" ? s.size : w === "length" ? s.count : s.count * s.size };
      }
    }
    return this.postfix(this.primary());
  }
  postfix(v: Val): Val {
    let a = v;
    while (this.isP("[")) {
      if (a.reg) fail("Write [BX+SI], not BX[SI]");
      const b = this.bracket();
      a = this.add({ ...a, mem: a.mem || a.sym === undefined }, b);
      a.mem = true;
      if (b.base || b.index || v.sym !== undefined || v.seg !== undefined || v.base || v.index) a.bareBracket = false;
    }
    return a;
  }
  bracket(): Val {
    this.eatP("[");
    this.depth++;
    const v = this.expr();
    this.depth--;
    if (!this.isP("]")) fail('Missing "]"');
    this.pos++;
    const free = !v.base && !v.index && v.sym === undefined && v.seg === undefined;
    return { ...v, mem: true, bareBracket: free };
  }
  primary(): Val {
    const t = this.peek();
    if (!t) return fail("An operand is missing");
    if (t.t === "num") {
      this.pos++;
      return { n: t.v };
    }
    if (t.t === "str") {
      this.pos++;
      if (t.s.length === 0 || t.s.length > 2) fail(`Text "${t.s}" is too long for a register. Define it in .DATA with DB`);
      return { n: t.s.length === 1 ? t.s.charCodeAt(0) & 255 : ((t.s.charCodeAt(0) & 255) << 8) | (t.s.charCodeAt(1) & 255) };
    }
    if (t.t === "p") {
      if (t.s === "(") {
        this.pos++;
        const v = this.expr();
        this.eatP(")");
        return v;
      }
      if (t.s === "[") return this.bracket();
      return fail(`Unexpected "${t.s}"`);
    }
    this.pos++;
    const w = t.s.toLowerCase();
    if (w === "$") return { n: this.ctx.lc(), sym: this.ctx.cur, label: true };
    if (w === "?") return { n: 0 };
    const s = SREG.indexOf(w);
    if (s >= 0) {
      if (this.isP(":")) {
        this.pos++;
        const v = this.sum();
        if (v.reg) fail("After a segment override, write a memory operand such as ES:[DI]");
        if (!v.mem) fail(`Write ${t.s.toUpperCase()}:[...] with square brackets`);
        return { ...v, seg: s as SegIndex, bareBracket: false };
      }
      return { n: 0, reg: { cls: "seg", r: s } };
    }
    const r16 = REG16.indexOf(w);
    const r8 = REG8.indexOf(w);
    if (this.depth > 0 && (r16 >= 0 || r8 >= 0)) {
      if (w === "bx" || w === "bp") return { n: 0, base: w };
      if (w === "si" || w === "di") return { n: 0, index: w };
      fail(`[${t.s.toUpperCase()}] is not a valid address. Only BX, BP, SI and DI can be used inside brackets`);
    }
    if (r16 >= 0) return { n: 0, reg: { cls: "r16", r: r16 } };
    if (r8 >= 0) return { n: 0, reg: { cls: "r8", r: r8 } };
    if (/^e(ax|bx|cx|dx|si|di|sp|bp)$/.test(w)) fail(`${t.s.toUpperCase()} is a 32-bit register (80386). The 8086 only has 16-bit registers: use ${w.slice(1).toUpperCase()}`);
    if (WORD_OPS.has(w)) fail(`"${t.s}" is in the wrong place`);
    if (w === "@data" || w === "dgroup") {
      const d = this.ctx.segments.findIndex((x) => x.kind === "data");
      if (d < 0) this.ctx.need("@DATA is used, but there is no .DATA section");
      return { n: this.ctx.segments[d]?.para ?? 0, addr: true, segment: true };
    }
    if (w === "@code") return { n: this.ctx.segments.find((x) => x.kind === "code")?.para ?? 0, addr: true, segment: true };
    const sg = this.ctx.segments.findIndex((x) => x.name.toLowerCase() === w);
    if (sg >= 0) return { n: this.ctx.segments[sg].para, addr: true, segment: true };
    const sym = this.ctx.lookup(t.s);
    if (!sym) {
      this.ctx.need(/^[a-f][0-9a-f]*h$/i.test(t.s) ? `"${t.s}" is read as a name. Hex numbers must start with a digit: write 0${t.s}` : `"${t.s}" is not defined`);
      return { n: 0, unknown: true, label: true };
    }
    if (sym.kind === "const") return { n: sym.value };
    if (sym.kind === "label") return { n: sym.value, label: true, sym: sym.seg, name: sym.name };
    return { n: sym.value, mem: true, size: sym.size, sym: sym.seg, name: sym.name };
  }
}

/* ------------------------------------------------------------------ */
/* Instruction forms and lengths                                       */
/* ------------------------------------------------------------------ */

const JCC = new Set("ja jae jb jbe jc je jg jge jl jle jna jnae jnb jnbe jnc jne jng jnge jnl jnle jno jnp jns jnz jo jp jpe jpo js jz jcxz loop loope loopz loopne loopnz".split(" "));
const NOARG = new Set("aaa aad aam aas cbw clc cld cli cmc cmpsb cmpsw cwd daa das hlt into iret lahf lodsb lodsw movsb movsw nop popf pushf sahf scasb scasw stc std sti stosb stosw xlat xlatb wait lock".split(" "));
const ALU = new Set("add adc sub sbb and or xor cmp test".split(" "));
const UNARY = new Set("inc dec neg not mul imul div idiv".split(" "));
const SHIFT = new Set("shl sal shr sar rol ror rcl rcr".split(" "));
const LATER: Record<string, string> = {
  pusha: "80186",
  popa: "80186",
  enter: "80186",
  leave: "80186",
  bound: "80186",
  insb: "80186",
  outsb: "80186",
  movzx: "80386",
  movsx: "80386",
  bt: "80386",
  bsf: "80386",
  bsr: "80386",
};
export const MNEMONICS = new Set([...JCC, ...NOARG, ...ALU, ...UNARY, ...SHIFT, "mov", "xchg", "push", "pop", "lea", "lds", "les", "in", "out", "int", "jmp", "call", "ret", "retf", "rep", "repe", "repz", "repne", "repnz"]);

const memLen = (m: MemOperand) => {
  const over = m.seg !== undefined && m.seg !== (m.base === "bp" ? 2 : 3) ? 1 : 0;
  if (!m.base && !m.index) return 2 + over;
  if (m.disp === 0 && !(m.base === "bp" && !m.index)) return over;
  return over + (m.disp >= -128 && m.disp <= 127 ? 1 : 2);
};
const rmLen = (o: Operand) => (o.k === "mem" ? 1 + memLen(o) : 1);
const fits8 = (v: number) => v >= -128 && v <= 255;
const fits16 = (v: number) => v >= -32768 && v <= 65535;
const describe = (o: Operand) =>
  o.k === "reg" ? (o.size === 1 ? REG8 : REG16)[o.r].toUpperCase() : o.k === "seg" ? SREG[o.r].toUpperCase() : o.k === "imm" ? "a constant" : o.k === "mem" ? "a memory operand" : "a label";

/** Validates operands the way TASM does. Returns [operand size, encoded length]. */
function check(op: string, a: Operand[]): [OpSize, number] {
  const want = (n: number) => {
    if (a.length !== n) fail(`${op.toUpperCase()} needs ${n === 0 ? "no operands" : `${n} operand${n > 1 ? "s" : ""}`}, but ${a.length} ${a.length === 1 ? "was" : "were"} given`);
  };
  const sizeOf = (o: Operand): 0 | 1 | 2 | 4 => (o.k === "reg" ? o.size : o.k === "seg" ? 2 : o.k === "mem" ? o.size : 0);
  const pair = (): OpSize => {
    const [d, s] = a;
    if (d.k === "mem" && s.k === "mem") fail(`${op.toUpperCase()} cannot use two memory operands. Copy one into a register first`);
    if (d.k === "imm" || d.k === "label") fail(`The destination of ${op.toUpperCase()} cannot be a constant`);
    const x = sizeOf(d);
    const y = sizeOf(s);
    if (x === 4 || y === 4) fail("A doubleword (DD) does not fit in a 16-bit operation. Use WORD PTR");
    if (x && y && x !== y) fail(`Operand types do not match: ${describe(d)} is ${x * 8}-bit but ${describe(s)} is ${y * 8}-bit`);
    const z = (x || y) as 0 | OpSize;
    if (!z) return fail("The size is unclear. Write BYTE PTR or WORD PTR before the memory operand");
    if (s.k === "label") fail(`A label is an address. Write OFFSET to use it as a number`);
    if (s.k === "imm" && !(z === 1 ? fits8(s.v) : fits16(s.v))) fail(`The constant ${s.v} does not fit in ${z * 8} bits`);
    return z;
  };
  const immLen = (z: OpSize) => z;

  if (NOARG.has(op)) {
    if ((op === "xlat" || op === "xlatb") && a.length <= 1) return [1, 1];
    want(0);
    return [op.endsWith("w") ? 2 : 1, op === "aam" || op === "aad" ? 2 : 1];
  }
  if (op === "mov") {
    want(2);
    const [d, s] = a;
    if (d.k === "seg") {
      if (d.r === 1) fail("CS cannot be loaded with MOV. Use a far jump or call");
      if (s.k === "imm") fail(`A constant cannot go straight into ${SREG[d.r].toUpperCase()}. Use MOV AX, value and then MOV ${SREG[d.r].toUpperCase()}, AX`);
      if (s.k === "seg") fail("Segment registers cannot be copied directly. Go through AX, or PUSH and POP");
    }
    if (s.k === "seg" && d.k === "imm") fail("The destination cannot be a constant");
    const z = pair();
    if (d.k === "seg" || s.k === "seg") return [2, 1 + rmLen(d.k === "seg" ? s : d)];
    const acc = (o: Operand) => o.k === "reg" && o.r === 0;
    const direct = (o: Operand) => o.k === "mem" && !o.base && !o.index;
    if ((acc(d) && direct(s)) || (acc(s) && direct(d))) return [z, 1 + memLen((d.k === "mem" ? d : s) as MemOperand)];
    if (s.k === "imm") return [z, d.k === "reg" ? 1 + z : 1 + rmLen(d) + z];
    return [z, 1 + rmLen(d.k === "mem" ? d : s)];
  }
  if (ALU.has(op)) {
    want(2);
    if (a[0].k === "seg" || a[1].k === "seg") fail(`${op.toUpperCase()} cannot use a segment register`);
    const z = pair();
    const [d, s] = a;
    if (s.k === "imm") {
      if (d.k === "reg" && d.r === 0) return [z, 1 + immLen(z)];
      const short = z === 2 && !["and", "or", "xor", "test"].includes(op) && s.v >= -128 && s.v <= 127;
      return [z, 1 + rmLen(d) + (short ? 1 : z)];
    }
    return [z, 1 + rmLen(d.k === "mem" ? d : s)];
  }
  if (op === "xchg") {
    want(2);
    if (a.some((o) => o.k === "imm" || o.k === "seg" || o.k === "label")) fail("XCHG works on registers and memory only");
    const z = pair();
    if (z === 2 && a[0].k === "reg" && a[1].k === "reg" && (a[0].r === 0 || a[1].r === 0)) return [z, 1];
    return [z, 1 + rmLen(a[0].k === "mem" ? a[0] : a[1])];
  }
  if (UNARY.has(op)) {
    want(1);
    const o = a[0];
    if (o.k !== "reg" && o.k !== "mem") return fail(`${op.toUpperCase()} needs a register or memory operand, not ${describe(o)}`);
    if (o.size === 0) fail("The size is unclear. Write BYTE PTR or WORD PTR before the memory operand");
    if (o.size === 4) fail("A doubleword does not fit. Use WORD PTR");
    const z = o.size as OpSize;
    return [z, (op === "inc" || op === "dec") && o.k === "reg" && z === 2 ? 1 : 1 + rmLen(o)];
  }
  if (SHIFT.has(op)) {
    want(2);
    const [d, c] = a;
    if (d.k !== "reg" && d.k !== "mem") return fail(`${op.toUpperCase()} needs a register or memory operand first`);
    if (d.size === 0) fail("The size is unclear. Write BYTE PTR or WORD PTR before the memory operand");
    if (d.size === 4) fail("A doubleword does not fit. Use WORD PTR");
    const isCl = c.k === "reg" && c.size === 1 && c.r === 1;
    if (!isCl && !(c.k === "imm" && c.v === 1)) fail(`On the 8086 the count of ${op.toUpperCase()} must be 1 or CL. Put the count in CL first`);
    return [d.size as OpSize, 1 + rmLen(d)];
  }
  if (op === "push" || op === "pop") {
    want(1);
    const o = a[0];
    if (o.k === "imm" || o.k === "label") fail("The 8086 cannot PUSH a constant. Load it into a register first");
    if ((o.k === "reg" || o.k === "mem") && o.size === 1) fail(`${op.toUpperCase()} works on 16-bit operands only`);
    if (o.k === "mem" && o.size === 0) fail("Write WORD PTR before the memory operand");
    if (op === "pop" && o.k === "seg" && o.r === 1) fail("POP CS is not allowed");
    return [2, o.k === "mem" ? 1 + rmLen(o) : 1];
  }
  if (op === "lea" || op === "lds" || op === "les") {
    want(2);
    const [d, s] = a;
    if (d.k !== "reg" || d.size !== 2) fail(`${op.toUpperCase()} needs a 16-bit register first`);
    if (s.k !== "mem") return fail(`${op.toUpperCase()} needs a memory operand second`);
    return [2, 1 + rmLen(s)];
  }
  if (op === "in" || op === "out") {
    want(2);
    const [acc, port] = op === "in" ? a : [a[1], a[0]];
    if (acc.k !== "reg" || acc.r !== 0) return fail(`${op.toUpperCase()} only works with AL or AX`);
    if (port.k === "reg" && port.size === 2 && port.r === 2) return [acc.size, 1];
    if (port.k === "imm" && port.v >= 0 && port.v <= 255) return [acc.size, 2];
    return fail("The port must be DX or a constant from 0 to 255");
  }
  if (op === "int") {
    want(1);
    const o = a[0];
    if (o.k !== "imm" || o.v < 0 || o.v > 255) return fail("INT needs a constant from 0 to 0FFh");
    return [1, o.v === 3 ? 1 : 2];
  }
  if (op === "ret" || op === "retf") {
    if (a.length > 1 || (a[0] && a[0].k !== "imm")) fail("RET takes no operand, or one constant");
    return [2, a.length ? 3 : 1];
  }
  if (JCC.has(op)) {
    want(1);
    if (a[0].k !== "label") return fail(`${op.toUpperCase()} needs a label`);
    return [2, 2];
  }
  if (op === "jmp" || op === "call") {
    want(1);
    const o = a[0];
    if (o.k === "label") return [2, op === "jmp" && o.short ? 2 : 3];
    if (o.k === "reg" && o.size === 2) return [2, 2];
    if (o.k === "mem") {
      if (o.size === 1) fail(`${op.toUpperCase()} through memory needs a word`);
      if (o.size === 4) fail("Far jumps and calls through memory are not supported by this simulator");
      return [2, 1 + rmLen(o)];
    }
    return fail(`${op.toUpperCase()} needs a label, a 16-bit register or a word in memory`);
  }
  return fail(`Unknown instruction ${op.toUpperCase()}`);
}

/* ------------------------------------------------------------------ */
/* Passes                                                              */
/* ------------------------------------------------------------------ */

const IGNORED = new Set([".8086", ".386", ".286", ".186", "title", "subttl", "page", "name", "assume", "public", "extrn", "locals", "nolocals", "jumps", "nojumps", "ideal", "masm", "dosseg", ".dosseg", ".radix", "%title", "option", "group"]);
const DATA_SIZE: Record<string, 1 | 2 | 4> = { db: 1, dw: 2, dd: 4 };

class Pass {
  segments: Segment[] = [];
  symbols = new Map<string, SymbolInfo>();
  aliases = new Map<string, Tok[]>();
  instrs: Instr[] = [];
  dataDefs: DataDef[] = [];
  procs: Program["procs"] = [];
  errors: AsmError[] = [];
  warnings: AsmError[] = [];
  cur = -1;
  lcs: number[] = [];
  line = 0;
  entry?: { name: string; line: number };
  stackSize = 0;
  sawModel = false;
  sawSegment = false;
  org100 = false;
  tiny = false;
  startup?: number;

  constructor(
    readonly src: string[],
    readonly prev: Pass | null,
    readonly final: boolean,
    readonly paras: number[],
  ) {}

  lc() {
    return this.lcs[this.cur] ?? 0;
  }
  lookup(name: string): SymbolInfo | undefined {
    const k = name.toLowerCase();
    return this.symbols.get(k) ?? this.prev?.symbols.get(k);
  }
  /** Missing symbols are fine until the last pass. */
  need(msg: string) {
    if (this.final) fail(msg);
  }
  useSegment(name: string, kind: Segment["kind"]) {
    let i = this.segments.findIndex((s) => s.name.toLowerCase() === name.toLowerCase());
    if (i < 0) {
      i = this.segments.length;
      this.segments.push({ name, kind, bytes: new Map(), size: 0, para: this.paras[i] ?? 0 });
      this.lcs.push(0);
    }
    this.cur = i;
  }
  ensure() {
    if (this.cur < 0) this.useSegment("CODE", "code");
  }
  define(name: string, s: Omit<SymbolInfo, "name" | "line">) {
    const k = name.toLowerCase();
    const old = this.symbols.get(k);
    if (old && old.kind !== "const") fail(`"${name}" is already defined on line ${old.line}`);
    if (MNEMONICS.has(k) || REG16.includes(k) || REG8.includes(k) || SREG.includes(k)) fail(`"${name}" is a reserved word and cannot be used as a name`);
    this.symbols.set(k, { ...s, name, line: this.line });
  }
  emit(b: number) {
    const s = this.segments[this.cur];
    if (this.final) s.bytes.set(this.lcs[this.cur], b & 255);
    this.lcs[this.cur]++;
    s.size = Math.max(s.size, this.lcs[this.cur]);
  }
  skip(n: number) {
    this.lcs[this.cur] += n;
    const s = this.segments[this.cur];
    s.size = Math.max(s.size, this.lcs[this.cur]);
  }

  /** Emits a DB/DW/DD list and returns the number of elements. */
  data(p: Parser, size: 1 | 2 | 4): number {
    let count = 0;
    for (;;) {
      const start = p.pos;
      const t = p.peek();
      if (!t) fail("A value is missing");
      const next = p.toks[p.pos + 1];
      if (t!.t === "str" && (size === 1 || t!.s.length > 2) && (!next || (next.t === "p" && (next.s === "," || next.s === ")")))) {
        if (size !== 1) fail("Text longer than 2 characters must be defined with DB");
        for (const c of t!.s) this.emit(c.charCodeAt(0));
        count += t!.s.length;
        p.pos++;
      } else {
        const v = p.expr();
        if (p.isW("dup")) {
          if (v.n < 0 || v.n > 65535) fail("The DUP count must be between 0 and 65535");
          p.pos++;
          p.eatP("(");
          const from = p.pos;
          let end = from;
          if (v.n === 0) {
            this.data(new Parser(p.toks.slice(from), this), size); // syntax only
            fail("The DUP count is 0");
          }
          for (let i = 0; i < v.n; i++) {
            p.pos = from;
            count += this.data(p, size);
            end = p.pos;
          }
          p.pos = end;
          p.eatP(")");
        } else {
          if (v.reg || v.base || v.index) fail("Registers cannot be used in a data definition");
          if (size === 1 && !fits8(v.n)) fail(`${v.n} does not fit in a byte. Use DW`);
          if (size === 2 && !fits16(v.n)) fail(`${v.n} does not fit in a word. Use DD`);
          const n = v.n < 0 ? v.n + (size === 4 ? 2 ** 32 : 0x10000) : v.n;
          for (let i = 0; i < size; i++) this.emit(Math.floor(n / 256 ** i) & 255);
          count++;
        }
      }
      if (p.pos === start) fail("Invalid data definition");
      if (!p.isP(",")) return count;
      p.pos++;
    }
  }

  operand(p: Parser, op: string): Operand {
    const v = p.expr();
    if (v.reg) return v.reg.cls === "seg" ? { k: "seg", r: v.reg.r as SegIndex } : { k: "reg", r: v.reg.r, size: v.reg.cls === "r8" ? 1 : 2 };
    if (v.mem) {
      if (v.bareBracket) fail(`TASM reads [${v.n}] as the constant ${v.n}, not as memory. Write DS:[${v.n}]`);
      let seg = v.seg;
      if (seg === undefined && v.sym !== undefined && this.segments[v.sym]?.kind === "code" && this.segments.some((s) => s.kind === "data")) seg = 1;
      let disp = v.n;
      if (v.base || v.index) disp = ((disp + 0x8000) & 0xffff) - 0x8000;
      return { k: "mem", base: v.base, index: v.index, disp, size: v.size ?? 0, seg, name: v.name };
    }
    if (v.label && !v.addr) return { k: "label", off: v.n, name: v.name, short: v.short, far: v.far };
    if ((op === "jmp" || op === "call" || JCC.has(op)) && !v.addr) fail(`${op.toUpperCase()} needs a label`);
    return { k: "imm", v: v.n, name: v.addr ? v.name : undefined, segment: v.segment };
  }

  instruction(toks: Tok[], op0: string) {
    this.ensure();
    let op = op0;
    const p = new Parser(toks, this);
    let rep: Instr["rep"];
    if (/^rep(e|z|ne|nz)?$/.test(op)) {
      rep = op === "rep" ? "rep" : op === "repe" || op === "repz" ? "repe" : "repne";
      const t = p.peek();
      p.pos++;
      op = t?.t === "id" ? t.s.toLowerCase() : "";
      if (!/^(movs|cmps|scas|lods|stos)[bw]$/.test(op)) fail("REP must be followed by a string instruction such as MOVSB");
      if (/^(cmps|scas)/.test(op) && rep === "rep") rep = "repe";
    }
    const args: Operand[] = [];
    while (!p.done()) {
      args.push(this.operand(p, op));
      if (p.done()) break;
      if (!p.isP(",")) {
        const t = p.peek()!;
        fail(`Unexpected "${t.t === "num" ? t.v : t.s}" after the operand. Is a comma missing?`);
      }
      p.pos++;
      if (p.done()) fail("An operand is missing after the comma");
    }
    const [size, len0] = this.checkSoft(op, args);
    let len = len0 + (rep ? 1 : 0);
    const off = this.lc();
    if (op === "jmp" && args[0]?.k === "label" && !args[0].short) {
      const d = args[0].off - (off + 2);
      if (args[0].off <= off && d >= -128) len = 2; // TASM shortens backward jumps
    }
    if (this.final && args[0]?.k === "label" && (JCC.has(op) || args[0].short)) {
      const d = args[0].off - (off + len);
      if (d < -128 || d > 127) fail(`Relative jump out of range by ${d < 0 ? -128 - d : d - 127} byte(s). Conditional jumps reach only -128..+127 bytes: invert the condition and use JMP`);
    }
    this.instrs.push({ op, rep, args, size, line: this.line, off, len, seg: this.cur });
    this.skip(len);
  }
  checkSoft(op: string, args: Operand[]): [OpSize, number] {
    if (this.final) return check(op, args);
    try {
      return check(op, args);
    } catch {
      return [2, 3]; // unresolved operands in an early pass
    }
  }

  statement(raw: Tok[]) {
    let toks = raw;
    if (!toks.length) return;
    // text EQU aliases
    if (this.aliases.size && !(toks[1]?.t === "id" && toks[1].s.toLowerCase() === "equ"))
      toks = toks.flatMap((t) => (t.t === "id" && this.aliases.get(t.s.toLowerCase())) || [t]);

    const word = (i: number) => {
      const t = toks[i];
      return t?.t === "id" ? t.s.toLowerCase() : "";
    };
    // label:
    if (toks[0].t === "id" && toks[1]?.t === "p" && toks[1].s === ":" && !SREG.includes(word(0))) {
      this.ensure();
      this.define(toks[0].s, { kind: "label", value: this.lc(), size: 0, seg: this.cur, count: 1 });
      toks = toks.slice(2);
      if (!toks.length) return;
    }
    const first = toks[0];
    if (first.t !== "id") fail("Expected an instruction, a directive or a name at the start of the line");
    const name = (first as { s: string }).s;
    const w = word(0);
    const second = word(1);

    // name DB / EQU / PROC ...
    if (DATA_SIZE[second] && !MNEMONICS.has(w)) {
      this.ensure();
      const size = DATA_SIZE[second];
      const at = this.lc();
      const p = new Parser(toks.slice(2), this);
      this.define(name, { kind: "var", value: at, size, seg: this.cur, count: 1 });
      const count = this.data(p, size);
      if (!p.done()) fail("Unexpected text after the data. Is a comma missing?");
      this.symbols.get(w)!.count = count;
      this.dataDefs.push({ name, line: this.line, seg: this.cur, off: at, len: this.lc() - at, size });
      return;
    }
    if (second === "equ" || (toks[1]?.t === "p" && toks[1].s === "=")) {
      const rest = toks.slice(2);
      if (!rest.length) fail("A value is missing");
      const p = new Parser(rest, this);
      this.ensureSoft();
      let v: Val | undefined;
      try {
        v = p.expr();
      } catch (e) {
        if (!(e instanceof Problem)) throw e;
      }
      if (v && p.done() && !v.reg && !v.mem && !v.base && !v.index) {
        const old = this.symbols.get(w);
        if (old && second === "equ") fail(`"${name}" is already defined on line ${old.line}`);
        this.symbols.set(w, { name, kind: "const", value: v.n, size: 0, seg: -1, count: 1, line: this.line });
      } else this.aliases.set(w, rest);
      return;
    }
    if (second === "proc") {
      this.ensure();
      this.define(name, { kind: "label", value: this.lc(), size: 0, seg: this.cur, count: 1 });
      this.procs.push({ name, line: this.line, end: this.src.length });
      return;
    }
    if (second === "endp") {
      const open = this.procs.find((x) => x.name.toLowerCase() === w);
      if (!open) fail(`ENDP names "${name}", but there is no PROC with that name`);
      open!.end = this.line;
      return;
    }
    if (second === "label") {
      this.ensure();
      const z = { byte: 1, word: 2, dword: 4 }[word(2)] as 1 | 2 | 4 | undefined;
      this.define(name, z ? { kind: "var", value: this.lc(), size: z, seg: this.cur, count: 1 } : { kind: "label", value: this.lc(), size: 0, seg: this.cur, count: 1 });
      return;
    }
    if (second === "segment") {
      this.sawSegment = true;
      const rest = toks.slice(2).map((t) => (t.t === "id" || t.t === "str" ? t.s.toLowerCase() : ""));
      const kind = rest.includes("stack") || /st(ac)?k/i.test(name) ? "stack" : rest.includes("code") || /cod|cseg|text/i.test(name) ? "code" : "data";
      this.useSegment(name, kind);
      return;
    }
    if (second === "ends") {
      this.cur = -1;
      return;
    }
    if (second === "macro" || w === "include" || second === "struc" || w === "macro") fail(`${(second === "macro" || second === "struc" ? second : w).toUpperCase()} is not supported by this simulator. It works in real TASM`);

    // directives
    if (DATA_SIZE[w]) {
      this.ensure();
      const p = new Parser(toks.slice(1), this);
      const at = this.lc();
      this.data(p, DATA_SIZE[w]);
      this.dataDefs.push({ line: this.line, seg: this.cur, off: at, len: this.lc() - at, size: DATA_SIZE[w] });
      if (!p.done()) fail("Unexpected text after the data. Is a comma missing?");
      return;
    }
    if (w === ".model") {
      this.sawModel = true;
      this.tiny = word(1) === "tiny";
      return;
    }
    if (w === ".stack") {
      this.sawModel = true;
      const p = new Parser(toks.slice(1), this);
      this.stackSize = p.done() ? 1024 : p.expr().n;
      return;
    }
    if (w === ".data" || w === ".data?" || w === ".const") return this.useSegment("_DATA", "data");
    if (w === ".code") return this.useSegment("_TEXT", "code");
    if (w === ".startup") {
      this.ensure();
      this.startup = this.lc();
      this.instruction(tokenize("AX, @DATA"), "mov");
      this.instruction(tokenize("DS, AX"), "mov");
      return;
    }
    if (w === ".exit") {
      this.instruction(tokenize("AX, 4C00h"), "mov");
      this.instruction(tokenize("21h"), "int");
      return;
    }
    if (w === "org") {
      this.ensure();
      const n = new Parser(toks.slice(1), this).expr().n;
      if (n === 0x100 && this.segments[this.cur].kind === "code") this.org100 = true;
      this.lcs[this.cur] = n;
      return;
    }
    if (w === "even") {
      if (this.lc() % 2) this.skip(1);
      return;
    }
    if (w === "end") {
      if (toks[1]?.t === "id") this.entry = { name: toks[1].s, line: this.line };
      return "end" as const;
    }
    if (IGNORED.has(w)) return;
    if (LATER[w]) fail(`${name.toUpperCase()} does not exist on the 8086 (it was added in the ${LATER[w]})`);
    if (MNEMONICS.has(w)) return this.instruction(toks.slice(1), w);
    if (toks.length === 1) fail(`Unknown instruction "${name}". If this is a label, add a colon: ${name}:`);
    fail(`Unknown instruction "${name}"`);
  }
  ensureSoft() {
    if (this.cur < 0 && !this.segments.length) this.cur = -1;
  }

  run() {
    for (let i = 0; i < this.src.length; i++) {
      this.line = i + 1;
      try {
        if (this.statement(tokenize(this.src[i])) === "end") break;
      } catch (e) {
        if (!(e instanceof Problem)) throw e;
        if (this.final) this.errors.push({ line: this.line, message: e.message });
      }
    }
    return this;
  }
}

export function assemble(source: string): Program {
  const src = source.replace(/\r/g, "").replace(/\t/g, "    ").split("\n");
  let paras: number[] = [];
  let prev: Pass | null = null;
  const layout = (p: Pass) => {
    const single = p.tiny || p.org100 || (!p.sawModel && !p.sawSegment);
    if (single) return p.segments.map(() => PSP);
    const out: number[] = [];
    let at = PSP + 0x10;
    for (const kind of ["code", "data", "stack"] as const)
      p.segments.forEach((s, i) => {
        if (s.kind !== kind) return;
        out[i] = at;
        at += Math.max(1, Math.ceil(s.size / 16));
      });
    return out;
  };
  for (let i = 0; i < 6; i++) {
    const pass: Pass = new Pass(src, prev, false, paras).run();
    const next = layout(pass);
    const sig = (p: Pass) => JSON.stringify([[...p.symbols].map(([k, v]) => [k, v.value]), p.lcs]);
    const stable = prev && sig(prev) === sig(pass) && String(next) === String(paras);
    paras = next;
    prev = pass;
    if (stable) break;
  }
  const p = new Pass(src, prev, true, paras).run();
  const format: Program["format"] = p.tiny || p.org100 ? "com" : p.sawModel || p.sawSegment ? "exe" : "snippet";

  // In a tiny / snippet program every section shares one segment, so data that
  // was written in .DATA must sit after the code.
  let entry = { seg: Math.max(0, p.segments.findIndex((s) => s.kind === "code")), off: 0 };
  if (p.entry) {
    const s = p.symbols.get(p.entry.name.toLowerCase());
    if (s?.kind === "label") entry = { seg: s.seg, off: s.value };
    else if (!p.errors.length) p.errors.push({ line: p.entry.line, message: `END names "${p.entry.name}", but that label does not exist` });
  } else if (p.startup !== undefined) entry.off = p.startup;
  else {
    const f = p.instrs.find((x) => x.seg === entry.seg);
    if (f) entry.off = f.off;
    if (format === "exe" && f) p.warnings.push({ line: src.length, message: "END has no start label. Execution starts at the first instruction" });
  }
  if (!p.instrs.length && !p.errors.length) p.errors.push({ line: 1, message: "The program has no instructions" });
  if (p.tiny && p.segments.length > 1) p.errors.push({ line: 1, message: "In a .MODEL TINY program, put the variables in .CODE after the last instruction for this simulator" });
  return { segments: p.segments, instrs: p.instrs, symbols: p.symbols, data: p.dataDefs, procs: p.procs, entry, format, stackSize: p.stackSize, errors: p.errors, warnings: p.warnings };
}
