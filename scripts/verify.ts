// Verifies course content by running every Python solution locally.
//
//   npx tsx scripts/verify.ts                       # everything
//   npx tsx scripts/verify.ts lesson08 lesson09     # only these data files
//   npx tsx scripts/verify.ts leetcode/linear       # a LeetCode group
//
// Checks: quiz shape (8 questions in the blueprint order), lab solutions pass
// their tests, solutions avoid forbidden shortcuts, starter code compiles,
// live demos run, and trace answers equal the real program output.

import { readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { TEST_HARNESS, LEETCODE_PRELUDE } from "../src/lib/pyHarness";
import type { Lesson, LeetCodeProblem } from "../src/types/content";

const root = resolve(import.meta.dirname, "..");
const dsDir = join(root, "src/data/ds");

function allFiles(): string[] {
  const lessons = readdirSync(dsDir).filter((f) => /^lesson\d\d\.ts$/.test(f)).map((f) => join(dsDir, f));
  const lc = readdirSync(join(dsDir, "leetcode"))
    .filter((f) => f.endsWith(".ts") && f !== "index.ts")
    .map((f) => join(dsDir, "leetcode", f));
  return [...lessons, ...lc];
}

const args = process.argv.slice(2);
const files = args.length
  ? args.map((a) => join(dsDir, a.endsWith(".ts") ? a : a + ".ts"))
  : allFiles();

type Case =
  | { id: string; kind: "lab" | "leetcode"; code: string; tests: string; starter: string; forbidden: string[]; prelude: string }
  | { id: string; kind: "run"; code: string }
  | { id: string; kind: "trace"; code: string; expected: string }
  | { id: string; kind: "compile"; code: string; strict: boolean };

const cases: Case[] = [];
const problems: string[] = [];
const ORDER = ["mcq", "mcq", "mcq", "mcq", "tf", "short", "trace", "bugfix"];

for (const file of files) {
  const mod = await import(pathToFileURL(file).href);
  const data = mod.default;
  if (Array.isArray(data)) {
    for (const p of data as LeetCodeProblem[]) {
      const id = `lc-${p.id}`;
      if (!p.hints || p.hints.length !== 2) problems.push(`${id}: needs exactly 2 hints`);
      cases.push({ id, kind: "leetcode", code: p.solutionCode, tests: p.tests, starter: p.starterCode, forbidden: [], prelude: LEETCODE_PRELUDE });
    }
  } else {
    const l = data as Lesson;
    const kinds = l.quiz.map((q) => q.kind).join(",");
    if (kinds !== ORDER.join(",")) problems.push(`${l.id}: quiz order is [${kinds}], expected [${ORDER.join(",")}]`);
    if (l.labs.length < 1) problems.push(`${l.id}: no labs`);
    for (const q of l.quiz) {
      if ((q.kind === "mcq" || q.kind === "bugfix") && (q.answer < 0 || q.answer >= q.options.length))
        problems.push(`${l.id}: answer index out of range in "${q.prompt.slice(0, 40)}"`);
    }
    if (l.check.answer < 0 || l.check.answer >= l.check.options.length) problems.push(`${l.id}: quick check answer out of range`);
    cases.push({ id: `${l.id}-demo`, kind: "run", code: l.demo.starterCode });
    l.labs.forEach((lab) =>
      cases.push({
        id: lab.id,
        kind: "lab",
        code: lab.solutionCode,
        tests: lab.tests,
        starter: lab.starterCode,
        forbidden: (lab.forbidden ?? []).map((f) => f.pattern),
        prelude: "",
      }),
    );
    l.quiz.forEach((q, i) => {
      if (q.kind === "trace" && q.runnable !== false) cases.push({ id: `${l.id}-q${i + 1}`, kind: "trace", code: q.code, expected: q.answer });
      if (q.kind === "bugfix") cases.push({ id: `${l.id}-q${i + 1}-fixed`, kind: "compile", code: q.fixedCode, strict: true });
    });
    l.concepts.forEach((c, i) => {
      if (c.code && (c.lang ?? "python") === "python") cases.push({ id: `${l.id}-concept${i + 1}`, kind: "compile", code: c.code, strict: false });
    });
  }
}

const outDir = join(root, "scripts/.out");
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, `cases-${process.pid}.json`);
writeFileSync(outFile, JSON.stringify({ harness: TEST_HARNESS, cases }, null, 1));

for (const p of problems) console.log(`STRUCTURE  ${p}`);
const py = spawnSync("python3", ["-I", join(root, "scripts/verify_python.py"), outFile], { stdio: "inherit" });
process.exit(problems.length || py.status ? 1 : 0);
