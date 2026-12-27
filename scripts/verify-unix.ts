// Verifies the UNIX Lab course by running every command, script and check in the
// terminal simulator (src/lib/shell).
//
//   npx tsx scripts/verify-unix.ts              # everything
//   npx tsx scripts/verify-unix.ts lab11        # one file (also: review2, exams, commands)
//   npx tsx scripts/verify-unix.ts lab11 --show # also print what the commands print
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { createMachine, run } from "../src/lib/shell";
import { gradeCommand, linesOf, outputOf, plain, runChecks, saveFile } from "../src/lib/shell/grade";
import { parseTranscript } from "../src/lib/shell/transcript";
import type { ConceptCard, ExamPart, UnixCommand, UnixDrill, UnixExam, UnixLab, UnixLesson } from "../src/types/content";

const dir = join(import.meta.dirname, "../src/data/unix");
const args = process.argv.slice(2);
const show = args.includes("--show");
const only = args.filter((a) => !a.startsWith("--"));
const wanted = (f: string) => !only.length || only.some((a) => f.startsWith(a));
let count = 0;
let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  count++;
  if (ok) return;
  failed++;
  console.log(`FAIL  ${name}${detail ? `\n      ${detail.trimEnd().replace(/\n/g, "\n      ")}` : ""}`);
}
const same = (name: string, got: unknown, want: unknown) => check(name, JSON.stringify(got) === JSON.stringify(want), `got      ${JSON.stringify(got)}\nexpected ${JSON.stringify(want)}`);
const within = (i: number, l: unknown[]) => Number.isInteger(i) && i >= 0 && i < l.length;
const unique = (l: string[]) => new Set(l).size === l.length;
const print = (title: string, body: string) => show && console.log(`\n### ${title}\n${plain(body)}`);
const safe = (name: string, f: () => void) => {
  try {
    f();
  } catch (e) {
    check(name, false, (e as Error).message);
  }
};
/** Output that changes from run to run. */
const VOLATILE = /\b(date|ps|top|free|df|uptime|who|w|jobs|RANDOM|history|stat|ls -\w*[lit]|mktemp|find .*-ls)\b|\$\$|&\s*$|\/proc|2>&1 >|^type\b/;
const DASH = /\u2014/;

function options(name: string, o: { options: string[]; answer: number }, n = 4) {
  check(`${name}: ${n} different options, one answer`, o.options.length === n && within(o.answer, o.options) && unique(o.options));
}

function transcript(name: string, c: ConceptCard) {
  if (!c.code || c.fragment || (c.lang && c.lang !== "text")) return;
  const list = parseTranscript(c.code);
  if (!list) return;
  safe(name, () => {
    const m = createMachine({ setup: c.setup, interactive: true, manual: () => "manual" });
    for (const x of list) {
      const r = run(m, x.cmd, { tty: true });
      const got = plain(r.all).trimEnd();
      if (VOLATILE.test(x.cmd)) print(`${name}: ${x.cmd} (compare by eye)`, got);
      else check(`${name}: output of "${x.cmd}"`, got === x.out.trimEnd() && !r.stopped, `got:\n${got}\nwritten:\n${x.out}`);
    }
  });
}

function drill(name: string, d: Omit<UnixDrill, "task">) {
  safe(name, () => {
    const v = gradeCommand(d, d.answer);
    check(`${name}: model answer is accepted`, v.ok, `${v.message}\n${v.got.all}`);
    print(`${name}: ${d.answer}`, v.got.all);
    for (const a of d.also ?? []) {
      const x = gradeCommand(d, a);
      check(`${name}: also accepts "${a}"`, x.ok, `${x.message}\n${x.got.all}`);
    }
    check(`${name}: a command that does nothing is not accepted`, !gradeCommand({ ...d, must: undefined }, "true").ok || !!d.must?.length, "Add a `must` rule or a task with a visible result.");
  });
}

