// Shared content model for every course in the hub.
// Data files under src/data/ must stay free of React imports so that
// scripts/verify.ts can load them in Node and test every Python solution.

export type CourseId = "ds" | "asm" | "tw" | "unix";

export interface Clo {
  id: string; // "CSLO1"
  verb: string; // "Describe"
  text: string; // rest of the outcome sentence
}

export interface Assessment {
  tool: string;
  weight: number; // percent
  clos: string; // as printed in the syllabus, e.g. "1,2"
  week?: string;
}

export interface ScheduleRow {
  week: string;
  topic: string;
  material?: string;
  assignment?: string;
  clos: string;
}

export interface CourseMeta {
  id: CourseId;
  code: string;
  name: string;
  short: string;
  faculty: string;
  department: string;
  activity: string;
  creditHours: number;
  prerequisite: string;
  description: string;
  clos: Clo[];
  assessments: Assessment[];
  schedule: ScheduleRow[];
  textbook: string;
  reference?: string;
  /** Term shown on the course card when it differs from the hub's own term. */
  term?: string;
  /** Tailwind color family used for accents. */
  accent: "indigo" | "amber" | "emerald" | "sky";
}

/* ------------------------------------------------------------------ */
/* Lecture content                                                     */
/* ------------------------------------------------------------------ */

/** "prose" is running text: it wraps and has no line numbers. */
export type CodeLang = "python" | "java" | "cpp" | "asm" | "bash" | "text" | "prose";

export interface Callout {
  tone: "info" | "warn" | "tip";
  text: string; // light markdown
}

/**
 * One projector-friendly card. `body` uses light markdown:
 * paragraphs, "- " bullets, "1. " numbered lists, `code`, **bold**, *italic*,
 * and simple pipe tables (| a | b |).
 */
export interface ConceptCard {
  title: string;
  body: string;
  code?: string;
  lang?: CodeLang;
  /** Assembly only: the code is an excerpt that does not assemble on its own. */
  fragment?: boolean;
  callout?: Callout;
  /**
   * UNIX only: Bash that prepares the files of a transcript. A "text" code block
   * with "$ command" lines is a transcript; verify-unix.ts runs it and compares.
   */
  setup?: string;
}

export type VisualizerKey =
  | "adt-toggle"
  | "stack"
  | "circular-queue"
  | "linked-list"
  | "array-vs-linked"
  | "sorted-array-list"
  | "dual-pointer"
  | "doubly-linked"
  | "recursion"
  | "search-stepper"
  | "hash-table"
  | "bst";

/** Forbidden shortcut a from-scratch ADT lab must not use. */
export interface ForbiddenPattern {
  /** Plain substring matched against the student's code (comments stripped). */
  pattern: string;
  message: string;
}

export interface LiveDemo {
  title: string;
  intro: string;
  /** Runnable Python shown in the editor. Must run cleanly as-is. */
  starterCode: string;
  /** Guided classroom activity, one step per entry (light markdown). */
  activity: string[];
}

export interface QuickCheck {
  question: string;
  code?: string;
  options: string[];
  answer: number; // index into options
  explanation: string;
  lang?: CodeLang;
  proof?: AsmProof;
}

export interface Lab {
  id: string; // "ds-08-lab1"
  filename: string; // "reverse_doubly_ll.py"
  title: string;
  scenario: string; // light markdown
  tasks: string[]; // light markdown, one per requirement
  starterCode: string;
  /**
   * Test code run after the student's code in the same namespace.
   * Use the harness helpers:
   *   check("name", lambda: expr)                 -> passes if result is True/None
   *   check("name", lambda: actual, expected)     -> passes if actual == expected
   *   check_raises("name", lambda: call(), ValueError)
   */
  tests: string;
  solutionCode: string;
  forbidden?: ForbiddenPattern[];
}

/** What an 8086 program must do. Checked on the simulator. */
export interface AsmExpect {
  /** Exact printed text, ignoring CR and trailing blank space. */
  output?: string;
  contains?: string;
  /** Final registers or flags, e.g. { AX: 0x1234, ZF: 1 }. */
  regs?: Record<string, number>;
  /** Final contents of variables, element by element (unsigned). */
  vars?: Record<string, number[]>;
  /** [x, y, color] in mode 13h. */
  pixels?: [number, number, number][];
  /** [row, column, text] on the 80x25 text screen. */
  screen?: [number, number, string][];
  /** Current video mode at the end: 3 or 0x13. */
  mode?: number;
}

/** A program that proves the answer of a question. Not shown to students. */
export interface AsmProof {
  code: string;
  input?: string;
  expect: AsmExpect;
}

