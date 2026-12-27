// Runs programs produced by assembler.ts: 8086 registers, flags and 1 MB of
// memory, plus the DOS (INT 21h) and BIOS (INT 10h/16h/1Ah) calls used in the
// lab. Text and mode 13h pixels live in emulated video memory, so programs that
// write to 0B800h or 0A000h directly work too.
import { PSP, SREG, REG8, REG16, type Instr, type MemOperand, type Operand, type OpSize, type Program } from "./assembler";

export interface Flags {
  cf: 0 | 1;
  pf: 0 | 1;
  af: 0 | 1;
  zf: 0 | 1;
  sf: 0 | 1;
  tf: 0 | 1;
  if: 0 | 1;
  df: 0 | 1;
  of: 0 | 1;
}
export type RunState = "ready" | "input" | "break" | "done" | "error";
export const AX = 0, CX = 1, DX = 2, BX = 3, SP = 4, BP = 5, SI = 6, DI = 7;
export const ES = 0, CS = 1, SS = 2, DS = 3;
const TEXT = 0xb8000;
const GFX = 0xa0000;
export const COLS = 80;
export const ROWS = 25;

interface Snapshot {
  regs: Uint16Array<ArrayBuffer>;
  segs: Uint16Array<ArrayBuffer>;
  ip: number;
  flags: Flags;
  writes: number[]; // address, old value, address, old value...
  outLen: number;
  inPos: number;
  row: number;
  col: number;
  mode: number;
  state: RunState;
  exitCode: number | null;
  glyphs: Glyph[];
}
export interface Glyph {
  row: number;
  col: number;
  ch: number;
  color: number;
}

const FLAG_BITS: [keyof Flags, number][] = [["cf", 0], ["pf", 2], ["af", 4], ["zf", 6], ["sf", 7], ["tf", 8], ["if", 9], ["df", 10], ["of", 11]];
const parity = (v: number): 0 | 1 => {
  let x = v & 255;
  x ^= x >> 4;
  x ^= x >> 2;
  x ^= x >> 1;
  return x & 1 ? 0 : 1;
};
const bit = (b: unknown): 0 | 1 => (b ? 1 : 0);
export const hex = (v: number, n = 4) => v.toString(16).toUpperCase().padStart(n, "0");

class Stop extends Error {}

export class Machine {
  regs = new Uint16Array(8);
  segs = new Uint16Array(4);
  ip = 0;
  flags: Flags = { cf: 0, pf: 0, af: 0, zf: 0, sf: 0, tf: 0, if: 1, df: 0, of: 0 };
  mem = new Uint8Array(0x100000);
  state: RunState = "ready";
  error: string | null = null;
  errorLine: number | null = null;
  exitCode: number | null = null;
  /** Everything printed, in order. */
  output = "";
  input: number[] = [];
  inPos = 0;
  row = 0;
  col = 0;
  mode = 3;
  /** Characters drawn by BIOS/DOS text calls while in graphics mode. */
  glyphs: Glyph[] = [];
  steps = 0;
  /** Microseconds requested by INT 15h/86h; the UI may pause and clear it. */
  delay = 0;
  /** Physical addresses written by the last step. */
  lastWrites: number[] = [];
  history: Snapshot[] = [];
  private writes: number[] = [];
  private byAddr = new Map<number, Instr>();

  constructor(
    readonly program: Program,
    readonly opts: { record?: boolean; maxHistory?: number; now?: () => Date; noEcho?: boolean } = {},
  ) {
    for (const i of program.instrs) this.byAddr.set(program.segments[i.seg].para * 0x10000 + i.off, i);
    this.reset();
  }

  reset() {
    const p = this.program;
    this.mem.fill(0);
    this.regs.fill(0);
    this.flags = { cf: 0, pf: 0, af: 0, zf: 0, sf: 0, tf: 0, if: 1, df: 0, of: 0 };
    this.state = "ready";
    this.error = null;
    this.errorLine = null;
    this.exitCode = null;
    this.output = "";
    this.inPos = 0;
    this.row = this.col = 0;
    this.mode = 3;
    this.glyphs = [];
    this.steps = 0;
    this.delay = 0;
    this.history = [];
    this.lastWrites = [];
    for (let i = 0; i < COLS * ROWS; i++) {
      this.mem[TEXT + 2 * i] = 32;
      this.mem[TEXT + 2 * i + 1] = 7;
    }
    // The PSP starts with INT 20h, as in DOS.
    this.mem[PSP * 16] = 0xcd;
    this.mem[PSP * 16 + 1] = 0x20;
    for (const s of p.segments) for (const [o, b] of s.bytes) this.mem[(s.para * 16 + o) & 0xfffff] = b;
    this.segs.fill(PSP);
    this.segs[CS] = p.segments[p.entry.seg]?.para ?? PSP;
    this.ip = p.entry.off;
    if (p.format === "exe") {
      const st = p.segments.find((s) => s.kind === "stack");
      const top = Math.max(...p.segments.map((s) => s.para + Math.ceil(s.size / 16)), PSP + 0x10);
      this.segs[SS] = st ? st.para : top;
      this.regs[SP] = (st ? st.size : p.stackSize || 1024) & 0xffff;
    } else {
      this.regs[SP] = 0xfffe; // a zero word on top: RET goes to PSP:0 = INT 20h
    }
    if (p.errors.length) {
      this.state = "error";
      this.error = p.errors[0].message;
      this.errorLine = p.errors[0].line;
    }
  }