function lab(l: Pick<UnixLab, "setup" | "script" | "tasks" | "solution">, name: string) {
  safe(name, () => {
    const start = createMachine({ setup: l.setup, interactive: true });
    if (l.script) saveFile(start, l.script.file, l.script.starter);
    const before = runChecks(start, l.tasks);
    before.forEach((ok, i) => check(`${name}: task ${i + 1} is not done at the start`, !ok, l.tasks[i].check));
    const m = createMachine({ setup: l.setup, interactive: true });
    // The solution script may live in a directory that the commands create.
    let saved = l.script ? saveFile(m, l.script.file, l.script.solution) : null;
    if (l.script && saved) {
      const parts = l.solution.split("\n");
      let k = 0;
      while (saved && k < parts.length) {
        const r = run(m, parts[k++], { input: [] });
        if (r.err) check(`${name}: solution line "${parts[k - 1]}"`, false, r.err);
        saved = saveFile(m, l.script.file, l.script.solution);
      }
      const r = run(m, parts.slice(k).join("\n"));
      print(`${name}: solution`, r.all);
      check(`${name}: solution runs`, !r.stopped && !saved, r.stopped ?? saved ?? "");
    } else {
      const r = run(m, l.solution);
      print(`${name}: solution`, r.all);
      check(`${name}: solution runs`, !r.stopped, r.stopped);
    }
    runChecks(m, l.tasks).forEach((ok, i) => {
      if (ok) return check("", true);
      const c = m.clone();
      c.shell.cwd = "/home/student";
      const r = run(c, `set -x\n${l.tasks[i].check}`);
      check(`${name}: task ${i + 1} passes with the solution`, false, `${l.tasks[i].check}\n${r.all}`);
    });
  });
}

function scriptOutput(name: string, code: string, answer: string, setup?: string) {
  safe(name, () => {
    const r = outputOf(code, setup);
    check(`${name}: written output is right`, r.all.trimEnd() === answer.trimEnd() && !r.stopped, `got:\n${r.all}\nwritten:\n${answer}`);
  });
}

/* ---------------- Modules ---------------- */

const files = existsSync(dir) ? readdirSync(dir).filter((f) => /^(lab|review)\d+\.ts$/.test(f) && wanted(f)) : [];
const EXPECTED = ["lab8", "lab9", "lab10", "lab11", "lab12", "lab13", "lab14", "review1", "review2", "review3", "review4"];
if (!only.length) for (const f of EXPECTED) check(`module ${f} exists`, files.includes(`${f}.ts`));
for (const f of files) {
  const l = (await import(pathToFileURL(join(dir, f)).href)).default as UnixLesson;
  const n = Number(f.match(/\d+/)![0]);
  const review = f.startsWith("review");
  const at = (s: string) => `${f.replace(".ts", "")} ${s}`;
  same(at("id, tag, part and number"), [l.id, l.tag, l.part, l.number], review ? [`unix-r${n}`, `Review ${n}`, "midterm", n] : [`unix-${String(n).padStart(2, "0")}`, `Lab ${n}`, "final", n]);
  check(at("objectives"), l.objectives.length >= 3 && l.objectives.length <= 7);
  check(at("concepts"), l.concepts.length >= (review ? 6 : 8), `${l.concepts.length}`);
  check(at("session"), l.session.steps.length >= (review ? 7 : 9) && l.session.activity.length >= 4);
  check(at("mistakes"), l.mistakes.length >= (review ? 4 : 6));
  check(at("drills"), l.drills.length >= (review ? 8 : 10), `${l.drills.length}`);
  check(at("labs"), l.labs.length === (review ? 1 : 2), `${l.labs.length}`);
  check(at("no em dashes"), !DASH.test(JSON.stringify(l)), JSON.stringify(l).match(/.{30}\u2014.{30}/)?.[0]);
  l.concepts.forEach((c, i) => transcript(at(`card ${i + 1}`), c));
  safe(at("session"), () => {
    const m = createMachine({ setup: l.session.setup, interactive: true, manual: () => "manual" });
    for (const s of l.session.steps) {
      const r = run(m, s.cmd, { tty: true, input: linesOf(s.input) });
      check(at(`session "${s.cmd}"`), !r.stopped && !/command not found|syntax error|invalid option|unrecognized option/.test(r.all.replace(/^.*(DEMO|myscript|COURSE).*$/gm, "")) , r.stopped ?? r.all);
      print(at(`session: ${s.cmd} [${r.status}]`), r.all);
    }
  });
  if (l.visual.kind === "pipeline")
    for (const e of l.visual.examples)
      safe(at(`visual ${e.label}`), () => {
        const r = run(createMachine({ setup: (l.visual as { setup: string }).setup }), e.cmd);
        check(at(`visual "${e.label}" runs`), !r.err && !r.stopped, r.err || r.stopped);
        print(at(`visual: ${e.cmd}`), r.all);
      });
  if (l.visual.kind === "script")
    for (const e of l.visual.examples)
      safe(at(`visual ${e.label}`), () => {
        const r = outputOf(e.code, e.setup, e.args, e.input);
        check(at(`visual "${e.label}" runs`), !r.stopped, r.stopped);
        print(at(`visual: ${e.label}`), r.all);
      });
  l.drills.forEach((d, i) => drill(at(`drill ${i + 1}`), d));
  l.labs.forEach((x, i) => {
    same(at(`lab ${i + 1} id`), x.id, `${l.id}-lab${i + 1}`);
    check(at(`lab ${i + 1}: tasks and hints`), x.tasks.length >= 4 && x.hints.length >= 2);
    lab(x, at(`lab ${i + 1}`));
  });
  options(at("quick check"), l.check);
  same(at("quiz order"), l.quiz.map((q) => q.kind).join(), "mcq,mcq,mcq,mcq,tf,short,trace,bugfix");
  l.quiz.forEach((q, i) => {
    const name = at(`quiz Q${i + 1}`);
    if (q.kind === "mcq" || q.kind === "bugfix") options(name, q);
    if (q.kind === "short") check(`${name}: rubric`, q.rubric.length >= 2);
    if (q.kind === "trace") scriptOutput(name, q.code, q.answer);
    if (q.kind === "bugfix")
      safe(name, () => {
        const [a, b] = [outputOf(q.buggyCode), outputOf(q.fixedCode)];
        check(`${name}: the fixed script behaves differently`, a.all !== b.all || a.status !== b.status, a.all);
        check(`${name}: the fixed script runs`, !b.stopped && !b.err, b.err || b.stopped);
        print(`${name}: buggy`, `${a.all}${a.stopped ? `(stopped: ${a.stopped})` : ""}`);
        print(`${name}: fixed`, b.all);
      });
  });
}