/* Quiz: 8 questions, 20 points. Points come from the question kind:
   mcq 2 (x4) + tf 2 + short 4 + trace 3 + bugfix 3 = 20.
   Technical Writing has "order" 3 in place of "trace". */

interface QBase {
  prompt: string; // light markdown
  code?: string;
  lang?: CodeLang;
  proof?: AsmProof;
}

export interface McqQuestion extends QBase {
  kind: "mcq";
  options: string[];
  answer: number;
  explanation: string;
}

export interface TrueFalseQuestion extends QBase {
  kind: "tf";
  answer: boolean;
  explanation: string; // concise justification
}

export interface ShortQuestion extends QBase {
  kind: "short";
  modelAnswer: string; // light markdown
  rubric: string[]; // key points the answer must mention
}

export interface TraceQuestion extends QBase {
  kind: "trace";
  code: string;
  /** Exact printed output (lines separated by \n). Verified by running `code`. */
  answer: string;
  explanation: string;
  /** Set false only if `code` is not runnable standalone Python. */
  runnable?: boolean;
  /**
   * Assembly only: ask for final values instead of printed output. The answer
   * then has one "NAME=value" line per entry: 16-bit registers and words as
   * 4 hex digits + h, bytes as 2 hex digits + h, flags as 0 or 1.
   */
  watch?: string[];
  /** Assembly only: characters typed by the user ("\n" = Enter). */
  input?: string;
}

export interface BugFixQuestion extends QBase {
  kind: "bugfix";
  buggyCode: string;
  fixedCode: string;
  options: string[]; // candidate diagnoses
  answer: number;
  explanation: string;
}

/** Technical Writing: put the items in the right order. */
export interface OrderQuestion extends QBase {
  kind: "order";
  /** Written in the correct order; the app shuffles them. */
  items: string[];
  explanation: string;
}

export type QuizQuestion =
  | OrderQuestion
  | McqQuestion
  | TrueFalseQuestion
  | ShortQuestion
  | TraceQuestion
  | BugFixQuestion;

export const QUIZ_POINTS: Record<QuizQuestion["kind"], number> = {
  mcq: 2,
  tf: 2,
  short: 4,
  trace: 3,
  order: 3,
  bugfix: 3,
};

export interface Lesson {
  id: string; // "ds-01"
  number: number;
  title: string;
  subtitle: string;
  chapter: string; // "Ch. 2"
  weeks: string; // "Week 1"
  clos: {
    official: string[]; // from the syllabus schedule
    practiced: string[]; // additional outcomes exercised in this lesson
  };
  objectives: string[];
  concepts: ConceptCard[];
  visualizer: VisualizerKey;
  visualizerIntro: string;
  demo: LiveDemo;
  check: QuickCheck;
  labs: Lab[];
  /** Exactly 8: mcq, mcq, mcq, mcq, tf, short, trace, bugfix. */
  quiz: QuizQuestion[];
  leetcode: number[];
}

/* ------------------------------------------------------------------ */
/* LeetCode practice                                                   */
/* ------------------------------------------------------------------ */

export interface LeetCodeProblem {
  id: number;
  title: string;
  slug: string; // leetcode.com/problems/<slug>/
  difficulty: "Easy" | "Medium" | "Hard";
  lessons: number[];
  /** Short restatement in our own words (not the LeetCode text). */
  summary: string;
  hints: [string, string];
  starterCode: string;
  solutionCode: string;
  /** Same harness as Lab.tests. ListNode/TreeNode helpers are preloaded. */
  tests: string;
  complexity: { time: string; space: string; explanation: string };
}

/* ------------------------------------------------------------------ */
/* Assembly modules                                                    */
/* ------------------------------------------------------------------ */

export type AsmFocus = "registers" | "stack" | "memory" | "screen";

export type AsmVisual =
  | { kind: "cpu" }
  | { kind: "segments" }
  | { kind: "flags" }
  | { kind: "ascii-in" }
  | { kind: "ascii-out" }
  | { kind: "addressing" }
  | { kind: "pixels" }
  /** Steps through `code` on the simulator, showing only the listed panels. */
  | { kind: "stepper"; code: string; focus: AsmFocus[]; input?: string };

export interface AsmWalkthrough {
  title: string;
  intro: string;
  filename: string; // "HELLO.ASM"
  code: string;
  /** Line-by-line explanation; `lines` is an inclusive 1-based range. */
  notes: { lines: [number, number]; text: string }[];
  input?: string;
  expect: AsmExpect;
  /** Guided classroom activity, one step per entry. */
  activity: string[];
}