  /** Adds typed characters. "\n" becomes Enter (0Dh). */
  type(text: string) {
    for (const c of text) this.input.push(c === "\n" ? 13 : c.charCodeAt(0) & 255);
    if (this.state === "input") this.state = "ready";
  }

  /** Arrow and function keys have no ASCII code: AL = 0 and AH = scan code. */
  typeScan(scan: number) {
    this.input.push(0x100 | scan);
    if (this.state === "input") this.state = "ready";
  }

  get current(): Instr | undefined {
    return this.byAddr.get(this.segs[CS] * 0x10000 + this.ip);
  }
  get stackTop(): number {
    const p = this.program;
    if (p.format !== "exe") return 0xfffe;
    const st = p.segments.find((s) => s.kind === "stack");
    return st ? st.size : p.stackSize || 1024;
  }

  /* ---------------- registers and memory ---------------- */

  r8(r: number) {
    return r < 4 ? this.regs[r] & 255 : this.regs[r - 4] >> 8;
  }
  w8(r: number, v: number) {
    if (r < 4) this.regs[r] = (this.regs[r] & 0xff00) | (v & 255);
    else this.regs[r - 4] = (this.regs[r - 4] & 255) | ((v & 255) << 8);
  }
  phys(seg: number, off: number) {
    return (seg * 16 + (off & 0xffff)) & 0xfffff;
  }
  rb(seg: number, off: number) {
    return this.mem[this.phys(seg, off)];
  }
  rw(seg: number, off: number) {
    return this.rb(seg, off) | (this.rb(seg, off + 1) << 8);
  }
  wb(seg: number, off: number, v: number) {
    const a = this.phys(seg, off);
    this.writes.push(a, this.mem[a]);
    this.mem[a] = v;
  }
  ww(seg: number, off: number, v: number) {
    this.wb(seg, off, v & 255);
    this.wb(seg, off + 1, (v >> 8) & 255);
  }
  ea(m: MemOperand) {
    return ((m.base === "bx" ? this.regs[BX] : m.base === "bp" ? this.regs[BP] : 0) + (m.index === "si" ? this.regs[SI] : m.index === "di" ? this.regs[DI] : 0) + m.disp) & 0xffff;
  }
  segOf(m: MemOperand) {
    return this.segs[m.seg ?? (m.base === "bp" ? SS : DS)];
  }
  get(o: Operand, z: OpSize): number {
    switch (o.k) {
      case "reg":
        return o.size === 1 ? this.r8(o.r) : this.regs[o.r];
      case "seg":
        return this.segs[o.r];
      case "imm":
        return o.v & (z === 1 ? 0xff : 0xffff);
      case "label":
        return o.off;
      case "mem":
        return z === 1 ? this.rb(this.segOf(o), this.ea(o)) : this.rw(this.segOf(o), this.ea(o));
    }
  }
  set(o: Operand, z: OpSize, v: number) {
    if (o.k === "reg") {
      if (o.size === 1) this.w8(o.r, v);
      else this.regs[o.r] = v;
    } else if (o.k === "seg") this.segs[o.r] = v;
    else if (o.k === "mem") {
      if (z === 1) this.wb(this.segOf(o), this.ea(o), v & 255);
      else this.ww(this.segOf(o), this.ea(o), v);
    }
  }
  push(v: number) {
    this.regs[SP] -= 2;
    this.ww(this.segs[SS], this.regs[SP], v);
  }
  pop() {
    const v = this.rw(this.segs[SS], this.regs[SP]);
    this.regs[SP] += 2;
    return v;
  }
  flagWord() {
    return FLAG_BITS.reduce((w, [f, b]) => w | (this.flags[f] << b), 0xf002);
  }
  setFlagWord(w: number, low = false) {
    for (const [f, b] of FLAG_BITS) if (!low || b < 8) this.flags[f] = bit((w >> b) & 1);
  }

  /* ---------------- arithmetic with flags ---------------- */