/* ---------------- Exams ---------------- */

if (wanted("exams") && existsSync(join(dir, "exams.ts"))) {
  const { unixExams } = (await import(pathToFileURL(join(dir, "exams.ts")).href)) as { unixExams: UnixExam[] };
  check("exam ids are unique", unique(unixExams.map((e) => e.id)));
  for (const e of unixExams) {
    const parts = e.questions.filter((q) => !q.bonus).flatMap((q) => q.parts);
    same(`${e.id}: total marks`, parts.reduce((s, p) => s + p.marks, 0), e.kind === "past" ? 30 : e.id.startsWith("final") ? 20 : 10);
    check(`${e.id}: no em dashes`, !DASH.test(JSON.stringify(e)));
    e.questions.forEach((q, i) =>
      q.parts.forEach((p: ExamPart, k) => {
        const name = `${e.id} Q${i + 1}.${k + 1}`;
        if (p.kind === "mcq") options(name, p);
        if (p.kind === "command") drill(name, p);
        if (p.kind === "output") scriptOutput(name, p.code, p.answer, p.setup);
        if (p.kind === "script") lab({ setup: p.setup, script: { file: p.file, starter: p.starter, solution: p.solution }, tasks: p.checks, solution: "true" }, name);
        if (p.kind === "written") check(`${name}: key points`, p.points.length > 0 && !!p.answer);
      }),
    );
  }
}

/* ---------------- Command reference ---------------- */

if (wanted("commands") && existsSync(join(dir, "commands.ts"))) {
  const { unixCommands } = (await import(pathToFileURL(join(dir, "commands.ts")).href)) as { unixCommands: UnixCommand[] };
  check("command names are unique", unique(unixCommands.map((c) => c.name)));
  for (const c of unixCommands)
    safe(`command ${c.name}`, () => {
      check(`command ${c.name}: fields`, !!(c.summary && c.syntax && c.example && c.lessons.length));
      const r = run(createMachine({ setup: c.setup, interactive: true, manual: () => "manual" }), c.example);
      check(`command ${c.name}: example runs`, !r.err && !r.stopped, `${c.example}\n${r.err || r.stopped}`);
      print(`${c.name}: ${c.example}`, r.all);
    });
}

console.log(`${count} checks, ${failed} failed (${files.length} modules)`);
process.exit(failed ? 1 : 0);
