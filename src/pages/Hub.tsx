import { Link } from "react-router-dom";
import { ArrowRight, Cpu, FileText, Network, Play, RotateCcw, SquareTerminal } from "lucide-react";
import { courses, instructor } from "../data/courses";
import { asmLessons } from "../data/asm";
import { instructions } from "../data/asm/instructions";
import { interrupts } from "../data/asm/interrupts";
import { dsLessons } from "../data/ds";
import { leetcodeProblems } from "../data/ds/leetcode";
import { twLessons, twTemplates } from "../data/tw";
import { unixLessons } from "../data/unix";
import { unixCommands } from "../data/unix/commands";
import { unixExams } from "../data/unix/exams";
import { courseProgress, useProgress } from "../lib/progress";
import { clearAllStore } from "../lib/storage";
import { GlobalSearch } from "../components/common/GlobalSearch";
import { Badge, ProgressBar } from "../components/common/ui";
import type { CourseMeta } from "../types/content";

const ICONS = { ds: Network, asm: Cpu, tw: FileText, unix: SquareTerminal };
const ACCENT = {
  indigo: "from-indigo-500 to-violet-500",
  amber: "from-amber-500 to-orange-500",
  emerald: "from-emerald-500 to-teal-500",
  sky: "from-sky-500 to-cyan-600",
};
const LESSONS = { ds: dsLessons, asm: asmLessons, tw: twLessons, unix: unixLessons };

function CourseCard({ course }: { course: CourseMeta }) {
  const { state } = useProgress();
  const Icon = ICONS[course.id];
  const lessons = LESSONS[course.id];
  const progress = courseProgress(lessons, state);
  const resume = state.lastVisited[course.id];
  const solved = leetcodeProblems.filter((p) => state.leetcodeSolved[String(p.id)]).length;

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className={`bg-gradient-to-br ${ACCENT[course.accent]} px-6 py-5 text-white`}>
        <div className="flex items-start justify-between">
          <Icon size={30} />
          <span className="rounded-full bg-white/20 px-2.5 py-0.5 font-mono text-xs">{course.code}</span>
        </div>
        <h2 className="mt-3 text-xl font-bold">{course.name}</h2>
        <p className="text-sm text-white/80">
          {course.activity} · {course.creditHours} credit hour{course.creditHours > 1 ? "s" : ""} · {course.clos.length} CSLOs · {course.term ?? instructor.term}
        </p>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div>
          <div className="mb-1.5 flex justify-between text-sm">
            <span className="font-medium">Progress</span>
            <span className="font-mono">{Math.round(progress * 100)}%</span>
          </div>
          <ProgressBar value={progress} accent={course.accent} />
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge>
            {lessons.length} {course.id === "ds" ? "lessons" : "modules"}
          </Badge>
          <Badge>
            {(lessons as { labs: unknown[] }[]).reduce((n, l) => n + l.labs.length, 0)} {course.id === "tw" ? "writing tasks" : course.id === "unix" ? "lab tasks" : "labs"}
          </Badge>
          <Badge>{lessons.length} × 20-pt quizzes</Badge>
          {course.id === "ds" && (
            <Badge tone="green">
              LeetCode {solved}/{leetcodeProblems.length}
            </Badge>
          )}
          {course.id === "asm" && <Badge tone="green">Simulator + {instructions.length + interrupts.length} reference entries</Badge>}
          {course.id === "tw" && <Badge tone="green">Writing studio + {twTemplates.length} templates</Badge>}
          {course.id === "unix" && (
            <>
              <Badge>{unixExams.length} exams</Badge>
              <Badge tone="green">Terminal + {unixCommands.length} commands</Badge>
            </>
          )}
        </div>
        <div className="mt-auto flex gap-2">
          <Link
            to={`/${course.id}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
          >
            Open course <ArrowRight size={16} />
          </Link>
          {resume && resume !== `/${course.id}` && (
            <Link
              to={resume}
              title={`Resume: ${resume}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <Play size={15} /> Resume
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Hub() {
  return (
    <div className="space-y-10">
      <section className="pt-4 text-center">
        <p className="text-sm font-medium tracking-wide text-indigo-600 uppercase dark:text-indigo-400">{instructor.term} · {instructor.university}</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Teaching &amp; Learning Hub</h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-600 dark:text-slate-400">
          {instructor.name} · {instructor.department}, {instructor.faculty}. Interactive lectures in place of slides, plus a self-study space with runnable
          code, a practice terminal, visualizers, labs and quizzes.
        </p>
        <div className="mx-auto mt-6 max-w-2xl">
          <GlobalSearch large />
        </div>
      </section>
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {courses.map((c) => (
          <CourseCard key={c.id} course={c} />
        ))}
      </section>
      <section className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="font-semibold">🎓 Lecture Mode</div>
          <p className="text-slate-600 dark:text-slate-400">Turn it on in the top bar: bigger text, collapsed sidebar, and ← → to step through the blocks of a lesson.</p>
        </div>
        <div>
          <div className="font-semibold">🔒 Answers hidden by default</div>
          <p className="text-slate-600 dark:text-slate-400">Quiz keys, solutions and model answers stay hidden until you click “Reveal”. Ask the class first.</p>
        </div>
        <div>
          <div className="font-semibold">💾 Saved in this browser</div>
          <p className="text-slate-600 dark:text-slate-400">
            Progress, quiz attempts and code drafts are stored locally (no account).{" "}
            <button
              type="button"
              className="inline-flex items-center gap-1 text-rose-600 hover:underline"
              onClick={() => {
                if (window.confirm("Delete all saved progress, quiz attempts and code drafts in this browser?")) clearAllStore();
              }}
            >
              <RotateCcw size={12} /> Reset all
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}