  private szp(v: number, z: OpSize) {
    const m = z === 1 ? 0xff : 0xffff;
    this.flags.zf = bit((v & m) === 0);
    this.flags.sf = bit(v & (z === 1 ? 0x80 : 0x8000));
    this.flags.pf = parity(v);
  }
  add(a: number, b: number, c: number, z: OpSize) {
    const m = z === 1 ? 0xff : 0xffff;
    const top = z === 1 ? 0x80 : 0x8000;
    const r = a + b + c;
    this.flags.cf = bit(r > m);
    this.flags.af = bit((a ^ b ^ r) & 16);
    this.flags.of = bit((a ^ r) & (b ^ r) & top);
    this.szp(r, z);
    return r & m;
  }
  sub(a: number, b: number, c: number, z: OpSize) {
    const m = z === 1 ? 0xff : 0xffff;
    const top = z === 1 ? 0x80 : 0x8000;
    const r = a - b - c;
    this.flags.cf = bit(r < 0);
    this.flags.af = bit((a ^ b ^ r) & 16);
    this.flags.of = bit((a ^ b) & (a ^ r) & top);
    this.szp(r, z);
    return r & m;
  }
  private logic(r: number, z: OpSize) {
    this.flags.cf = this.flags.of = this.flags.af = 0;
    this.szp(r, z);
    return r;
  }
  shift(op: string, v0: number, count: number, z: OpSize) {
    const bits = z * 8;
    const m = z === 1 ? 0xff : 0xffff;
    const top = 1 << (bits - 1);
    let v = v0;
    if (!count) return v;
    const f = this.flags;
    for (let i = 0; i < count; i++) {
      const hi = bit(v & top);
      const lo = bit(v & 1);
      const c = f.cf;
      switch (op) {
        case "shl":
        case "sal":
          v = (v << 1) & m;
          f.cf = hi;
          break;
        case "shr":
          v >>= 1;
          f.cf = lo;
          break;
        case "sar":
          v = (v >> 1) | (hi ? top : 0);
          f.cf = lo;
          break;
        case "rol":
          v = ((v << 1) & m) | hi;
          f.cf = hi;
          break;
        case "ror":
          v = (v >> 1) | (lo ? top : 0);
          f.cf = lo;
          break;
        case "rcl":
          v = ((v << 1) & m) | c;
          f.cf = hi;
          break;
        case "rcr":
          v = (v >> 1) | (c ? top : 0);
          f.cf = lo;
          break;
      }
      // OF compares the sign before and after the last one-bit step.
      f.of = bit(hi !== bit(v & top));
    }
    if (op[0] === "s") {
      this.szp(v, z);
      if (op === "shl" || op === "sal") f.af = bit(v & 16);
      else f.af = 0;
    }
    return v;
  }

  /* ---------------- run control ---------------- */

  private fault(message: string): never {
    throw new Stop(message);
  }

  private snapshot(): Snapshot {
    return {
      regs: this.regs.slice(),
      segs: this.segs.slice(),
      ip: this.ip,
      flags: { ...this.flags },
      writes: [],
      outLen: this.output.length,
      inPos: this.inPos,
      row: this.row,
      col: this.col,
      mode: this.mode,
      state: this.state,
      exitCode: this.exitCode,
      glyphs: this.glyphs,
    };
  }

  /** Executes one instruction. Returns the new state. */
  step(): RunState {
    if (this.state === "done" || this.state === "error") return this.state;
    this.state = "ready";
    const ins = this.current;
    const snap = this.opts.record ? this.snapshot() : null;
    this.writes = [];
    if (!ins) {
      if (this.segs[CS] === PSP && this.ip === 0 && this.program.format !== "exe") {
        this.state = "done"; // RET to PSP:0 executes INT 20h
        return this.state;
      }
      return this.offEnd();
    }
    this.ip = (this.ip + ins.len) & 0xffff;
    try {
      this.exec(ins);
      this.steps++;
    } catch (e) {
      if (!(e instanceof Stop)) throw e;
      this.state = "error";
      this.error = e.message;
      this.errorLine = ins.line;
      this.ip = ins.off;
    }
    if ((this.state as RunState) === "input") this.ip = ins.off; // retry the INT when a key arrives
    else if (snap) {
      snap.writes = this.writes;
      this.history.push(snap);
      const max = this.opts.maxHistory ?? 2000;
      if (this.history.length > 2 * max) this.history.splice(0, max); // trimmed in blocks: shift() on every step is slow
    }
    this.lastWrites = this.writes.filter((_, i) => i % 2 === 0);
    return this.state;
  }

  private offEnd(): RunState {
    const p = this.program;
    const last = p.instrs[p.instrs.length - 1];
    const ran = p.instrs.find((i) => p.segments[i.seg].para === this.segs[CS] && i.off + i.len === this.ip);
    if (p.format === "snippet" && ran && ran === last) {
      this.state = "done";
      return this.state;
    }
    this.state = "error";
    this.errorLine = ran?.line ?? null;
    this.error = ran
      ? "Execution ran past this line into bytes that are not instructions. End the program with MOV AH, 4Ch / INT 21h, and end each procedure with RET"
      : `CS:IP = ${hex(this.segs[CS])}:${hex(this.ip)} is not an instruction of this program. The stack was probably unbalanced when RET ran`;
    return this.state;
  }

  back(): boolean {
    const s = this.history.pop();
    if (!s) return false;
    for (let i = s.writes.length - 2; i >= 0; i -= 2) this.mem[s.writes[i]] = s.writes[i + 1];
    this.regs = s.regs;
    this.segs = s.segs;
    this.ip = s.ip;
    this.flags = s.flags;
    this.output = this.output.slice(0, s.outLen);
    this.inPos = s.inPos;
    this.row = s.row;
    this.col = s.col;
    this.mode = s.mode;
    this.state = s.state;
    this.exitCode = s.exitCode;
    this.glyphs = s.glyphs;
    this.error = null;
    this.errorLine = null;
    this.steps--;
    this.lastWrites = [];
    return true;
  }