/** Students predict the cells; the values come from running `code`. */
export interface AsmTrace {
  title: string;
  intro: string;
  code: string;
  input?: string;
  /** Registers, flags or variable names shown as columns. */
  watch: string[];
}

export interface AsmLabTest extends AsmExpect {
  name: string;
  input?: string;
  /** Values stored into variables before the run, so results can't be hard-coded. */
  set?: Record<string, number[]>;
}

export interface AsmLab {
  id: string; // "asm-01-lab1"
  filename: string;
  title: string;
  scenario: string;
  tasks: string[];
  hints: string[];
  starterCode: string;
  solutionCode: string;
  tests: AsmLabTest[];
  /** Plain text that must appear in the code (comments removed, upper case). */
  mustUse?: ForbiddenPattern[];
  forbidden?: ForbiddenPattern[];
}

export interface AsmLesson {
  id: string; // "asm-01"
  number: number;
  title: string;
  subtitle: string;
  weeks: string; // "Week 1"
  clos: { official: string[]; practiced: string[] };
  objectives: string[];
  concepts: ConceptCard[];
  visual: AsmVisual;
  visualIntro: string;
  walkthrough: AsmWalkthrough;
  trace: AsmTrace;
  check: QuickCheck;
  labs: AsmLab[];
  /** Exactly 8: mcq, mcq, mcq, mcq, tf, short, trace, bugfix. */
  quiz: QuizQuestion[];
}

/* ------------------------------------------------------------------ */
/* UNIX Lab                                                            */
/* ------------------------------------------------------------------ */
/* Every `setup`, `cmd`, `answer`, `check` and script below is real Bash. It runs
   in the hub's terminal simulator (src/lib/shell) as user "student", starting
   in /home/student. scripts/verify-unix.ts runs all of it, and compares it with
   real Bash and GNU tools when they are available. */

export type UnixVisual =
  | { kind: "layers" }
  | { kind: "tree" }
  | { kind: "links" }
  | { kind: "chmod" }
  | { kind: "umask" }
  | { kind: "vim" }
  | { kind: "streams" }
  /** Shows the text after every stage of a pipeline. */
  | { kind: "pipeline"; setup: string; examples: { label: string; cmd: string }[] }
  /** Steps through a script line by line with its variables. */
  | { kind: "script"; examples: { label: string; code: string; setup?: string; args?: string[]; input?: string }[] };

/** A guided terminal session. Outputs come from running the commands. */
export interface UnixSession {
  title: string;
  intro: string;
  setup?: string;
  steps: {
    cmd: string;
    /** What the command does and what to notice in its output. */
    note: string;
    /** Text typed by the user while the command runs. */
    input?: string;
  }[];
  /** Guided classroom activity, one step per entry. */
  activity: string[];
}

/** "Write one command" practice, graded by running it. */
export interface UnixDrill {
  task: string;
  setup?: string;
  /** Model answer. The student's command must leave the same files and print the same text. */
  answer: string;
  /** Other accepted ways, shown with the answer. Must give the same result. */
  also?: string[];
  /** Regular expressions the command must match, e.g. when the task asks for a relative path. */
  must?: { pattern: string; message: string }[];
  /** Do not compare what is printed, only the files that result. */
  ignoreOutput?: boolean;
  /** Text typed by the user while the command runs. */
  input?: string;
  why: string;
}

export interface UnixTask {
  text: string;
  /** Bash run in a copy of the finished home directory; exit status 0 = done. */
  check: string;
}

export interface UnixLab {
  id: string; // "unix-08-lab1"
  title: string;
  scenario: string;
  setup?: string;
  /** Script the student writes in the editor pane, relative to the home directory. */
  script?: { file: string; starter: string; solution: string };
  tasks: UnixTask[];
  hints: string[];
  /** Commands that complete every task (run after the solution script is saved). */
  solution: string;
}

export interface UnixLesson {
  id: string; // "unix-08", reviews "unix-r1"
  number: number; // lab number in the course manual; reviews use 1-4
  tag: string; // "Lab 8" or "Review 1"
  part: "final" | "midterm";
  title: string;
  subtitle: string;
  weeks: string;
  clos: { official: string[]; practiced: string[] };
  objectives: string[];
  concepts: ConceptCard[];
  visual: UnixVisual;
  visualIntro: string;
  session: UnixSession;
  /** Problem, reason, fix. */
  mistakes: { problem: string; reason: string; fix: string }[];
  drills: UnixDrill[];
  check: QuickCheck;
  labs: UnixLab[];
  /** Exactly 8: mcq, mcq, mcq, mcq, tf, short, trace, bugfix. */
  quiz: QuizQuestion[];
}

