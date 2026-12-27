// Translates a TASM program into the dialect of the embedded online editor
// (YJDoc2's 8086 emulator). Its main differences from TASM:
//   - data first, `name: DB value`, one value per DB, no 'A' character constants
//   - 0x10 instead of 10h, `byte x` / `word x` instead of BYTE PTR
//   - `[bx, si, 2]` instead of [BX+SI+2], no X[BX]
//   - procedures are `def name { ... }` and must come before the code using them
//   - its REP runs one time too many, so REP becomes an explicit loop
//   - CALL keeps the return address outside the stack, so [BP+4] can't be used
//   - INT 21h only has AH = 1, 2 and 0Ah; the program ends with HLT
import { assemble, REG16, REG8, SREG, type Instr, type Operand, type Program } from "./assembler";

export type OnlineTranslation = { ok: true; code: string; notes: string[] } | { ok: false; reason: string };

class Unsupported extends Error {}
const no = (m: string): never => {
  throw new Unsupported(m);
};

const PRINT_STRING = `; helper: prints the text at [dx] up to '$' (this editor has no INT 21h / AH=9)
def print_string {
    PUSH AX
    PUSH DX
    PUSH SI
    MOV SI, DX
next_char:
    MOV DL, byte [SI]
    CMP DL, 36          ; '$'
    JE end_string
    MOV AH, 2
    INT 0x21
    INC SI
    JMP next_char
end_string:
    POP SI
    POP DX
    POP AX
    RET
}`;
const PRINT_AL = `; helper: prints the character in AL (this editor has no INT 10h / AH=0Eh)
def print_al {
    PUSH AX
    PUSH DX
    MOV DL, AL
    MOV AH, 2
    INT 0x21
    POP DX
    POP AX
    RET
}`;

function comment(line: string): string {
  let q = "";
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === q) q = "";
    } else if (c === "'" || c === '"') q = c;
    else if (c === ";") return line.slice(i).trimEnd();
  }
  return "";
}

export function toOnline(source: string): OnlineTranslation {
  const p = assemble(source);
  if (p.errors.length) return { ok: false, reason: `Fix the error on line ${p.errors[0].line} first: ${p.errors[0].message}` };
  try {
    return translate(p, source.replace(/\r/g, "").split("\n"));
  } catch (e) {
    if (e instanceof Unsupported) return { ok: false, reason: e.message };
    throw e;
  }
}