  /** Runs until the program stops, waits for a key, or `max` steps pass. */
  run(max = 2_000_000): RunState {
    for (let i = 0; i < max; i++) {
      const s = this.step();
      if (s !== "ready") return s;
      if (this.delay) return s;
    }
    return this.state;
  }

  /* ---------------- instructions ---------------- */

  private cond(op: string): boolean {
    const f = this.flags;
    switch (op) {
      case "ja": case "jnbe": return !f.cf && !f.zf;
      case "jae": case "jnb": case "jnc": return !f.cf;
      case "jb": case "jnae": case "jc": return !!f.cf;
      case "jbe": case "jna": return !!(f.cf || f.zf);
      case "je": case "jz": return !!f.zf;
      case "jne": case "jnz": return !f.zf;
      case "jg": case "jnle": return !f.zf && f.sf === f.of;
      case "jge": case "jnl": return f.sf === f.of;
      case "jl": case "jnge": return f.sf !== f.of;
      case "jle": case "jng": return !!f.zf || f.sf !== f.of;
      case "jo": return !!f.of;
      case "jno": return !f.of;
      case "js": return !!f.sf;
      case "jns": return !f.sf;
      case "jp": case "jpe": return !!f.pf;
      case "jnp": case "jpo": return !f.pf;
      case "jcxz": return this.regs[CX] === 0;
      case "loop": this.regs[CX]--; return this.regs[CX] !== 0;
      case "loope": case "loopz": this.regs[CX]--; return this.regs[CX] !== 0 && !!f.zf;
      case "loopne": case "loopnz": this.regs[CX]--; return this.regs[CX] !== 0 && !f.zf;
    }
    return false;
  }

