import type { ReactNode } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Calculator,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Cpu,
  FileText,
  Grid3x3,
  PenLine,
  Quote,
  SquareTerminal,
  Trophy,
} from "lucide-react";
import { getCourse } from "../data/courses";
import { asmLessons } from "../data/asm";
import { dsLessons } from "../data/ds";
import { twLessons } from "../data/tw";
import { unixLessons } from "../data/unix";
import { lessonProgress, courseProgress, useProgress } from "../lib/progress";
import { CloMatrix, type CloRow } from "../components/common/CloMatrix";
import { Badge, Card, ProgressBar, Tabs } from "../components/common/ui";
import type { CourseMeta } from "../types/content";

type Tab = "modules" | "clo" | "syllabus";

function SyllabusView({ course }: { course: CourseMeta }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="mb-3 font-semibold">Course information</h3>
          <dl className="grid grid-cols-[8rem_1fr] gap-y-1.5 text-sm">
            <dt className="text-slate-500">Code</dt>
            <dd className="font-mono">{course.code}</dd>
            <dt className="text-slate-500">Activity</dt>
            <dd>{course.activity}</dd>
            <dt className="text-slate-500">Credit hours</dt>
            <dd>{course.creditHours}</dd>
            <dt className="text-slate-500">Prerequisite</dt>
            <dd>{course.prerequisite}</dd>
            <dt className="text-slate-500">Unit</dt>
            <dd>
              {course.department}, {course.faculty}
            </dd>
            <dt className="text-slate-500">Textbook</dt>
            <dd>{course.textbook}</dd>
            {course.reference && (
              <>
                <dt className="text-slate-500">Reference</dt>
                <dd>{course.reference}</dd>
              </>
            )}
          </dl>
        </Card>
        <Card>
          <h3 className="mb-3 font-semibold">Assessment</h3>
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="pb-2">Tool</th>
                <th className="pb-2">Weight</th>
                <th className="pb-2">CSLOs</th>
                <th className="pb-2">Week</th>
              </tr>
            </thead>
            <tbody>
              {course.assessments.map((a) => (
                <tr key={a.tool} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="py-1.5">{a.tool}</td>
                  <td className="py-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-10 font-mono">{a.weight}%</span>
                      <div className="h-1.5 w-20 rounded bg-slate-200 dark:bg-slate-800">
                        <div className="h-full rounded bg-indigo-500" style={{ width: `${a.weight * 2}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="py-1.5 font-mono">{a.clos}</td>
                  <td className="py-1.5">{a.week ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{course.description}</p>
        </Card>
      </div>
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/60">
            <tr className="text-left">
              <th className="px-4 py-2.5">Week</th>
              <th className="px-4 py-2.5">Topic</th>
              <th className="px-4 py-2.5">Study material</th>
              <th className="px-4 py-2.5">Assignment</th>
              <th className="px-4 py-2.5">CSLOs</th>
            </tr>
          </thead>
          <tbody>
            {course.schedule.map((s, i) => (
              <tr key={i} className="border-t border-slate-100 dark:border-slate-800">
                <td className="px-4 py-2 font-mono">{s.week}</td>
                <td className="px-4 py-2">{s.topic}</td>
                <td className="px-4 py-2 text-slate-600 dark:text-slate-400">{s.material ?? ""}</td>
                <td className="px-4 py-2 text-slate-600 dark:text-slate-400">{s.assignment ?? ""}</td>
                <td className="px-4 py-2 font-mono">{s.clos}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

interface CardLesson {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  weeks: string;
  tag?: string;
  clos: { official: string[] };
  labs: { id: string }[];
}

const TONES = {
  indigo: "border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200",
  amber: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200",
  rose: "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200",
};
function ToolLinks({ links }: { links: { to: string; label: string; icon: ReactNode; tone: keyof typeof TONES }[] }) {
  return (
    <div className="flex flex-wrap gap-3">
      {links.map((x) => (
        <Link key={x.to} to={x.to} className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium ${TONES[x.tone]}`}>
          {x.icon} {x.label}
        </Link>
      ))}
    </div>
  );
}

