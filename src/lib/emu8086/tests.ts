// Runs a program and compares the result with an expectation. Used by the lab
// "Check my program" button and by scripts/verify-asm.ts.
import type { AsmExpect, AsmLabTest } from "../../types/content";
import { assemble, REG16, SREG } from "./assembler";
import { hex, Machine } from "./cpu";

export const cleanOutput = (s: string) =>
  s
    .replace(/\r+\n/g, "\n") // Enter after AH=0Ah already printed a CR
    .replace(/\r/g, "\n")
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .trimEnd();

/** "AX=0012h", "CF=1", "COUNT=05h": the format used in quiz answers. */
export function showValue(m: Machine, name: string): string {
  const n = name.toUpperCase();
  if (/^[CPAZSTIDO]F$/.test(n)) return String(m.read(n));
  const l = name.toLowerCase();
  if (REG16.includes(l) || SREG.includes(l) || l === "ip") return `${hex(m.read(n))}h`;
  if (/^[abcd][lh]$/.test(l)) return `${hex(m.read(n), 2)}h`;
  const v = m.program.symbols.get(l);
  return m
    .variable(name)
    .map((x) => `${hex(x, (v?.size || 1) * 2)}h`)
    .join(",");
}

/** Problems found, in plain words. Empty = passed. */
export function compare(m: Machine, e: AsmExpect): string[] {
  const bad: string[] = [];
  const quote = (s: string) => `"${s.replace(/\n/g, "⏎")}"`;
  const out = cleanOutput(m.output);
  if (e.output !== undefined && out !== cleanOutput(e.output)) bad.push(`Expected the output ${quote(cleanOutput(e.output))}, but got ${out ? quote(out.slice(0, 200)) : "nothing"}`);
  if (e.contains !== undefined && !out.includes(cleanOutput(e.contains))) bad.push(`The output should contain ${quote(e.contains)}, but it is ${out ? quote(out.slice(0, 200)) : "empty"}`);
  for (const [r, v] of Object.entries(e.regs ?? {})) {
    const got = m.read(r);
    const w = /^[abcd][lh]$/i.test(r) ? 2 : /F$/i.test(r) ? 1 : 4;
    if (got !== v) bad.push(w === 1 ? `Expected ${r} = ${v}, but it is ${got}` : `Expected ${r} = ${hex(v, w)}h (${v}), but it is ${hex(got, w)}h (${got})`);
  }
  for (const [name, want] of Object.entries(e.vars ?? {})) {
    try {
      const got = m.variable(name, want.length);
      if (String(got) !== String(want)) bad.push(`Expected ${name} = ${want.join(", ")}, but it is ${got.join(", ")}`);
    } catch (x) {
      bad.push((x as Error).message);
    }
  }
  if (e.mode !== undefined && m.mode !== e.mode) bad.push(e.mode === 3 ? "The program should return to text mode (03h)" : "The program should be in graphics mode 13h");
  for (const [x, y, c] of e.pixels ?? []) {
    if (m.pixel(x, y) !== c) {
      bad.push(`Pixel (${x}, ${y}) should have color ${c}, but it is ${m.pixel(x, y)}`);
      break;
    }
  }
  const screen = e.screen ? m.screenText() : [];
  for (const [r, c, text] of e.screen ?? []) {
    const got = (screen[r] ?? "").padEnd(80).slice(c, c + text.length);
    if (got !== text) bad.push(`The screen should show ${quote(text)} at row ${r}, column ${c}, but it shows ${quote(got)}`);
  }
  return bad;
}

export interface TestResult {
  name: string;
  passed: boolean;
  problems: string[];
}

export function runLabTest(source: string, t: AsmLabTest, maxSteps = 3_000_000): TestResult {
  const p = assemble(source);
  if (p.errors.length) return { name: t.name, passed: false, problems: [`Line ${p.errors[0].line}: ${p.errors[0].message}`] };
  const m = new Machine(p);
  try {
    for (const [k, v] of Object.entries(t.set ?? {})) m.setVariable(k, v);
  } catch (e) {
    return { name: t.name, passed: false, problems: [(e as Error).message] };
  }
  m.type(t.input ?? "");
  let s = m.run(maxSteps);
  while (m.delay || s === "break") {
    m.delay = 0;
    s = m.run(maxSteps);
  }
  const problems =
    s === "error"
      ? [`${m.errorLine ? `Line ${m.errorLine}: ` : ""}${m.error}`]
      : s === "input"
        ? ["The program is still waiting for a key after all test input was used"]
        : s === "ready"
          ? ["The program did not stop. Check the loop condition and the exit code (MOV AH, 4Ch / INT 21h)"]
          : compare(m, t);
  return { name: t.name, passed: problems.length === 0, problems };
}