  private exec(i: Instr) {
    const { op, args: a, size: z } = i;
    const f = this.flags;
    const R = this.regs;
    const S = this.segs;
    switch (op) {
      case "mov":
        return this.set(a[0], z, this.get(a[1], z));
      case "xchg": {
        const x = this.get(a[0], z);
        const y = this.get(a[1], z);
        this.set(a[0], z, y);
        return this.set(a[1], z, x);
      }
      case "lea":
        return this.set(a[0], 2, this.ea(a[1] as MemOperand));
      case "lds":
      case "les": {
        const m = a[1] as MemOperand;
        const [s, o] = [this.segOf(m), this.ea(m)];
        const [off, sg] = [this.rw(s, o), this.rw(s, o + 2)];
        this.set(a[0], 2, off);
        S[op === "lds" ? DS : ES] = sg;
        return;
      }
      case "push":
        // The 8086 decrements SP first, so PUSH SP stores the new value.
        if (a[0].k === "reg" && a[0].r === SP) return this.push(R[SP] - 2);
        return this.push(this.get(a[0], 2));
      case "pop":
        return this.set(a[0], 2, this.pop());
      case "pushf":
        return this.push(this.flagWord());
      case "popf":
        return this.setFlagWord(this.pop());
      case "lahf":
        return this.w8(4, this.flagWord() & 255);
      case "sahf":
        return this.setFlagWord(this.r8(4), true);
      case "xlat":
      case "xlatb":
        return this.w8(0, this.rb(S[DS], R[BX] + this.r8(0)));
      case "add":
        return this.set(a[0], z, this.add(this.get(a[0], z), this.get(a[1], z), 0, z));
      case "adc":
        return this.set(a[0], z, this.add(this.get(a[0], z), this.get(a[1], z), f.cf, z));
      case "sub":
        return this.set(a[0], z, this.sub(this.get(a[0], z), this.get(a[1], z), 0, z));
      case "sbb":
        return this.set(a[0], z, this.sub(this.get(a[0], z), this.get(a[1], z), f.cf, z));
      case "cmp":
        this.sub(this.get(a[0], z), this.get(a[1], z), 0, z);
        return;
      case "and":
        return this.set(a[0], z, this.logic(this.get(a[0], z) & this.get(a[1], z), z));
      case "or":
        return this.set(a[0], z, this.logic(this.get(a[0], z) | this.get(a[1], z), z));
      case "xor":
        return this.set(a[0], z, this.logic(this.get(a[0], z) ^ this.get(a[1], z), z));
      case "test":
        this.logic(this.get(a[0], z) & this.get(a[1], z), z);
        return;
      case "not":
        return this.set(a[0], z, ~this.get(a[0], z) & (z === 1 ? 0xff : 0xffff));
      case "neg":
        return this.set(a[0], z, this.sub(0, this.get(a[0], z), 0, z));
      case "inc":
      case "dec": {
        const c = f.cf;
        const v = this.get(a[0], z);
        const r = op === "inc" ? this.add(v, 1, 0, z) : this.sub(v, 1, 0, z);
        f.cf = c;
        return this.set(a[0], z, r);
      }
      case "mul": {
        const v = this.get(a[0], z);
        const r = (z === 1 ? this.r8(0) : R[AX]) * v;
        if (z === 1) R[AX] = r;
        else {
          R[AX] = r & 0xffff;
          R[DX] = Math.floor(r / 65536);
        }
        f.cf = f.of = bit(z === 1 ? r > 255 : r > 65535);
        return;
      }
      case "imul": {
        const sg = (v: number) => (z === 1 ? (v << 24) >> 24 : (v << 16) >> 16);
        const r = sg(z === 1 ? this.r8(0) : R[AX]) * sg(this.get(a[0], z));
        if (z === 1) R[AX] = r & 0xffff;
        else {
          R[AX] = r & 0xffff;
          R[DX] = (r >> 16) & 0xffff;
        }
        f.cf = f.of = bit(r !== sg(r & (z === 1 ? 0xff : 0xffff)));
        return;
      }
      case "div":
      case "idiv": {
        const v = this.get(a[0], z);
        const signed = op === "idiv";
        const bits = z * 8;
        const ext = (x: number, b: number) => (signed && x >= 2 ** (b - 1) ? x - 2 ** b : x);
        const n = ext(z === 1 ? R[AX] : R[DX] * 65536 + R[AX], bits * 2);
        const d = ext(v, bits);
        if (d === 0) this.fault("Divide error: division by zero (INT 0)");
        const q = Math.trunc(n / d);
        const lim = signed ? 2 ** (bits - 1) - 1 : 2 ** bits - 1;
        const min = signed ? -lim : 0;
        if (q > lim || q < min)
          this.fault(`Divide error: the quotient ${q} does not fit in ${z === 1 ? "AL" : "AX"} (INT 0). ${z === 1 ? "Clear AH or use CBW before a byte division, or divide by a word" : "Set DX to 0 or use CWD before a word division"}`);
        const r = n - q * d;
        if (z === 1) R[AX] = ((r & 255) << 8) | (q & 255);
        else {
          R[AX] = q & 0xffff;
          R[DX] = r & 0xffff;
        }
        return;
      }
      case "shl": case "sal": case "shr": case "sar": case "rol": case "ror": case "rcl": case "rcr":
        return this.set(a[0], z, this.shift(op, this.get(a[0], z), this.get(a[1], 1), z));
      case "cbw":
        R[AX] = ((this.r8(0) << 24) >> 24) & 0xffff;
        return;
      case "cwd":
        R[DX] = R[AX] & 0x8000 ? 0xffff : 0;
        return;
      case "clc": f.cf = 0; return;
      case "stc": f.cf = 1; return;
      case "cmc": f.cf = f.cf ? 0 : 1; return;
      case "cld": f.df = 0; return;
      case "std": f.df = 1; return;
      case "cli": f.if = 0; return;
      case "sti": f.if = 1; return;
      case "nop": case "wait": case "lock": return;
      case "hlt":
        this.state = "done";
        return;
      case "aaa":
      case "aas": {
        const s = op === "aaa" ? 1 : -1;
        const al = this.r8(0);
        if ((al & 15) > 9 || f.af) {
          this.w8(4, this.r8(4) + s);
          this.w8(0, (al + 6 * s) & 15);
          f.af = f.cf = 1;
        } else {
          this.w8(0, al & 15);
          f.af = f.cf = 0;
        }
        return;
      }
      case "daa":
      case "das": {
        const s = op === "daa" ? 1 : -1;
        const al = this.r8(0);
        const c = f.cf;
        const high = al > (f.af ? 0x9f : 0x99) || c;
        let r = al;
        if ((al & 15) > 9 || f.af) {
          r += 6 * s;
          f.af = 1;
        } else f.af = 0;
        if (high) {
          r += 0x60 * s;
          f.cf = 1;
        } else f.cf = 0;
        this.w8(0, r & 255);
        this.szp(r & 255, 1);
        return;
      }
      case "aam": {
        const al = this.r8(0);
        R[AX] = (Math.floor(al / 10) << 8) | al % 10;
        this.szp(this.r8(0), 1);
        return;
      }
      case "aad": {
        const v = (this.r8(4) * 10 + this.r8(0)) & 255;
        R[AX] = v;
        this.szp(v, 1);
        return;
      }
      case "jmp":
        this.ip = this.get(a[0], 2);
        return;
      case "call": {
        const t = this.get(a[0], 2);
        this.push(this.ip);
        this.ip = t;
        return;
      }
      case "ret":
        this.ip = this.pop();
        // A snippet starts at offset 0, so RET with nothing pushed ends it here.
        if (this.program.format === "snippet" && this.ip === 0 && R[SP] === 0) {
          this.state = "done";
          return;
        }
        if (a[0]?.k === "imm") R[SP] += a[0].v;
        if (this.program.format === "exe" && !this.current)
          this.fault(`RET popped ${hex(this.ip)}h, which is not a return address. Check that every PUSH has a matching POP, and that RET is only reached through CALL`);
        return;
      case "retf":
        this.ip = this.pop();
        S[CS] = this.pop();
        return;
      case "iret":
        this.ip = this.pop();
        S[CS] = this.pop();
        return this.setFlagWord(this.pop());
      case "in":
        return this.set(a[0], z, z === 1 ? 0xff : 0xffff);
      case "out":
        return;
      case "into":
        if (f.of) this.fault("INTO: overflow (OF = 1) raised INT 4");
        return;
      case "int":
        return this.interrupt((a[0] as { v: number }).v);
    }
    if (/^(movs|cmps|scas|lods|stos)[bw]$/.test(op)) return this.string(i);
    if (this.cond(op)) this.ip = (a[0] as { off: number }).off;
  }

