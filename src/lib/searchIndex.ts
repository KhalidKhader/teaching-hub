// Global search index across lessons, concept cards, labs, quizzes, LeetCode
// problems, 8086 instructions and interrupts, UNIX commands and exams, writing
// templates, cheat-sheet terms and the syllabus schedules of every course.
import { asmLessons } from "../data/asm";
import { directives, instructions } from "../data/asm/instructions";
import { interrupts } from "../data/asm/interrupts";
import { dsLessons } from "../data/ds";
import { leetcodeProblems } from "../data/ds/leetcode";
import { bridgeRows, guardrails } from "../data/ds/pythonBridge";
import { courses } from "../data/courses";
import { twLessons, twTemplates } from "../data/tw";
import { unixLessons } from "../data/unix";
import { unixCommands } from "../data/unix/commands";
import { unixExams } from "../data/unix/exams";

export interface SearchEntry {
  title: string;
  context: string;
  kind: "Lesson" | "Concept" | "Lab" | "Quiz" | "LeetCode" | "Instruction" | "Interrupt" | "Command" | "Drill" | "Exam" | "Template" | "Tool" | "Term" | "Syllabus";
  path: string;
  text: string; // lowercased haystack
}

let cache: SearchEntry[] | null = null;

function build(): SearchEntry[] {
  const out: SearchEntry[] = [];
  const add = (e: Omit<SearchEntry, "text">, extra = "") =>
    out.push({ ...e, title: e.title.replace(/[`]/g, ""), text: `${e.title} ${e.context} ${extra}`.toLowerCase() });

  const lessons = [
    ...dsLessons.map((l) => ({ l, base: "/ds/lesson/", ctx: `DS · Lesson ${l.number}`, name: `L${l.number}`, where: `DS · ${l.chapter} · ${l.weeks}` })),
    ...asmLessons.map((l) => ({ l, base: "/asm/lesson/", ctx: `Assembly · Module ${l.number}`, name: `M${l.number}`, where: `Assembly · ${l.weeks}` })),
    ...twLessons.map((l) => ({ l, base: "/tw/lesson/", ctx: `Writing · Module ${l.number}`, name: `M${l.number}`, where: `Technical Writing · ${l.weeks}` })),
    ...unixLessons.map((l) => ({ l, base: "/unix/lesson/", ctx: `UNIX · ${l.tag}`, name: l.tag, where: `UNIX Lab · ${l.weeks}` })),
  ];
  for (const { l, base: b, ctx, name, where } of lessons) {
    const base = `${b}${l.number}`;
    add({ title: `${name}: ${l.title}`, context: where, kind: "Lesson", path: base }, `${l.subtitle} ${l.objectives.join(" ")}`);
    l.concepts.forEach((c) => add({ title: c.title, context: ctx, kind: "Concept", path: `${base}?tab=lecture` }, c.body));
    l.labs.forEach((lab) => {
      const file = "filename" in lab ? lab.filename : "script" in lab ? lab.script?.file : undefined;
      const tasks = "requirements" in lab ? lab.requirements : lab.tasks.map((t) => (typeof t === "string" ? t : t.text));
      add({ title: file ? `${lab.title} (${file})` : lab.title, context: ctx, kind: "Lab", path: `${base}?tab=labs` }, `${lab.scenario} ${tasks.join(" ")}`);
    });
    l.quiz.forEach((q, i) => add({ title: `Q${i + 1}: ${q.prompt.replace(/[`*]/g, "").slice(0, 80)}`, context: ctx, kind: "Quiz", path: `${base}?tab=quiz` }, q.prompt));
  }
  for (const l of asmLessons) {
    add({ title: `Walkthrough: ${l.walkthrough.title}`, context: `Assembly · Module ${l.number}`, kind: "Concept", path: `/asm/lesson/${l.number}?tab=code` }, l.walkthrough.intro);
    add({ title: `Trace table: ${l.trace.title}`, context: `Assembly · Module ${l.number}`, kind: "Concept", path: `/asm/lesson/${l.number}?tab=trace` }, l.trace.intro);
  }
  for (const l of twLessons) {
    const base = `/tw/lesson/${l.number}`;
    const context = `Writing · Module ${l.number}`;
    add({ title: `Model document: ${l.model.title}`, context, kind: "Concept", path: `${base}?tab=model` });
    l.rewrites.forEach((r) => add({ title: `Rewrite: ${r.title}`, context, kind: "Concept", path: `${base}?tab=rewrites` }));
    l.drills.forEach((d, i) => add({ title: `Drill ${i + 1}: ${("prompt" in d ? d.prompt : "").replace(/[`*]/g, "").slice(0, 90)}`, context, kind: "Drill", path: `${base}?tab=drills` }));
  }
  for (const t of twTemplates)
    add({ title: `${t.name} template`, context: t.use, kind: "Template", path: `/tw/reference?tab=templates&q=${encodeURIComponent(t.name)}` });
  for (const l of unixLessons) {
    const base = `/unix/lesson/${l.number}`;
    const context = `UNIX · ${l.tag}`;
    // No answers here: the list is visible while the answers are hidden.
    l.drills.forEach((d, i) => add({ title: `Drill ${i + 1}: ${d.task.replace(/[`*]/g, "").slice(0, 90)}`, context, kind: "Drill", path: `${base}?tab=drills` }, d.task));
    l.mistakes.forEach((m) => add({ title: m.problem, context: `${context} · common mistake`, kind: "Term", path: `${base}?tab=mistakes` }, `${m.reason} ${m.fix}`));
  }
  for (const c of unixCommands)
    add({ title: c.name, context: `UNIX · ${c.category} · ${c.summary.replace(/`/g, "")}`, kind: "Command", path: `/unix/reference?q=${encodeURIComponent(c.name)}` }, `${c.syntax} ${c.options.map((o) => `${o.flag} ${o.meaning}`).join(" ")}`);
  for (const e of unixExams) add({ title: e.title, context: "UNIX · exam practice", kind: "Exam", path: `/unix/exams/${e.id}` }, `exam final midterm ${e.about}`);
  for (const [title, path, extra] of [
    ["Practice terminal", "/unix/terminal", "bash shell linux ubuntu command line sandbox"],
    ["Vim and Nano trainer", "/unix/lesson/9?tab=visual", "editor vi insert mode save quit"],
    ["Plan for the final exam", "/unix/plan", "study schedule days weak topics"],
    ["Command reference", "/unix/reference", "cheat sheet options"],
  ])
    add({ title, context: "UNIX tool", kind: "Tool", path }, extra);
  for (const [title, path, extra] of [
    ["Writing studio", "/tw/studio", "editor readability passive voice wordy phrases"],
    ["IEEE reference builder", "/tw/reference?tab=ieee", "citation bibliography reference list"],
    ["Phrase bank", "/tw/reference", "wordy informal weak phrases transitions"],
  ])
    add({ title, context: "Writing tool", kind: "Tool", path }, extra);
  for (const i of instructions)
    add({ title: [i.name, ...(i.aliases ?? [])].join(" / "), context: `8086 · ${i.category} · ${i.summary.replace(/`/g, "")}`, kind: "Instruction", path: `/asm/reference?q=${encodeURIComponent(i.name)}` }, i.operands.join(" "));
  for (const d of directives)
    add({ title: d.name, context: `TASM directive · ${d.summary.replace(/`/g, "")}`, kind: "Instruction", path: `/asm/reference?tab=directives&q=${encodeURIComponent(d.name)}` });
  for (const i of interrupts)
    add({ title: `${i.int} ${i.fn}: ${i.title}`, context: i.group, kind: "Interrupt", path: `/asm/reference?tab=interrupts&q=${encodeURIComponent(`${i.int} ${i.fn}`)}` }, [...i.input, ...i.output].join(" "));
  for (const [title, path, extra] of [
    ["8086 Workbench", "/asm/workbench", "simulator emulator editor online tasm run"],
    ["Number System Converter", "/asm/tools", "binary hex hexadecimal decimal two's complement signed"],
    ["Flags & Registers Sandbox", "/asm/tools?tab=flags", "zf cf sf of zero carry sign overflow"],
    ["Physical Address Calculator", "/asm/tools?tab=address", "segment offset"],
    ["Effective Address Calculator", "/asm/tools?tab=modes", "addressing modes base index displacement"],
    ["Pixel Address Calculator", "/asm/tools?tab=pixels", "graphics mode 13h video memory"],
    ["ASCII codes and colors", "/asm/reference?tab=codes", "ascii table color attribute"],
  ])
    add({ title, context: "Assembly tool", kind: "Tool", path }, extra);
  for (const p of leetcodeProblems)
    add({ title: `#${p.id} ${p.title}`, context: `LeetCode · ${p.difficulty} · Lesson ${p.lessons.join("–")}`, kind: "LeetCode", path: `/ds/leetcode?focus=${p.id}` }, p.summary);
  for (const r of bridgeRows)
    add({ title: `${r.concept}: ${r.python}`, context: "Python Bridge cheat sheet", kind: "Term", path: "/ds/cheatsheet" }, `${r.java} ${r.cpp} ${r.note ?? ""}`);
  for (const g of guardrails)
    add({ title: `${g.looksLike} costs ${g.hiddenCost}`, context: "Complexity guardrail", kind: "Term", path: "/ds/cheatsheet" }, `${g.why} ${g.inLabs}`);
  for (const c of courses)
    for (const s of c.schedule)
      add({ title: s.topic, context: `${c.name} · Week ${s.week}`, kind: "Syllabus", path: `/${c.id}?tab=syllabus` }, `${s.material ?? ""} ${s.assignment ?? ""}`);
  return out;
}

/** `course` ("unix") lists the results of the open course first. */
export function search(query: string, limit = 12, course = ""): SearchEntry[] {
  cache ??= build();
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const words = terms.map((t) => new RegExp(`(^|[^a-z0-9])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^a-z0-9])`));
  const scored: { e: SearchEntry; s: number }[] = [];
  for (const e of cache) {
    if (!terms.every((t) => e.text.includes(t))) continue;
    const title = e.title.toLowerCase();
    let s = 0;
    for (const t of terms) s += title.includes(t) ? 10 : 1;
    for (const w of words) if (w.test(title)) s += 4; // "memo" before "memory"
    if (course && e.path.startsWith(`/${course}`)) s += 12;
    if (e.kind === "Lesson") s += 5;
    if (e.kind === "Exam") s += 8;
    // "mov" should list the MOV instruction first.
    if ((e.kind === "Instruction" || e.kind === "Command" || e.kind === "Tool") && title.split(" / ").some((n) => n === query.trim().toLowerCase())) s += 50;
    if (e.kind === "LeetCode" && /^\d+$/.test(query.trim()) && title.startsWith(`#${query.trim()} `)) s += 50;
    scored.push({ e, s });
  }
  return scored.sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.e);
}