function LessonCards({ base, lessons, labs = "labs", mark = "" }: { base: string; lessons: CardLesson[]; labs?: string; mark?: string }) {
  const { state } = useProgress();
  return lessons.map((l) => {
    const p = lessonProgress(l, state);
    return (
      <Link
        key={l.id}
        to={`${base}/lesson/${l.number}`}
        className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
      >
        <div className="flex items-center justify-between">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 font-mono font-bold text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
            {mark}
            {l.number}
          </span>
          {p.done === p.total && <CheckCircle2 className="text-emerald-500" size={20} />}
        </div>
        <h3 className="mt-3 font-semibold group-hover:text-indigo-700 dark:group-hover:text-indigo-300">{l.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-slate-500">{l.subtitle}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {l.tag && <Badge>{l.tag}</Badge>}
          <Badge>{l.weeks}</Badge>
          {l.clos.official.map((c) => (
            <Badge key={c} tone="indigo">
              {c}
            </Badge>
          ))}
        </div>
        <div className="mt-auto pt-4">
          <ProgressBar value={p.done / p.total} />
          <div className="mt-1 text-xs text-slate-500">
            {p.done}/{p.total} items · {l.labs.length} {labs} · quiz{state.quizBest[l.id] !== undefined ? ` best ${state.quizBest[l.id]}/20` : ""}
          </div>
        </div>
      </Link>
    );
  });
}

export default function CoursePage() {
  const { courseId = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const course = getCourse(courseId);
  const { state } = useProgress();
  if (!course) return <Navigate to="/" replace />;
  const tab = (params.get("tab") as Tab) || "modules";
  const setTab = (t: Tab) => setParams(t === "modules" ? {} : { tab: t }, { replace: true });

  const lessons = { ds: dsLessons, asm: asmLessons, tw: twLessons, unix: unixLessons }[course.id];
  const rows: CloRow[] =
    course.id === "ds"
      ? dsLessons.map((l) => ({ label: `L${l.number}: ${l.title}`, sub: `${l.chapter} · ${l.weeks}`, to: `/ds/lesson/${l.number}`, official: l.clos.official, practiced: l.clos.practiced }))
      : course.id === "asm"
        ? asmLessons.map((l) => ({ label: `M${l.number}: ${l.title}`, sub: l.weeks, to: `/asm/lesson/${l.number}`, official: l.clos.official, practiced: l.clos.practiced }))
        : course.id === "tw"
          ? twLessons.map((l) => ({ label: `M${l.number}: ${l.title}`, sub: l.weeks, to: `/tw/lesson/${l.number}`, official: l.clos.official, practiced: l.clos.practiced }))
          : unixLessons.map((l) => ({ label: `${l.tag}: ${l.title}`, sub: l.weeks, to: `/unix/lesson/${l.number}`, official: l.clos.official, practiced: l.clos.practiced }));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-sm text-slate-500">
            {course.code} · {course.faculty}
          </div>
          <h1 className="text-3xl font-bold tracking-tight">{course.name}</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            {course.activity} · {course.creditHours} credit hour{course.creditHours > 1 ? "s" : ""} · Prerequisite: {course.prerequisite}
          </p>
        </div>
                  <div className="w-64">
            <div className="mb-1 flex justify-between text-sm">
              <span>Course progress</span>
              <span className="font-mono">{Math.round(courseProgress(lessons, state) * 100)}%</span>
            </div>
            <ProgressBar value={courseProgress(lessons, state)} />
          </div>
      </header>

      <Tabs<Tab>
        tabs={[
          { id: "modules", label: course.id === "ds" ? "Lessons" : "Modules", icon: <BookOpen size={16} /> },
          { id: "clo", label: "CLO Coverage", icon: <Grid3x3 size={16} /> },
          { id: "syllabus", label: "Syllabus & Assessment", icon: <ClipboardList size={16} /> },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === "modules" && course.id === "ds" && (
        <>
          <div className="flex flex-wrap gap-3">
            <Link to="/ds/cheatsheet" className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
              <BookOpen size={16} /> Python for Java/C++ Programmers cheat sheet
            </Link>
            <Link to="/ds/leetcode" className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
              <Trophy size={16} /> LeetCode Practice Hub (38 problems)
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <LessonCards base="/ds" lessons={dsLessons.map((l) => ({ ...l, tag: l.chapter }))} />
          </div>
        </>
      )}

      {tab === "modules" && course.id === "asm" && (
        <>
          <ToolLinks
            links={[
              { to: "/asm/workbench", label: "8086 Workbench", icon: <Cpu size={16} />, tone: "indigo" },
              { to: "/asm/reference", label: "Instruction & interrupt reference", icon: <BookMarked size={16} />, tone: "amber" },
              { to: "/asm/tools", label: "Converters & tools", icon: <Calculator size={16} />, tone: "emerald" },
            ]}
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <LessonCards base="/asm" lessons={asmLessons} />
          </div>
          <p className="text-sm text-slate-500">Week 8 is the midterm and week 16 is the final exam.</p>
        </>
      )}

      {tab === "modules" && course.id === "tw" && (
        <>
          <ToolLinks
            links={[
              { to: "/tw/studio", label: "Writing studio", icon: <PenLine size={16} />, tone: "indigo" },
              { to: "/tw/reference", label: "Phrase bank", icon: <BookMarked size={16} />, tone: "amber" },
              { to: "/tw/reference?tab=ieee", label: "IEEE reference builder", icon: <Quote size={16} />, tone: "emerald" },
              { to: "/tw/reference?tab=templates", label: "Templates", icon: <FileText size={16} />, tone: "rose" },
            ]}
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <LessonCards base="/tw" lessons={twLessons} labs="writing tasks" />
          </div>
          <p className="text-sm text-slate-500">The numbers follow the weeks of the syllabus. Week 9 is the midterm and week 16 is the final exam.</p>
        </>
      )}

      {tab === "modules" && course.id === "unix" && (
        <>
          <Link to="/unix/plan" className="flex flex-wrap items-center gap-4 rounded-2xl bg-gradient-to-br from-sky-600 to-indigo-600 px-6 py-5 text-white shadow-sm hover:opacity-95">
            <CalendarCheck size={30} className="shrink-0" />
            <span className="min-w-0 flex-1">
              <b className="block text-lg">Plan for the final exam</b>
              <span className="text-sm text-white/90">Labs 8 to 14 are 75% of the final, the midterm material is 25%. Twelve study days, with a list of your weakest topics.</span>
            </span>
            <ArrowRight className="shrink-0" />
          </Link>
          <ToolLinks
            links={[
              { to: "/unix/terminal", label: "Practice terminal", icon: <SquareTerminal size={16} />, tone: "indigo" },
              { to: "/unix/exams", label: "Practice finals and midterm exams", icon: <ClipboardCheck size={16} />, tone: "rose" },
              { to: "/unix/reference", label: "Command reference", icon: <BookMarked size={16} />, tone: "amber" },
            ]}
          />
          <h2 className="text-xl font-semibold">Final material: Labs 8 to 14</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <LessonCards base="/unix" lessons={unixLessons.filter((l) => l.part === "final")} labs="lab tasks" />
          </div>
          <h2 className="text-xl font-semibold">Short review of the midterm material</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <LessonCards base="/unix" lessons={unixLessons.filter((l) => l.part === "midterm")} labs="lab task" mark="R" />
          </div>
        </>
      )}

      {tab === "clo" && (
        <CloMatrix
          clos={course.clos}
          rows={rows}
          note={course.id === "ds" ? "Official marks follow the syllabus weekly schedule; a lesson spanning several weeks takes the union of their CSLOs." : undefined}
        />
      )}
      {tab === "syllabus" && <SyllabusView course={course} />}
    </div>
  );
}