  private string(i: Instr) {
    const R = this.regs;
    const z = i.size;
    const kind = i.op.slice(0, 4);
    const d = this.flags.df ? -z : z;
    const one = () => {
      const rd = (s: number, o: number) => (z === 1 ? this.rb(s, o) : this.rw(s, o));
      const wr = (s: number, o: number, v: number) => (z === 1 ? this.wb(s, o, v) : this.ww(s, o, v));
      const acc = z === 1 ? this.r8(0) : R[AX];
      if (kind === "movs") wr(this.segs[ES], R[DI], rd(this.segs[DS], R[SI]));
      else if (kind === "stos") wr(this.segs[ES], R[DI], acc);
      else if (kind === "lods") this.set({ k: "reg", r: 0, size: z }, z, rd(this.segs[DS], R[SI]));
      else if (kind === "cmps") this.sub(rd(this.segs[DS], R[SI]), rd(this.segs[ES], R[DI]), 0, z);
      else this.sub(acc, rd(this.segs[ES], R[DI]), 0, z);
      if (kind === "movs" || kind === "lods" || kind === "cmps") R[SI] += d;
      if (kind !== "lods") R[DI] += d;
    };
    if (!i.rep) return one();
    const compares = kind === "cmps" || kind === "scas";
    while (R[CX] !== 0) {
      one();
      R[CX]--;
      if (compares && this.flags.zf !== (i.rep === "repe" ? 1 : 0)) break;
    }
  }

  /* ---------------- screen ---------------- */

  private cell(row: number, col: number) {
    return TEXT - 0xb8000 + 2 * (row * COLS + col);
  }
  private scroll(lines: number, attr: number, r0: number, c0: number, r1: number, c1: number, up: boolean) {
    const n = lines === 0 ? r1 - r0 + 1 : lines;
    const rows = Array.from({ length: r1 - r0 + 1 }, (_, i) => (up ? r0 + i : r1 - i));
    for (const r of rows)
      for (let c = c0; c <= c1; c++) {
        const from = up ? r + n : r - n;
        const ok = from >= r0 && from <= r1;
        const src = 0xb8000 + this.cell(ok ? from : 0, c);
        const [ch, at] = ok ? [this.mem[src], this.mem[src + 1]] : [32, attr];
        this.wb(0xb800, this.cell(r, c), ch);
        this.wb(0xb800, this.cell(r, c) + 1, at);
      }
  }
  /** Teletype output: used by INT 21h/02h, 09h and INT 10h/0Eh. */
  private put(ch: number, color?: number) {
    this.output += String.fromCharCode(ch);
    const cols = this.mode === 0x13 ? 40 : COLS;
    if (ch === 13) this.col = 0;
    else if (ch === 10) this.row++;
    else if (ch === 8) this.col = Math.max(0, this.col - 1);
    else if (ch === 7) return;
    else if (ch === 9) this.col = (this.col & ~7) + 8;
    else {
      this.draw(ch, this.row, this.col, color);
      this.col++;
    }
    if (this.col >= cols) {
      this.col = 0;
      this.row++;
    }
    if (this.row >= ROWS) {
      if (this.mode !== 0x13) this.scroll(1, 7, 0, 0, ROWS - 1, COLS - 1, true);
      this.row = ROWS - 1;
    }
  }
  private draw(ch: number, row: number, col: number, attr?: number) {
    if (this.mode === 0x13) {
      this.glyphs = [...this.glyphs.filter((g) => g.row !== row || g.col !== col), { row, col, ch, color: attr ?? 15 }];
      return;
    }
    this.wb(0xb800, this.cell(row, col), ch);
    if (attr !== undefined) this.wb(0xb800, this.cell(row, col) + 1, attr);
  }
  pixel(x: number, y: number) {
    return this.mem[GFX + y * 320 + x];
  }

  /* ---------------- interrupts ---------------- */

  /** Next typed character, or null after switching to the "input" state. */
  private key(): number | null {
    if (this.inPos < this.input.length) return this.input[this.inPos++];
    this.state = "input";
    return null;
  }

  private interrupt(n: number) {
    const R = this.regs;
    const ah = this.r8(4);
    const al = this.r8(0);
    if (n === 0x21) return this.dos(ah, al);
    if (n === 0x10) return this.video(ah, al);
    if (n === 0x20) {
      this.state = "done";
      return;
    }
    if (n === 3) {
      this.state = "break";
      return;
    }
    if (n === 0x16) {
      if (ah === 0 || ah === 0x10) {
        const k = this.key();
        if (k !== null) R[AX] = keyWord(k);
        return;
      }
      if (ah === 1 || ah === 0x11) {
        const has = this.inPos < this.input.length;
        this.flags.zf = bit(!has);
        if (has) {
          R[AX] = keyWord(this.input[this.inPos]);
        }
        return;
      }
    }
    if (n === 0x1a && ah === 0) {
      // Clock ticks derived from executed instructions, so runs are repeatable.
      const t = Math.floor(this.steps / 500);
      R[CX] = (t >> 16) & 0xffff;
      R[DX] = t & 0xffff;
      this.w8(0, 0);
      return;
    }
    if (n === 0x15 && ah === 0x86) {
      this.delay = R[CX] * 65536 + R[DX];
      this.flags.cf = 0;
      return;
    }
    if (n === 0x11) {
      R[AX] = 0x0021;
      return;
    }
    if (n === 0x12) {
      R[AX] = 640;
      return;
    }
    this.fault(`INT ${hex(n, 2)}h with AH = ${hex(ah, 2)}h is not available in this simulator`);
  }