function translate(p: Program, src: string[]): OnlineTranslation {
  const notes = new Set<string>();
  const helpers = new Set<string>();
  const nameOf = (n: string) => {
    const real = p.symbols.get(n.toLowerCase())?.name ?? n;
    return /^(start|print_string|print_al|next_char|end_string)$/i.test(real) || /[?@$]/.test(real) ? `${real.replace(/[?@$]/g, "_")}_1` : real;
  };

  /* data */
  const out: string[] = [];
  // Every byte of the data segment is emitted in order, so offsets match TASM.
  const dataSegs = new Set(p.data.map((d) => d.seg).filter((i) => p.segments[i].kind !== "stack"));
  if (dataSegs.size > 1) no("The program has more than one data segment");
  const inCode = [...dataSegs].some((i) => p.segments[i].kind === "code");
  let expected = p.data.find((d) => dataSegs.has(d.seg))?.off ?? 0;
  const base = expected;
  for (const d of p.data) {
    if (!dataSegs.has(d.seg)) continue;
    if (d.off !== expected) no("The data is split into parts with code or ORG between them");
    expected = d.off + d.len;
    const bytes = Array.from({ length: d.len }, (_, i) => p.segments[d.seg].bytes.get(d.off + i) ?? 0);
    const items: string[] = [];
    if (d.size === 1) {
      const text = (b: number) => b >= 32 && b < 127 && b !== 34 && b !== 59;
      const quoted = /['"]/.test(src[d.line - 1].slice(0, src[d.line - 1].length - comment(src[d.line - 1]).length));
      for (let i = 0; i < bytes.length; ) {
        let j = i;
        while (j < bytes.length && quoted && text(bytes[j])) j++;
        if (j - i >= 2) {
          items.push(`DB "${String.fromCharCode(...bytes.slice(i, j))}"`);
          i = j;
          continue;
        }
        j = i;
        while (j < bytes.length && bytes[j] === 0) j++;
        if (j - i >= 3) {
          items.push(`DB [${j - i}]`);
          i = j;
          continue;
        }
        items.push(`DB ${bytes[i++]}`);
      }
    } else {
      const words = Array.from({ length: d.len / 2 }, (_, i) => bytes[2 * i] | (bytes[2 * i + 1] << 8));
      for (let i = 0; i < words.length; ) {
        let j = i;
        while (j < words.length && words[j] === 0) j++;
        if (j - i >= 3) {
          items.push(`DW [${j - i}]`);
          i = j;
        } else items.push(`DW ${words[i++]}`);
      }
    }
    if (items.length > 200) no("The data tables are too long for this editor, which needs one value per line");
    const c = comment(src[d.line - 1]);
    items.forEach((t, i) => out.push(`${i === 0 && d.name ? `${nameOf(d.name)}: ` : ""}${t}${i === 0 && c ? `   ${c}` : ""}`));
  }

  /* code */
  const mem = (o: Extract<Operand, { k: "mem" }>, size: number) => {
    const t = size === 1 ? "byte " : "word ";
    const seg = o.seg !== undefined && !(o.seg === 1 && inCode) ? `${SREG[o.seg]} ` : "";
    if (o.seg === 1 && !inCode) no("Data in the code segment is not available in this editor");
    const sym = o.name && p.symbols.get(o.name.toLowerCase());
    if (!o.base && !o.index && sym && sym.value === o.disp && !seg) return `${t}${nameOf(o.name!)}`;
    const disp = o.name ? o.disp - base : o.disp;
    const parts = [o.base, o.index].filter(Boolean) as string[];
    if (!parts.length || disp !== 0) parts.push(String(parts.length ? disp : disp & 0xffff));
    return `${t}${seg}[${parts.join(", ").toUpperCase()}]`;
  };
  const operand = (o: Operand, i: Instr, hexed: boolean): string => {
    switch (o.k) {
      case "reg":
        return (o.size === 1 ? REG8 : REG16)[o.r].toUpperCase();
      case "seg":
        return SREG[o.r].toUpperCase();
      case "label":
        return nameOf(o.name ?? no("A jump to a numeric address is not available in this editor"));
      case "mem":
        return mem(o, i.size);
      case "imm": {
        if (o.segment) return "0";
        const sym = o.name && p.symbols.get(o.name.toLowerCase());
        if (sym && sym.kind === "var") return sym.value === o.v ? `OFFSET ${nameOf(o.name!)}` : String(o.v - base);
        if (o.name) no("OFFSET of a code label is not available in this editor");
        const max = i.size === 1 ? 255 : 65535;
        if (o.v < 0) return String(o.v);
        return hexed ? `0x${(o.v & max).toString(16).toUpperCase()}` : String(o.v & max);
      }
    }
  };
  let ah: number | null = null;
  let reps = 0;
  if (p.instrs.some((i) => i.op === "call") && p.instrs.some((i) => i.args.some((o) => o.k === "mem" && o.base === "bp")))
    no("This editor does not put the return address on the stack, so parameters such as [BP+4] would be read from the wrong place");
  const emit = (i: Instr): string[] => {
    const line = src[i.line - 1];
    const bare = line.slice(0, line.length - comment(line).length);
    const hexed = /\b\d[0-9a-f]*h\b/i.test(bare);
    const a = i.args;
    const imm = a[1]?.k === "imm" ? a[1].v : null;
    if (i.op === "mov" && a[0].k === "reg" && imm !== null && !(a[1] as { segment?: boolean }).segment) {
      if (a[0].size === 1 && a[0].r === 4) ah = imm & 255;
      if (a[0].size === 2 && a[0].r === 0) ah = (imm >> 8) & 255;
    }
    if (i.op === "int") {
      const n = (a[0] as { v: number }).v;
      if (n === 0x20) return ["HLT"];
      if (n === 3) return ["INT 0x3"];
      if (n === 0x21) {
        if (ah === null) return no(`Line ${i.line}: set AH with a constant just before INT 21h`);
        if (ah === 0x4c || ah === 0) return ["HLT"];
        if (ah === 1 || ah === 2 || ah === 10) {
          if (ah !== 2) notes.add("Type the input in the editor's Input box. It is not echoed on the screen.");
          return ["INT 0x21"];
        }
        if (ah === 7 || ah === 8) {
          notes.add("Type the input in the editor's Input box. It is not echoed on the screen.");
          return ["MOV AH, 1", "INT 0x21"];
        }
        if (ah === 9) {
          helpers.add("print_string");
          return ["CALL print_string"];
        }
        return no(`This editor has no INT 21h with AH = ${ah.toString(16).toUpperCase().padStart(2, "0")}h`);
      }
      if (n === 0x10) {
        if (ah === 0x0e) {
          helpers.add("print_al");
          return ["CALL print_al"];
        }
        if (ah === 0x0a || ah === 0x13) return ["INT 0x10"];
        return no("This editor has no graphics, colors or cursor control (INT 10h)");
      }
      return no(`This editor has no INT ${n.toString(16).toUpperCase()}h`);
    }
    if (["into", "iret", "lds", "les", "in", "out", "retf", "wait", "lock"].includes(i.op)) no(`This editor does not support ${i.op.toUpperCase()}`);
    if (i.op === "ret" && a.length) no("This editor does not support RET with a number");
    if ((i.op === "jmp" || i.op === "call") && a[0].k !== "label") no(`This editor cannot ${i.op === "jmp" ? "jump" : "call"} through a register or memory`);
    if (i.op === "call" && !p.procs.some((x) => x.name.toLowerCase() === (a[0] as { name?: string }).name?.toLowerCase())) no("This editor can only CALL a label that was declared with PROC");
    const str = i.op.match(/^(movs|cmps|scas|lods|stos)([bw])$/);
    if (str) {
      const one = `${str[1].toUpperCase()} ${str[2] === "b" ? "byte" : "word"}`;
      if (!i.rep) return [one];
      notes.add("REP is written as a loop, because this editor repeats one time too many.");
      const l = `rep_${++reps}`;
      const again = str[1] === "cmps" || str[1] === "scas" ? (i.rep === "repne" ? "LOOPNE" : "LOOPE") : "LOOP";
      return [`JCXZ ${l}_end`, `${l}:`, one, `${again} ${l}`, `${l}_end:`];
    }
    if ((i.op === "push" || i.op === "pop") && a[0].k === "mem") no(`This editor cannot ${i.op.toUpperCase()} a variable. Use a register`);
    const op = i.op === "xlatb" ? "XLAT" : i.op.toUpperCase();
    if (op === "XLAT") return ["XLAT"];
    const shown = a.map((o, k) => {
      if (k === 1 && o.k === "imm" && /^(shl|sal|shr|sar|rol|ror|rcl|rcr)$/.test(i.op)) return String(o.v);
      return operand(o, i, hexed);
    });
    return [`${op}${shown.length ? ` ${shown.join(", ")}` : ""}`];
  };

  const byLine = new Map<number, Instr[]>();
  for (const i of p.instrs) byLine.set(i.line, [...(byLine.get(i.line) ?? []), i]);
  const labels = new Map<number, string>();
  for (const s of p.symbols.values()) if (s.kind === "label" && !p.procs.some((x) => x.name === s.name)) labels.set(s.line, s.name);

  const entryLine = p.instrs.find((i) => i.seg === p.entry.seg && i.off === p.entry.off)?.line ?? 1;
  const mainProc = p.procs.find((x) => x.line < entryLine && x.end > entryLine);
  const inside = (n: number) => p.procs.find((x) => x !== mainProc && n > x.line && n < x.end);
  const block = (from: number, to: number, keep: (n: number) => boolean) => {
    const res: string[] = [];
    ah = null;
    for (let n = from; n <= to; n++) {
      if (!keep(n)) continue;
      const line = src[n - 1];
      const c = comment(line);
      const lab = labels.get(n);
      const ins = byLine.get(n);
      const unused = lab && n <= entryLine && !p.instrs.some((i) => i.args.some((o) => o.k === "label" && o.name?.toLowerCase() === lab.toLowerCase()));
      if (lab && !unused) res.push(`${nameOf(lab)}:${ins ? "" : c ? `   ${c}` : ""}`);
      if (ins)
        ins.flatMap(emit).forEach((t, k) => {
          const chars = t.match(/\b\d+$/) && line.match(/'(.)'/)?.[1];
          const note = k ? "" : c || (chars ? `; '${chars}'` : "");
          res.push(`${/:$/.test(t) ? "" : "    "}${note ? t.padEnd(24) + note : t}`);
        });
      else if ((!lab || unused) && c && line.trim() === c) res.push(`    ${c}`);
    }
    return res;
  };

  const procs = new Map<string, { calls: string[]; lines: string[] }>();
  for (const x of p.procs) {
    if (x === mainProc) continue;
    const calls = p.instrs.filter((i) => i.op === "call" && i.line > x.line && i.line < x.end).map((i) => ((i.args[0] as { name?: string }).name ?? "").toLowerCase());
    procs.set(x.name.toLowerCase(), { calls, lines: [`def ${nameOf(x.name)} {`, ...block(x.line + 1, x.end - 1, (n) => inside(n) === x), "}"] });
  }
  const firstCode = Math.min(...p.instrs.map((i) => i.line), ...[...labels.keys()]);
  const lastCode = Math.max(...p.instrs.map((i) => i.line));
  const main = block(firstCode, lastCode, (n) => !inside(n));
  if (p.format === "com" && /^\s*RET\b/.test(main[main.length - 1] ?? "")) main[main.length - 1] = "    HLT";
  if (entryLine > (p.instrs.find((i) => !inside(i.line))?.line ?? entryLine)) no("The program does not start at its first instruction");

  const order: string[] = [];
  const visit = (n: string, path: string[]) => {
    if (order.includes(n) || !procs.has(n)) return;
    if (path.includes(n)) no("This editor does not support recursive procedures");
    procs.get(n)!.calls.forEach((c) => visit(c, [...path, n]));
    order.push(n);
  };
  [...procs.keys()].forEach((n) => visit(n, []));

  const parts = [out.length ? `; ---- data ----\n${out.join("\n")}` : "", helpers.has("print_string") ? PRINT_STRING : "", helpers.has("print_al") ? PRINT_AL : "", ...order.map((n) => procs.get(n)!.lines.join("\n")), `; ---- program ----\nstart:\n${main.join("\n")}`];
  return { ok: true, code: parts.filter(Boolean).join("\n\n") + "\n", notes: [...notes] };
}
