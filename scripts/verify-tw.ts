// Verifies the Technical Writing course.
//
//   npx tsx scripts/verify-tw.ts            # everything
//   npx tsx scripts/verify-tw.ts lesson04   # one module
//
// Checks the structure of every module (quiz, rubrics, sample answers, edits,
// drills, visuals, templates) and tests src/lib/writing.ts, ieee.ts and order.ts.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { analyze, applyFix, countWords, hasPhrase, placeholders, splitRanges, splitSentences, type FlagKind } from "../src/lib/writing";
import { buildReference, formatAuthors, formatName, ordinal, SOURCES, toHtml, toText, type SourceType } from "../src/lib/ieee";
import { isInOrder, shuffledOrder } from "../src/lib/order";
import { informal, polite, vague, wordy } from "../src/data/tw/phrases";
import type { TwLesson, TwTemplate } from "../src/types/content";

const dir = join(import.meta.dirname, "../src/data/tw");
const args = process.argv.slice(2);
const ORDER = "mcq,mcq,mcq,mcq,tf,short,order,bugfix";
let count = 0;
let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  count++;
  if (ok) return;
  failed++;
  console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`);
}
const same = (name: string, actual: unknown, expected: unknown) => check(name, JSON.stringify(actual) === JSON.stringify(expected), `got ${JSON.stringify(actual)}\n      expected ${JSON.stringify(expected)}`);
const load = async (file: string) => (existsSync(join(dir, file)) ? await import(pathToFileURL(join(dir, file)).href) : undefined);
const unique = (list: string[]) => new Set(list).size === list.length;
const within = (i: number, list: unknown[]) => Number.isInteger(i) && i >= 0 && i < list.length;

/* ---------------- Templates ---------------- */

const EXPECTED = "article references email memo cv cover-letter job-description product-description description-challenge readme bug-report report executive-summary proposal senior-project meeting-minutes presentation".split(" ");
const templates: TwTemplate[] = [...((await load("templatesA.ts"))?.templatesA ?? []), ...((await load("templatesB.ts"))?.templatesB ?? [])];
if (!args.length) {
  check("templates: ids are unique", unique(templates.map((t) => t.id)));
  for (const id of EXPECTED) check(`template ${id} exists`, templates.some((t) => t.id === id));
  for (const t of templates) {
    check(`template ${t.id}: name, use and text`, !!(t.name && t.use && t.text));
    check(`template ${t.id}: has [placeholders]`, placeholders(t.text).length > 0);
  }
}

/* ---------------- Modules ---------------- */

const WEEKS = [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15];
const files = readdirSync(dir).filter((f) => /^lesson\d\d\.ts$/.test(f) && (!args.length || args.some((a) => f.startsWith(a))));
if (!args.length) for (const w of WEEKS) check(`module for week ${w} exists`, files.includes(`lesson${String(w).padStart(2, "0")}.ts`));

for (const f of files) {
  const l = (await load(f)).default as TwLesson;
  const n = Number(f.slice(6, 8));
  const at = (what: string) => `${l.id} ${what}`;
  same(at("id"), l.id, `tw-${f.slice(6, 8)}`);
  same(at("number and weeks"), [l.number, l.weeks], [n, `Week ${n}`]);
  same(at("official CSLO"), l.clos.official, [n < 9 ? "CSLO1" : n < 14 ? "CSLO2" : "CSLO3"]);
  check(at("objectives (4-5)"), l.objectives.length >= 4 && l.objectives.length <= 5, `${l.objectives.length}`);
  check(at("concepts (6-8)"), l.concepts.length >= 6 && l.concepts.length <= 8, `${l.concepts.length}`);
  check(at("rewrites (3)"), l.rewrites.length === 3);
  check(at("model document (5-9 parts)"), l.model.parts.length >= 5 && l.model.parts.length <= 9, `${l.model.parts.length}`);
  check(at("activity (4-6 steps)"), l.activity.length >= 4 && l.activity.length <= 6);
  check(at("labs (2)"), l.labs.length === 2);
  for (const kind of ["spot", "rewrite", "match", "order"]) check(at(`has a ${kind} drill`), l.drills.some((d) => d.kind === kind));

  l.rewrites.forEach((r, i) => {
    check(at(`rewrite ${i + 1}: has edits`), r.edits.length >= 3, `${r.edits.length}`);
    for (const e of r.edits) {
      check(at(`rewrite ${i + 1}: "before" is in the weak draft`), !!e.before && r.weak.includes(e.before), JSON.stringify(e.before));
      check(at(`rewrite ${i + 1}: "after" is in the strong version`), !!e.after && r.strong.includes(e.after), JSON.stringify(e.after));
      check(at(`rewrite ${i + 1}: edits have no ** inside`), !/\*\*/.test(e.before + e.after), JSON.stringify([e.before, e.after]));
    }
  });

  l.drills.forEach((d, i) => {
    const drill = at(`drill ${i + 1} (${d.kind})`);
    if (d.kind === "spot") check(`${drill}: wrong part`, d.parts.length > 2 && within(d.wrong, d.parts));
    if (d.kind === "order") check(`${drill}: items`, d.items.length >= 3 && unique(d.items));
    if (d.kind === "match") {
      check(`${drill}: choices are different`, unique(d.choices));
      for (const it of d.items) check(`${drill}: answer`, within(it.answer, d.choices), it.text);
    }
    if (d.kind === "rewrite") {
      if (d.maxWords) {
        check(`${drill}: model has at most ${d.maxWords} words`, countWords(d.model) <= d.maxWords, `${countWords(d.model)}`);
        check(`${drill}: the weak text is over the limit or has another rule`, countWords(d.weak) > d.maxWords || !!(d.avoid?.length || d.include?.length));
      }
      for (const w of d.avoid ?? []) check(`${drill}: model avoids "${w}"`, !hasPhrase(d.model, w));
      for (const w of d.include ?? []) check(`${drill}: model uses "${w}"`, hasPhrase(d.model, w));
    }
  });

  const v = l.visual;
  if (v.kind === "trim")
    v.samples.forEach((s, i) => {
      const ranges = s.cut.map((c) => [s.text.indexOf(c), s.text.indexOf(c) + c.length]).sort((a, b) => a[0] - b[0]);
      for (const c of s.cut) check(at(`trim ${i + 1}: cut is in the text`), !!c && s.text.includes(c), c);
      check(at(`trim ${i + 1}: cuts are whole words and do not overlap`), ranges.every(([a, b], k) => (k === 0 || ranges[k - 1][1] <= a) && ![a, b].some((edge) => /^[\p{L}\p{N}]{2}$/u.test(s.text.slice(Math.max(0, edge - 1), edge + 1)))));
      check(at(`trim ${i + 1}: result is shorter`), countWords(s.result) < countWords(s.text));
    });
  if (v.kind === "slides") for (const p of v.pairs) check(at(`slides: "${p.title}"`), p.weak.length > 1 && p.strong.length > 0 && !!p.visual && !!p.why);
  if (v.kind === "timer") check(at("timer"), v.minutes > 0 && v.parts.length > 1 && v.parts.every((p) => p.share > 0));

  l.labs.forEach((t, i) => {
    const words = countWords(t.model);
    same(at(`task ${i + 1}: id`), t.id, `${l.id}-lab${i + 1}`);
    same(at(`task ${i + 1}: rubric total`), t.rubric.reduce((s, r) => s + r.points, 0), 20);
    check(at(`task ${i + 1}: rubric CSLOs`), t.rubric.every((r) => /^CSLO[123]$/.test(r.clo)));
    check(at(`task ${i + 1}: sample answer has ${t.minWords}-${t.maxWords} words`), words >= t.minWords && words <= t.maxWords, `${words}`);
    const open = placeholders(t.model).map((p) => t.model.slice(p.start, p.end));
    check(at(`task ${i + 1}: sample answer has no placeholders`), !open.length, open.join(" "));
    check(at(`task ${i + 1}: template "${t.template}" exists`), EXPECTED.includes(t.template) && (!templates.length || templates.some((x) => x.id === t.template)));
  });

  same(at("quiz order"), l.quiz.map((q) => q.kind).join(), ORDER);
  for (const [i, q] of [l.check, ...l.quiz].entries()) {
    const name = at(i ? `quiz Q${i}` : "quick check");
    if ("options" in q) check(`${name}: options`, q.options.length === 4 && within(q.answer, q.options) && unique(q.options));
    if (!("kind" in q)) continue;
    if (q.kind === "short") same(`${name}: rubric points`, q.rubric.length, 4);
    if (q.kind === "order") check(`${name}: 4-6 different items`, q.items.length >= 4 && q.items.length <= 6 && unique(q.items));
    if (q.kind === "bugfix") check(`${name}: prose passages`, q.lang === "prose" && !!q.buggyCode && !!q.fixedCode && q.buggyCode !== q.fixedCode);
  }
}

/* ---------------- Library tests ---------------- */

if (!args.length) {
  const cut = (t: string) => splitSentences(t).map((s) => t.slice(s.start, s.end));
  const kinds = (t: string, kind: FlagKind) => analyze(t).flags.filter((f) => f.kind === kind).map((f) => f.text);

  const sentences: [string, string[]][] = [
    ["Dr. Salma met Prof. Ali at 10 a.m. in the lab. They left.", ["Dr. Salma met Prof. Ali at 10 a.m. in the lab.", "They left."]],
    ["We tested version 2.5 of Node.js, e.g. the router. It works!", ["We tested version 2.5 of Node.js, e.g. the router.", "It works!"]],
    ["See https://example.com/a.b?x=1. Then stop.", ["See https://example.com/a.b?x=1.", "Then stop."]],
    ["As shown in Fig. 3, the error fell. See Sec. 2 for details.", ["As shown in Fig. 3, the error fell.", "See Sec. 2 for details."]],
    ["Shannon et al. [1] agree. So do Codd et al. The rest is new.", ["Shannon et al. [1] agree.", "So do Codd et al.", "The rest is new."]],
    ["E. W. Dijkstra wrote it. We chose plan B. We tested it.", ["E. W. Dijkstra wrote it.", "We chose plan B.", "We tested it."]],
    ["It costs 3.50 JD, i.e. less than before. Is it done? No. We need a day.", ["It costs 3.50 JD, i.e. less than before.", "Is it done?", "No.", "We need a day."]],
    ["“Why now?” they asked. Wait... what?", ["“Why now?” they asked.", "Wait... what?"]],
    ["i am sick. i need a new date.", ["i am sick.", "i need a new date."]],
    ["We use Java, C, etc. in the lab. We like C, etc. The end is near.", ["We use Java, C, etc. in the lab.", "We like C, etc.", "The end is near."]],
    ["Subject: Request for a new date\n\nDear Dr. Lina,\n\nI was ill.\n\nRegards,\nAhmad Saleh", ["I was ill."]],
    ["**Test Results**\n- Open the page\n- Click Save. Wait.\n1. Restart the server", ["Open the page", "Click Save.", "Wait.", "Restart the server"]],
    ["The system sends a message to the doctor and the patient\nwhen the visit changes. It works.", ["The system sends a message to the doctor and the patient\nwhen the visit changes.", "It works."]],
    ["**References**\n[1] E. F. Codd, “A relational model of data,” Commun. ACM, vol. 13, no. 6, June 1970.", []],
    ["", []],
  ];
  for (const [text, expected] of sentences) same(`sentences: ${JSON.stringify(text.slice(0, 40))}`, cut(text), expected);

  const passive: [string, string[]][] = [
    ["The test was run by Ali.", ["was run"]],
    ["The page has been carefully tested.", ["been carefully tested"]],
    ["The file was not written and isn't used.", ["was not written", "isn't used"]],
    ["The tool is used to store data.", ["is used"]],
    ["The window was broken by the storm.", ["was broken"]],
    ["The report is based on facts. We are interested. I was tired. The link is broken.", []],
    ["We are used to working late. The light is red. There are a hundred files.", []],
    ["We tested the page and wrote the report.", []],
    ["The file is read-only. This is a written report.", []],
  ];
  for (const [text, expected] of passive) same(`passive: ${text}`, kinds(text, "passive"), expected);

  same("wordy: longest phrase wins", kinds("We won in spite of the fact that it rained.", "wordy"), ["in spite of the fact that"]);
  same("wordy: over a line break", kinds("Restart in\norder to test.", "wordy"), ["in\norder to"]);
  same("informal: curly apostrophe", kinds("I don’t know.", "informal"), ["don’t"]);
  same("phrases: whole words only", analyze("The goodness of U.S. law. Good morning. It is a stuffy, everyday topic.").flags, []);
  same("phrases: links and code are skipped", analyze("Mail very.good@example.com, open https://soon.com/etc. or run `very`.").flags, []);
  same("long sentence: 26 words", [kinds(`${"word ".repeat(24)}end.`, "long").length, kinds(`${"word ".repeat(25)}end.`, "long").length], [0, 1]);
  same("hasPhrase", [hasPhrase("We improve things!", "prove"), hasPhrase("We improve things!", "thing"), hasPhrase("We improve things!", "!"), hasPhrase("Now or never", " now"), hasPhrase("I know", "now")], [false, true, true, true, false]);
  same("placeholders", placeholders("[Your name] a[index] [1] [3, p. 12] [Online] [2-3 lines about it] [x] [First][Last]").length, 4);
  same("words", countWords("- Well-known  tools: 3 - 5 | **bold** & more"), 6);

  const fix = (t: string, i = 0) => {
    const f = analyze(t).flags.filter((x) => x.fix !== undefined)[i];
    const e = applyFix(t, f);
    return t.slice(0, e.start) + e.insert + t.slice(e.end);
  };
  same("fix: keeps the capital letter", fix("In order to test, wait."), "To test, wait.");
  same("fix: delete", fix("Please note that the server is down."), "The server is down.");
  same("fix: delete inside a sentence", fix("Remember, it should be noted that it rains."), "Remember, it rains.");
  same("fix: delete at the end", fix("it is worth mentioning that"), "");

  const a = analyze("One two three. Four five.\n\nSix seven eight nine.\n\n- item one here");
  same("metrics", [a.words, a.sentences, a.average, a.paragraphs], [12, 4, 3, [5, 4]]);
  const marks = [{ start: 2, end: 6 }, { start: 4, end: 8 }];
  same("splitRanges", splitRanges(0, 10, marks).map((r) => [r.start, r.end, r.marks.length]), [[0, 2, 0], [2, 4, 1], [4, 6, 2], [6, 8, 1], [8, 10, 0]]);

  check("phrase bank: size", wordy.length >= 60 && informal.length >= 30 && vague.length >= 15 && polite.length === 5 && polite.every((p) => p.phrases.length >= 6), `${[wordy.length, informal.length, vague.length]}`);
  check("phrase bank: no repeats", unique([...wordy.map((p) => p.from), ...informal.map((p) => p.from), ...vague.map((v) => v.word)].map((s) => s.toLowerCase())));
  for (const p of [...wordy.map((x) => x.from), ...informal.map((x) => x.from), ...vague.map((x) => x.word)]) check(`phrase bank: "${p}" is found`, analyze(`x ${p} x`).flags.some((f) => f.text === p));

  const names: [string, string][] = [
    ["Edsger Wybe Dijkstra", "E. W. Dijkstra"], ["Dijkstra, Edsger W.", "E. W. Dijkstra"], ["E.W. Dijkstra", "E. W. Dijkstra"], ["Ahmad Abu Saleh", "A. Abu Saleh"], ["Jean-Pierre Serre", "J.-P. Serre"],
    ["John Smith Jr.", "J. Smith Jr."], ["van Rossum, Guido", "G. van Rossum"], ["Plato", "Plato"],
  ];
  for (const [raw, expected] of names) same(`name: ${raw}`, formatName(raw), expected);
  same("authors", [formatAuthors("Ali Saleh; Lina Omar"), formatAuthors("Ali Saleh\nLina Omar\nSami Awad"), formatAuthors("A B\nA B\nA B\nA B\nA B\nA B\nA B"), formatAuthors("World Health Organization", true)], ["A. Saleh and L. Omar", "A. Saleh, L. Omar, and S. Awad", "A. B et al.", "World Health Organization"]);
  same("ordinals", ["1", "2", "3", "4", "11", "12", "13", "21", "112", "Rev."].map(ordinal), ["1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "112th", "Rev."]);
  const references: Record<SourceType, string> = {
    book: "B. W. Kernighan and D. M. Ritchie, <i>The C Programming Language</i>, 2nd ed. Englewood Cliffs, NJ, USA: Prentice Hall, 1988.",
    journal: "E. F. Codd, “A relational model of data for large shared data banks,” <i>Commun. ACM</i>, vol. 13, no. 6, pp. 377–387, June 1970, doi: 10.1145/362384.362685.",
    conference: "J. Dean and S. Ghemawat, “MapReduce: Simplified data processing on large clusters,” in <i>Proc. 6th Symp. Operating Syst. Design Implementation (OSDI)</i>, San Francisco, CA, USA, Dec. 2004, pp. 137–150.",
    website: "World Wide Web Consortium. “Web Content Accessibility Guidelines (WCAG) 2.2.” Accessed: Feb. 15, 2027. [Online]. Available: https://www.w3.org/TR/WCAG22/",
    thesis: "R. T. Fielding, “Architectural styles and the design of network-based software architectures,” Ph.D. dissertation, Dept. Inf. Comput. Sci., Univ. California, Irvine, Irvine, CA, USA, 2000.",
    report: "T. Berners-Lee, “Information management: A proposal,” CERN, Geneva, Switzerland, Mar. 1989.",
  };
  for (const [type, expected] of Object.entries(references) as [SourceType, string][]) {
    same(`reference: ${type}`, toHtml(buildReference(type, SOURCES[type].example)), expected);
    check(`reference: ${type} shows what is missing`, SOURCES[type].fields.filter((f) => f.required && !f.options).every((f) => toText(buildReference(type, {})).includes(`[${f.label}]`)));
  }
  same("reference: first edition is not named", toText(buildReference("book", { ...SOURCES.book.example, edition: "1" })).includes("ed."), false);

  for (const items of [["a", "b"], ["a", "b", "c"], ["one", "two", "three", "four", "five"]]) {
    const o = shuffledOrder(items);
    check(`shuffle: ${items.length} items`, o.every((x, i) => x !== i) && [...o].sort().join() === items.map((_, i) => i).join() && o.join() === shuffledOrder(items).join() && !isInOrder(o));
  }
}

console.log(`${count} checks, ${failed} failed (${files.length} modules, ${templates.length} templates)`);
process.exit(failed ? 1 : 0);