  private dos(ah: number, al: number) {
    const R = this.regs;
    const S = this.segs;
    switch (ah) {
      case 0:
        this.state = "done";
        return;
      case 1:
      case 7:
      case 8: {
        const k = this.key();
        if (k === null) return;
        if (k > 255) {
          // DOS returns 0 first and the scan code on the next call.
          this.w8(0, 0);
          this.input.splice(this.inPos, 0, k & 255);
          return;
        }
        this.w8(0, k);
        if (ah === 1 && !this.opts.noEcho) this.put(k);
        return;
      }
      case 2:
      case 5:
        this.w8(0, this.r8(2));
        if (ah === 2) this.put(this.r8(2));
        return;
      case 6: {
        if (this.r8(2) !== 0xff) {
          this.w8(0, this.r8(2));
          return this.put(this.r8(2));
        }
        const has = this.inPos < this.input.length;
        this.flags.zf = bit(!has);
        this.w8(0, has ? this.input[this.inPos++] : 0);
        return;
      }
      case 9: {
        for (let i = 0; i < 0x10000; i++) {
          const c = this.rb(S[DS], R[DX] + i);
          if (c === 0x24) {
            this.w8(0, 0x24);
            return;
          }
          if (i > 4000) break;
          this.put(c);
        }
        return this.fault("INT 21h / AH=9 found no '$' at the end of the text. End the string with '$', and check that DS points to your data (MOV AX, @DATA / MOV DS, AX)");
      }
      case 0x0a: {
        const max = this.rb(S[DS], R[DX]);
        if (max === 0) this.fault("INT 21h / AH=0Ah: the first byte of the buffer must hold its maximum size");
        // Wait until Enter is in the input, then store at most max-1 characters.
        const end = this.input.indexOf(13, this.inPos);
        if (end < 0) {
          this.state = "input";
          return;
        }
        const text = this.input.slice(this.inPos, end).slice(0, max - 1);
        this.inPos = end + 1;
        text.forEach((c, i) => {
          this.wb(S[DS], R[DX] + 2 + i, c);
          if (!this.opts.noEcho) this.put(c);
        });
        this.wb(S[DS], R[DX] + 2 + text.length, 13);
        this.wb(S[DS], R[DX] + 1, text.length);
        if (!this.opts.noEcho) this.put(13);
        return;
      }
      case 0x0b:
        this.w8(0, this.inPos < this.input.length ? 0xff : 0);
        return;
      case 0x0c:
        if ([1, 6, 7, 8, 0x0a].includes(al)) {
          this.w8(4, al);
          this.dos(al, 0);
          if (this.state === "input") this.w8(4, 0x0c);
        }
        return;
      case 0x2a: {
        const d = this.opts.now?.() ?? new Date();
        R[CX] = d.getFullYear();
        R[DX] = ((d.getMonth() + 1) << 8) | d.getDate();
        this.w8(0, d.getDay());
        return;
      }
      case 0x2c: {
        const d = this.opts.now?.() ?? new Date();
        R[CX] = (d.getHours() << 8) | d.getMinutes();
        R[DX] = (d.getSeconds() << 8) | Math.floor(d.getMilliseconds() / 10);
        return;
      }
      case 0x4c:
        this.exitCode = al;
        this.state = "done";
        return;
    }
    this.fault(`INT 21h with AH = ${hex(ah, 2)}h is not available in this simulator`);
  }

