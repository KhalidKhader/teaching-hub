// Study plan for the last two weeks before the final exam. A task that leads to
// an exam disappears when the exam is removed from exams.ts.
import { getUnixExam } from "./exams";

export interface PlanTask {
  text: string;
  to: string;
}
export interface PlanDay {
  title: string;
  why: string;
  tasks: PlanTask[];
}

const lesson = (n: number, tab?: string) => `/unix/lesson/${n}${tab ? `?tab=${tab}` : ""}`;

const days: PlanDay[] = [
  {
    title: "Permissions, both halves",
    why: "Lab 8 and Review 4 explain the same topic. Together they cover a part of the final and a part of the midterm material.",
    tasks: [
      { text: "Read Lab 8 and use the permission calculator until you can write 640, 750 and 755 as letters without help", to: lesson(8) },
      { text: "Solve the drills of Lab 8", to: lesson(8, "drills") },
      { text: "Take the quiz of Review 4 (users, groups, permissions)", to: lesson(4, "quiz") },
    ],
  },
  {
    title: "Editors, and how the system works",
    why: "The keys of Nano and Vim are easy marks. The system questions need short, exact definitions.",
    tasks: [
      { text: "Complete the four missions of the editor trainer in Nano and in Vim", to: lesson(9, "visual") },
      { text: "Solve the drills of Lab 9", to: lesson(9, "drills") },
      { text: "Read Review 1 and explain kernel, shell and terminal aloud in one sentence each", to: lesson(1) },
    ],
  },
  {
    title: "Redirection and pipes",
    why: "Almost every task of Labs 11 to 14 uses `>`, `>>`, `2>` or `|`.",
    tasks: [
      { text: "Read Lab 10 and predict every case of the visual before you run it", to: lesson(10) },
      { text: "Run the guided session step by step", to: lesson(10, "session") },
      { text: "Solve the drills of Lab 10", to: lesson(10, "drills") },
    ],
  },
  {
    title: "Text tools, first half",
    why: "Lab 11 has the most commands. Learn first what each tool does with one line of text.",
    tasks: [
      { text: "Read the cards of Lab 11, above all the one about choosing the right tool", to: lesson(11) },
      { text: "Follow the pipelines stage by stage", to: lesson(11, "visual") },
      { text: "Solve the first half of the drills", to: lesson(11, "drills") },
    ],
  },
  {
    title: "Text tools, second half, and paths",
    why: "The exam mixes tools. Write the pipeline stage by stage and look at the output after each stage.",
    tasks: [
      { text: "Solve the rest of the drills of Lab 11 and one lab task", to: lesson(11, "labs") },
      { text: "Read Review 2 and find ten paths in the directory tree", to: lesson(2, "visual") },
      { text: "Solve the drills of Review 2", to: lesson(2, "drills") },
    ],
  },
  {
    title: "Scripts: variables, input, arithmetic",
    why: "Quotes and spaces decide if a script works. Practice them until they are automatic.",
    tasks: [
      { text: "Read Lab 12 and step through its scripts line by line", to: lesson(12, "visual") },
      { text: "Solve the drills of Lab 12", to: lesson(12, "drills") },
      { text: "Write one lab script in the editor and pass all checks", to: lesson(12, "labs") },
    ],
  },
  {
    title: "Scripts: conditions and arguments",
    why: "Tests with `[ ]`, `$1`, `$#` and `case` appear in almost every useful script.",
    tasks: [
      { text: "Read the first half of Lab 13: if, tests, arguments, case", to: lesson(13) },
      { text: "Say true or false at every test in the script stepper", to: lesson(13, "visual") },
      { text: "Solve the first half of the drills", to: lesson(13, "drills") },
    ],
  },
  {
    title: "Scripts: loops and functions, and files",
    why: "Write each loop on paper first, then run it. This shows you at once what you do not know yet.",
    tasks: [
      { text: "Finish Lab 13 and pass one lab task", to: lesson(13, "labs") },
      { text: "Read Review 3 and delete the original file in the links visual", to: lesson(3, "visual") },
      { text: "Take the quizzes of Lab 13 and Review 3", to: lesson(13, "quiz") },
    ],
  },
  {
    title: "Mixed practice",
    why: "In the exam nobody tells you which lab a question belongs to. Lab 14 trains exactly that.",
    tasks: [
      { text: "Read Lab 14: the whole course on a few cards", to: lesson(14) },
      { text: "Do “Practice for Labs 10 to 13” in practice mode", to: "/unix/exams/labs-10-13" },
      { text: "Write down the three topics that cost you the most time", to: "/unix/plan" },
    ],
  },
  {
    title: "The midterm again",
    why: "The midterm material is 25% of the final, and you have the real questions with the official answers.",
    tasks: [
      { text: "Do the midterm exam in practice mode", to: "/unix/exams/mid-2026" },
      { text: "Do the second version of the midterm in exam mode", to: "/unix/exams/mid-2026-b" },
      { text: "Read the review of each question that you missed", to: "/unix" },
    ],
  },
  {
    title: "First practice final",
    why: "Work with the clock and without notes. The mistakes of today are the study list of tomorrow.",
    tasks: [
      { text: "Do Practice final 1 in exam mode", to: "/unix/exams/final-1" },
      { text: "Read the explanation of every part with missing marks", to: "/unix/exams/final-1" },
      { text: "Repeat the drills of your two weakest labs", to: "/unix/plan" },
    ],
  },
  {
    title: "Second practice final, then rest",
    why: "The last day is for confidence, not for new topics.",
    tasks: [
      { text: "Do Practice final 2 in exam mode", to: "/unix/exams/final-2" },
      { text: "Read the mistakes section of each lab once more", to: lesson(14, "mistakes") },
      { text: "Open the command reference and explain every command in one sentence", to: "/unix/reference" },
    ],
  },
];

const available = (t: PlanTask) => !t.to.startsWith("/unix/exams/") || !!getUnixExam(t.to.slice("/unix/exams/".length));
export const planDays = days.map((d) => ({ ...d, tasks: d.tasks.filter(available) }));
