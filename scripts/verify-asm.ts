// Verifies the Assembly course by running every program on the 8086 simulator.
//
//   npm run verify:asm                  # everything
//   npm run verify:asm -- lesson03      # one module
//
// Checks: quiz shape, walkthroughs, traces, lab solutions (pass) and starters
// (must fail), trace answers, bug-fix questions (buggy and fixed code must
// behave differently), proofs, instruction-sheet examples, and that the
// translation for the embedded online editor prints the same on its real engine.
import { readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { assemble, Machine, toOnline } from "../src/lib/emu8086";
import { cleanOutput, compare, runLabTest, showValue } from "../src/lib/emu8086/tests";
import { loadOnline } from "./yjdoc2";
import type { AsmExpect, AsmLesson } from "../src/types/content";

const dir = join(import.meta.dirname, "../src/data/asm");
const args = process.argv.slice(2);
const files = readdirSync(dir).filter((f) => /^lesson\d\d\.ts$/.test(f) && (!args.length || args.some((a) => f.startsWith(a))));
const online = await loadOnline();
const ORDER = "mcq,mcq,mcq,mcq,tf,short,trace,bugfix";
let count = 0;
let bad = 0;
const say = (id: string, problems: string[]) => {
  count++;
  if (problems.length) {
    bad++;
    console.log(`FAIL  ${id}\n      ${problems.join("\n      ")}`);
  }
};

function exec(code: string, input = "", noEcho = false) {
  const p = assemble(code);
  const m = new Machine(p, { noEcho, now: () => new Date(2027, 1, 15, 9, 5, 7) });
  m.type(input);
  let s = m.run(3_000_000);
  while (m.delay || s === "break") {
    m.delay = 0;
    s = m.run(3_000_000);
  }
  return m;
}
const ended = (m: Machine) => (m.state === "done" ? [] : [m.state === "error" ? `line ${m.errorLine}: ${m.error}` : m.state === "input" ? "still waiting for input" : "did not stop"]);

const onlineStats: string[] = [];
function checkOnline(id: string, code: string, input = "", set?: Record<string, number[]>) {
  if (!online || set) return;
  const t = toOnline(code);
  if (!t.ok) {
    onlineStats.push(`${id}: ${t.reason}`);
    return;
  }
  // The online editor reads one line per input call.
  const m = exec(code, input, true);
  if (m.state !== "done") return;
  const perCall = /AH,\s*0Ah/i.test(code) ? input.split(/(?<=\n)/) : [...input];
  const r = online(t.code, perCall.filter(Boolean));
  // DX is skipped: AH=9 becomes a helper. AX is skipped: the exit code differs.
  const regs = ["BX", "CX", "SI", "DI"].filter((n) => !r.error && r.regs[n.toLowerCase()] !== m.read(n)).map((n) => `${n}: simulator ${m.read(n)}, online ${r.regs[n.toLowerCase()]}`);
  if (!r.error && cleanOutput(r.output) === cleanOutput(m.output) && regs.length) return say(`${id} (online editor)`, regs);
  say(`${id} (online editor)`, r.error ? [r.error, ...t.code.split("\n").map((l, i) => `${i + 1}| ${l}`)] : cleanOutput(r.output) !== cleanOutput(m.output) ? [`simulator ${JSON.stringify(m.output)}`, `online    ${JSON.stringify(r.output)}`] : []);
}

function runs(id: string, code: string, input: string | undefined, e: AsmExpect) {
  const m = exec(code, input);
  say(id, [...ended(m), ...(m.state === "done" ? compare(m, e) : [])]);
}

for (const f of files) {
  const l = (await import(pathToFileURL(join(dir, f)).href)).default as AsmLesson;
  const id = l.id;
  const shape: string[] = [];
  if (l.quiz.map((q) => q.kind).join(",") !== ORDER) shape.push(`quiz order is ${l.quiz.map((q) => q.kind)}`);
  if (l.labs.length < 2) shape.push("needs at least 2 labs");
  if (l.concepts.length < 5) shape.push("needs at least 5 concept cards");
  for (const q of [l.check, ...l.quiz]) if ("options" in q && (q.answer < 0 || q.answer >= q.options.length || new Set(q.options).size !== q.options.length)) shape.push(`bad options in "${"prompt" in q ? q.prompt : q.question}"`);
  say(`${id} structure`, shape);

  l.concepts.forEach((c, i) => {
    if (c.code && c.lang === "asm" && !c.fragment) {
      const p = assemble(c.code);
      say(`${id} concept ${i + 1}`, p.errors.map((e) => `line ${e.line}: ${e.message}`));
    }
  });
  if (l.visual.kind === "stepper") say(`${id} visual`, ended(exec(l.visual.code, l.visual.input)));

  const w = l.walkthrough;
  runs(`${id} walkthrough`, w.code, w.input, w.expect);
  const n = w.code.split("\n").length;
  say(`${id} walkthrough notes`, w.notes.filter((x) => x.lines[0] < 1 || x.lines[1] > n || x.lines[1] < x.lines[0]).map((x) => `range ${x.lines} is outside 1-${n}`));
  checkOnline(`${id} walkthrough`, w.code, w.input);

  const tm = exec(l.trace.code, l.trace.input);
  const te = ended(tm);
  if (tm.steps > 45) te.push(`the trace has ${tm.steps} rows; keep it at 45 or fewer`);
  if (!te.length) l.trace.watch.forEach((x) => {
    try {
      showValue(tm, x);
    } catch (e) {
      te.push((e as Error).message);
    }
  });
  say(`${id} trace`, te);

  for (const lab of l.labs) {
    for (const t of lab.tests) say(`${lab.id} solution: ${t.name}`, runLabTest(lab.solutionCode, t).problems);
    const st = assemble(lab.starterCode);
    say(`${lab.id} starter`, [
      ...st.errors.map((e) => `starter does not assemble, line ${e.line}: ${e.message}`),
      ...(lab.tests.every((t) => runLabTest(lab.starterCode, t, 200_000).passed) ? ["the untouched starter passes every test"] : []),
      ...(lab.tests.length < 2 ? ["needs at least 2 tests"] : []),
    ]);
    const text = lab.solutionCode.split("\n").map((x) => x.replace(/;.*$/, "")).join("\n").toUpperCase();
    say(`${lab.id} rules`, [...(lab.mustUse ?? []).filter((x) => !text.includes(x.pattern.toUpperCase())).map((x) => `solution lacks ${x.pattern}`), ...(lab.forbidden ?? []).filter((x) => text.includes(x.pattern.toUpperCase())).map((x) => `solution uses ${x.pattern}`)]);
    const t0 = lab.tests.find((t) => !t.set) ?? lab.tests[0];
    checkOnline(lab.id, lab.solutionCode, t0.input, t0.set);
  }

  if (l.check.proof) runs(`${id} check proof`, l.check.proof.code, l.check.proof.input, l.check.proof.expect);
  l.quiz.forEach((q, i) => {
    const qid = `${id} Q${i + 1}`;
    if (q.proof) runs(`${qid} proof`, q.proof.code, q.proof.input, q.proof.expect);
    if (q.kind === "trace") {
      const m = exec(q.code, q.input);
      const e = ended(m);
      const got = q.watch ? q.watch.map((x) => `${x}=${showValue(m, x)}`).join("\n") : cleanOutput(m.output);
      if (!e.length && got !== q.answer) e.push(`answer says ${JSON.stringify(q.answer)}, program gives ${JSON.stringify(got)}`);
      say(qid, e);
    }
    if (q.kind === "bugfix") {
      const good = exec(q.fixedCode, "5\n5\n5\n");
      const buggy = exec(q.buggyCode, "5\n5\n5\n");
      const sig = (m: Machine) => `${m.state}|${m.output}|${[...m.regs]}|${m.mode}|${m.program.errors.length}|${[...m.program.symbols.values()].filter((s) => s.kind === "var").map((s) => m.variable(s.name))}`;
      say(qid, [...ended(good), ...(sig(good) === sig(buggy) ? ["buggy and fixed code behave the same"] : [])]);
    }
  });
}

if (!args.length || args.includes("instructions")) {
  const file = join(dir, "instructions.ts");
  if (existsSync(file)) {
    const { instructions } = await import(pathToFileURL(file).href);
    for (const x of instructions) {
      if (!x.example) continue;
      if (x.exampleExpect) runs(`sheet ${x.name}`, x.example, x.exampleInput, x.exampleExpect);
      else say(`sheet ${x.name}`, assemble(x.example).errors.map((e) => `line ${e.line}: ${e.message}`));
    }
  }
}
if (!online) console.log("NOTE  The online editor engine could not be downloaded, so translations were not checked.");
if (onlineStats.length) console.log(`Simulator only (${onlineStats.length}):\n  ${onlineStats.join("\n  ")}`);
console.log(`\n${count} checks, ${bad} failed`);
process.exit(bad ? 1 : 0);