  private video(ah: number, al: number) {
    const R = this.regs;
    const S = this.segs;
    const cols = this.mode === 0x13 ? 40 : COLS;
    switch (ah) {
      case 0: {
        const m = al & 0x7f;
        if (![0, 1, 2, 3, 0x13].includes(m)) this.fault(`Video mode ${hex(m, 2)}h is not available. Use 03h (text) or 13h (320x200, 256 colors)`);
        this.mode = m === 0x13 ? 0x13 : 3;
        this.glyphs = [];
        this.row = this.col = 0;
        if (al & 0x80) return;
        if (m === 0x13) for (let i = 0; i < 64000; i++) {
          if (this.mem[GFX + i]) this.wb(0xa000, i, 0);
        }
        else this.scroll(0, 7, 0, 0, ROWS - 1, COLS - 1, true);
        return;
      }
      case 1:
      case 5:
      case 0x0b:
      case 0x10:
        return;
      case 2:
        this.row = Math.min(this.r8(6), ROWS - 1);
        this.col = Math.min(this.r8(2), cols - 1);
        return;
      case 3:
        R[DX] = (this.row << 8) | this.col;
        R[CX] = 0x0607;
        return;
      case 6:
      case 7:
        if (this.mode === 0x13) {
          if (al === 0) {
            for (let y = this.r8(5) * 8; y < Math.min(200, (this.r8(6) + 1) * 8); y++)
              for (let x = this.r8(1) * 8; x < Math.min(320, (this.r8(2) + 1) * 8); x++) this.wb(0xa000, y * 320 + x, this.r8(7));
            this.glyphs = [];
          }
          return;
        }
        return this.scroll(al, this.r8(7), this.r8(5), this.r8(1), Math.min(this.r8(6), ROWS - 1), Math.min(this.r8(2), COLS - 1), ah === 6);
      case 8:
        R[AX] = this.rw(0xb800, this.cell(this.row, this.col));
        return;
      case 9:
      case 0x0a:
        // Writes at the cursor CX times. The cursor does not move.
        for (let i = 0; i < R[CX]; i++) {
          const p = this.row * cols + this.col + i;
          if (p >= cols * ROWS) break;
          this.output += String.fromCharCode(al);
          this.draw(al, Math.floor(p / cols), p % cols, ah === 9 ? this.r8(3) : undefined);
        }
        return;
      case 0x0c:
        if (this.mode !== 0x13) this.fault("Pixels need graphics mode. First set it with MOV AX, 0013h / INT 10h");
        if (R[CX] < 320 && R[DX] < 200) this.wb(0xa000, R[DX] * 320 + R[CX], al);
        return;
      case 0x0d:
        if (this.mode !== 0x13) this.fault("Pixels need graphics mode. First set it with MOV AX, 0013h / INT 10h");
        this.w8(0, R[CX] < 320 && R[DX] < 200 ? this.pixel(R[CX], R[DX]) : 0);
        return;
      case 0x0e:
        return this.put(al, this.mode === 0x13 ? this.r8(3) : undefined);
      case 0x0f:
        R[AX] = (cols << 8) | this.mode;
        this.w8(7, 0);
        return;
      case 0x13: {
        const save = [this.row, this.col];
        this.row = Math.min(this.r8(6), ROWS - 1);
        this.col = Math.min(this.r8(2), cols - 1);
        const withAttr = al & 2;
        for (let i = 0; i < R[CX]; i++) {
          const o = R[BP] + (withAttr ? 2 * i : i);
          this.put(this.rb(S[ES], o), withAttr ? this.rb(S[ES], o + 1) : this.r8(3));
        }
        if (!(al & 1)) [this.row, this.col] = save;
        return;
      }
    }
    this.fault(`INT 10h with AH = ${hex(ah, 2)}h is not available in this simulator`);
  }

  /* ---------------- views used by the UI and the tests ---------------- */

  screenText(): string[] {
    return Array.from({ length: ROWS }, (_, r) =>
      Array.from({ length: COLS }, (_, c) => String.fromCharCode(this.mem[0xb8000 + this.cell(r, c)] || 32))
        .join("")
        .trimEnd(),
    );
  }
  /** Value of a register such as "AX", "bl" or "ds", or a flag such as "ZF". */
  read(name: string): number {
    const n = name.toLowerCase();
    if (n in this.flags) return this.flags[n as keyof Flags];
    if (n === "ip") return this.ip;
    let i = REG16.indexOf(n);
    if (i >= 0) return this.regs[i];
    i = REG8.indexOf(n);
    if (i >= 0) return this.r8(i);
    i = SREG.indexOf(n);
    if (i >= 0) return this.segs[i];
    throw new Error(`Unknown register or flag ${name}`);
  }
  /** Current elements of a variable. */
  variable(name: string, count?: number): number[] {
    const s = this.program.symbols.get(name.toLowerCase());
    if (!s || s.kind !== "var") throw new Error(`Variable ${name} is not defined in the program`);
    const para = this.program.segments[s.seg].para;
    return Array.from({ length: count ?? s.count }, (_, i) => {
      let v = 0;
      for (let b = s.size - 1; b >= 0; b--) v = v * 256 + this.rb(para, s.value + i * s.size + b);
      return v;
    });
  }
  setVariable(name: string, values: number[]) {
    const s = this.program.symbols.get(name.toLowerCase());
    if (!s || s.kind !== "var") throw new Error(`Variable ${name} is not defined in the program`);
    const base = this.program.segments[s.seg].para * 16 + s.value;
    values.forEach((v, i) => {
      for (let b = 0; b < s.size; b++) this.mem[base + i * s.size + b] = Math.floor((v < 0 ? v + 2 ** (8 * s.size) : v) / 256 ** b) & 255;
    });
  }
}

const keyWord = (k: number) => (k > 255 ? (k & 255) << 8 : ((SCAN[String.fromCharCode(k).toLowerCase()] ?? 0) << 8) | k);
const SCAN: Record<string, number> = { "\x1b": 1, "\r": 0x1c, " ": 0x39, "\b": 0x0e, "\t": 0x0f };
"1234567890".split("").forEach((c, i) => (SCAN[c] = 2 + i));
"qwertyuiop".split("").forEach((c, i) => (SCAN[c] = 0x10 + i));
"asdfghjkl".split("").forEach((c, i) => (SCAN[c] = 0x1e + i));
"zxcvbnm".split("").forEach((c, i) => (SCAN[c] = 0x2c + i));