export interface UnixCommand {
  name: string; // "grep"
  category: string;
  summary: string;
  syntax: string;
  options: { flag: string; meaning: string }[];
  example: string;
  setup?: string;
  note?: string;
  lessons: number[];
}

/* Exams */

export type ExamPart = { marks: number; prompt: string } & (
  | { kind: "mcq"; options: string[]; answer: number; explanation: string }
  /** Self-graded against the key points. */
  | { kind: "written"; answer: string; points: string[] }
  /** Graded by running it, like a drill. */
  | ({ kind: "command" } & Omit<UnixDrill, "task">)
  /** A script, graded with checks like a lab. */
  | { kind: "script"; file: string; starter: string; solution: string; setup?: string; checks: UnixTask[] }
  /** Predict the exact output of a script. */
  | { kind: "output"; code: string; setup?: string; answer: string; explanation: string }
);

export interface ExamQuestion {
  title: string;
  intro?: string;
  /** Terminal text or file shown above the parts. */
  terminal?: string;
  bonus?: boolean;
  parts: ExamPart[];
}

export interface UnixExam {
  id: string; // "mid-2026"
  title: string;
  kind: "past" | "practice";
  about: string;
  minutes: number;
  questions: ExamQuestion[];
}

/* ------------------------------------------------------------------ */
/* Technical Writing                                                   */
/* ------------------------------------------------------------------ */

export type EditReason = "Clarity" | "Conciseness" | "Tone" | "Structure" | "Accuracy" | "Grammar" | "Audience" | "Evidence";

/** Weak draft next to a strong version, with the reason for every edit. */
export interface Rewrite {
  title: string;
  context: string; // who writes to whom, and why
  weak: string; // light markdown
  strong: string; // light markdown
  edits: { reason: EditReason; before: string; after: string; why: string }[];
}

/** A complete model document with a note beside each part. */
export interface ModelDocument {
  title: string;
  intro: string;
  parts: { label: string; text: string; note: string }[];
}

export type TwDrill =
  /** One part of the sentence is faulty: the student clicks it. */
  | { kind: "spot"; prompt: string; parts: string[]; wrong: number; fixed: string; why: string }
  /** The student rewrites a text. Limits are checked in the browser. */
  | { kind: "rewrite"; prompt: string; weak: string; model: string; points: string[]; maxWords?: number; avoid?: string[]; include?: string[] }
  /** Match every item with one of the choices (audience, tone, section, …). */
  | { kind: "match"; prompt: string; choices: string[]; items: { text: string; answer: number; why: string }[] }
  /** Put the items in order. Written in the correct order. */
  | { kind: "order"; prompt: string; items: string[]; why: string };

export type TwVisual =
  /** Sentence surgery: remove word groups and watch the count. */
  | { kind: "trim"; samples: { text: string; cut: string[]; result: string }[] }
  /** Document map: click a part to see its job, content and a mistake. */
  | { kind: "anatomy"; document: string; parts: { name: string; job: string; example: string; mistake: string }[] }
  /** Same message for different readers. */
  | { kind: "audience"; fact: string; versions: { reader: string; needs: string; text: string }[] }
  | { kind: "ieee" }
  /** Slide before and after. */
  | { kind: "slides"; pairs: { title: string; weak: string[]; strong: string[]; visual: string; why: string }[] }
  /** Speaking time per part of a talk. */
  | { kind: "timer"; minutes: number; parts: { name: string; share: number; tip: string }[] };

/** Writing assignment for the studio; counts as a lab in the progress. */
export interface TwTask {
  id: string; // "tw-04-lab1"
  title: string;
  scenario: string;
  requirements: string[];
  template: string; // id in templates.ts
  minWords: number;
  maxWords: number;
  /** Self-check and peer review; points add up to 20. */
  rubric: { text: string; points: number; clo: string }[];
  model: string; // complete sample answer, light markdown
}

export interface TwLesson {
  id: string; // "tw-01"
  number: number; // syllabus week
  title: string;
  subtitle: string;
  weeks: string;
  clos: { official: string[]; practiced: string[] };
  objectives: string[];
  concepts: ConceptCard[];
  visual: TwVisual;
  visualIntro: string;
  rewrites: Rewrite[];
  model: ModelDocument;
  /** In-class activity, one step per entry. */
  activity: string[];
  drills: TwDrill[];
  check: QuickCheck;
  labs: TwTask[];
  /** Exactly 8: mcq, mcq, mcq, mcq, tf, short, order, bugfix (weak passage). */
  quiz: QuizQuestion[];
}

export interface TwTemplate {
  id: string; // "email"
  name: string;
  use: string;
  text: string; // plain text / markdown with [placeholders]
}
