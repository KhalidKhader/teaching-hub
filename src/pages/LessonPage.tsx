import { Suspense } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import {
  BookOpen,
  CheckCircle2,
  Code2,
  FlaskConical,
  GraduationCap,
  Loader2,
  MonitorPlay,
  ShieldAlert,
  Target,
  Trophy,
} from "lucide-react";
import type { Lab, Lesson } from "../types/content";
import { dsLessons, getLesson } from "../data/ds";
import { getProblem } from "../data/ds/leetcode";
import { visualizers } from "../components/ds-visualizers";
import { useSettings } from "../context/SettingsContext";
import { useProgress } from "../lib/progress";
import { Markdown, InlineMd } from "../components/common/Markdown";
import { CodeBlock } from "../components/common/CodeBlock";
import { Reveal } from "../components/common/Reveal";
import { Badge, Callout, Card, Tabs } from "../components/common/ui";
import { PythonEditor } from "../components/PythonEditor";
import { QuickCheck, QuizPanel } from "../components/QuizPanel";
import { LeetCodeCard } from "../components/LeetCodeHub";
import { ConceptCardView, LectureTab, LectureView, LessonHeader, Overview, type Step } from "../components/lesson/LessonParts";
import { PythonBridgeSheet } from "./CheatSheetPage";

type Tab = "lecture" | "bridge" | "visual" | "code" | "labs" | "quiz" | "practice";

/* ---------------- building blocks ---------------- */

function VisualizerView({ lesson }: { lesson: Lesson }) {
  const Viz = visualizers[lesson.visualizer];
  return (
    <div className="space-y-4">
      <p className="text-slate-600 dark:text-slate-400">
        <InlineMd text={lesson.visualizerIntro} />
      </p>
      <Suspense
        fallback={
          <div className="flex items-center gap-2 p-8 text-slate-500">
            <Loader2 className="animate-spin" size={18} /> Loading visualizer…
          </div>
        }
      >
        <Viz />
      </Suspense>
    </div>
  );
}

function DemoView({ lesson }: { lesson: Lesson }) {
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_22rem]">
      <div className="min-w-0 space-y-3">
        <p className="text-slate-600 dark:text-slate-400">
          <InlineMd text={lesson.demo.intro} />
        </p>
        <PythonEditor storageKey={`${lesson.id}-demo`} filename="demo.py" starterCode={lesson.demo.starterCode} height="26rem" />
      </div>
      <Card className="h-fit">
        <h3 className="mb-3 flex items-center gap-2 font-semibold">
          <GraduationCap size={18} /> Guided classroom activity
        </h3>
        <ol className="space-y-3">
          {lesson.demo.activity.map((a, i) => (
            <li key={i} className="flex gap-3 text-sm">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
                {i + 1}
              </span>
              <div className="min-w-0">
                <InlineMd text={a} />
              </div>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}

function LabView({ lab, index }: { lab: Lab; index: number }) {
  const { state, setLabPassed } = useProgress();
  const passed = !!state.labsPassed[lab.id];
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-lg bg-emerald-600 px-2 py-0.5 text-sm font-bold text-white">Lab {index + 1}</span>
        <h3 className="text-xl font-semibold">{lab.title}</h3>
        <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-sm dark:bg-slate-800">{lab.filename}</code>
        {passed && (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-600">
            <CheckCircle2 size={16} /> All tests passed
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <Markdown text={lab.scenario} />
        </Card>
        <Card>
          <h4 className="mb-2 flex items-center gap-2 font-semibold">
            <Target size={16} /> Requirements
          </h4>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm">
            {lab.tasks.map((t, i) => (
              <li key={i}>
                <InlineMd text={t} />
              </li>
            ))}
          </ol>
        </Card>
      </div>
      {lab.forbidden && lab.forbidden.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          <ShieldAlert size={16} className="shrink-0" />
          <span className="font-semibold">From scratch. Do not use:</span>
          {lab.forbidden.map((f) => (
            <code key={f.pattern} title={f.message} className="rounded bg-amber-100 px-1.5 font-mono text-xs dark:bg-amber-900/60">
              {f.pattern}
            </code>
          ))}
        </div>
      )}
      <PythonEditor
        storageKey={lab.id}
        filename={lab.filename}
        starterCode={lab.starterCode}
        tests={lab.tests}
        forbidden={lab.forbidden}
        onAllPassed={() => setLabPassed(lab.id)}
        height="28rem"
      />
      <details className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm dark:border-slate-800 dark:bg-slate-900">
        <summary className="cursor-pointer font-medium text-slate-600 dark:text-slate-300">Show the test cases ({lab.tests.split("\n").filter((l) => l.trim().startsWith("check")).length} checks)</summary>
        <CodeBlock code={lab.tests} title="tests.py" className="mt-2" />
      </details>
      <Reveal label="Reveal reference solution">
        <CodeBlock code={lab.solutionCode} title={`${lab.filename} (reference)`} />
      </Reveal>
    </section>
  );
}

function PracticeView({ lesson }: { lesson: Lesson }) {
  const problems = lesson.leetcode.map(getProblem).filter((p) => p !== undefined);
  if (!problems.length)
    return (
      <Callout tone="info">
        No LeetCode problems are mapped to this lesson. Review the <Link className="font-semibold underline" to="/ds/cheatsheet">Python Bridge cheat sheet</Link> and
        complete both labs. LeetCode practice starts in Lesson 2 (Stacks).
      </Callout>
    );
  return (
    <div className="space-y-3">
      {problems.map((p, i) => (
        <LeetCodeCard key={p.id} problem={p} defaultOpen={i === 0} />
      ))}
      <Link to="/ds/leetcode" className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">
        <Trophy size={15} /> Open the full LeetCode Practice Hub
      </Link>
    </div>
  );
}

/* ---------------- lecture mode ---------------- */

function buildSteps(lesson: Lesson): Step[] {
  const steps: Step[] = [{ id: "overview", label: "Objectives & CSLOs", kind: "overview", render: () => <Overview lesson={lesson} kicker={`Lesson ${lesson.number} · ${lesson.chapter} · ${lesson.weeks}`} /> }];
  if (lesson.number === 1) steps.push({ id: "bridge", label: "Python for Java/C++ Programmers", kind: "bridge", render: () => <PythonBridgeSheet /> });
  lesson.concepts.forEach((c, i) => steps.push({ id: `c${i}`, label: c.title.replace(/[`*]/g, ""), kind: "concept", render: () => <ConceptCardView card={c} big /> }));
  steps.push({ id: "visual", label: "Interactive visualizer", kind: "visual", render: () => <VisualizerView lesson={lesson} /> });
  steps.push({ id: "code", label: lesson.demo.title, kind: "code", render: () => <DemoView lesson={lesson} /> });
  steps.push({
    id: "check",
    label: "Quick check",
    kind: "check",
    render: () => (
      <Card className="p-8 text-lg">
        <QuickCheck check={lesson.check} />
      </Card>
    ),
  });
  lesson.labs.forEach((lab, i) => steps.push({ id: lab.id, label: lab.title, kind: "lab", render: () => <LabView lab={lab} index={i} /> }));
  steps.push({
    id: "quiz",
    label: "20-point knowledge check",
    kind: "quiz",
    render: () => <QuizPanel lessonId={lesson.id} questions={lesson.quiz} />,
  });
  steps.push({ id: "practice", label: "LeetCode practice", kind: "practice", render: () => <PracticeView lesson={lesson} /> });
  return steps;
}

/* ---------------- page ---------------- */

export default function LessonPage() {
  const { n = "1" } = useParams();
  const lesson = getLesson(Number(n));
  const [params, setParams] = useSearchParams();
  const { lectureMode } = useSettings();
  const { state } = useProgress();
  if (!lesson) return <Navigate to="/ds" replace />;

  const tab = (params.get("tab") as Tab) || "lecture";
  const setTab = (t: Tab) => setParams(t === "lecture" ? {} : { tab: t }, { replace: true });

  const tabs: { id: Tab; label: string; icon: React.ReactNode; badge?: React.ReactNode }[] = [
    { id: "lecture", label: "Lecture", icon: <BookOpen size={16} /> },
    ...(lesson.number === 1 ? [{ id: "bridge" as Tab, label: "Python Bridge", icon: <Code2 size={16} /> }] : []),
    { id: "visual", label: "Visualizer", icon: <MonitorPlay size={16} /> },
    { id: "code", label: "Live Code", icon: <Code2 size={16} /> },
    { id: "labs", label: `Labs (${lesson.labs.length})`, icon: <FlaskConical size={16} /> },
    {
      id: "quiz",
      label: "Quiz",
      icon: <GraduationCap size={16} />,
      badge: state.quizBest[lesson.id] !== undefined ? <Badge tone="indigo">{state.quizBest[lesson.id]}/20</Badge> : undefined,
    },
    { id: "practice", label: `LeetCode (${lesson.leetcode.length})`, icon: <Trophy size={16} /> },
  ];

  return (
    <div className="space-y-6" key={lesson.id}>
      {!lectureMode && (
        <LessonHeader
          lesson={lesson}
          course="Data Structures"
          base="/ds"
          prefix="L"
          meta={`Lesson ${lesson.number} · ${lesson.chapter} · ${lesson.weeks}`}
          numbers={dsLessons.map((l) => l.number)}
        />
      )}

      {lectureMode ? (
        <LectureView key={lesson.id} steps={buildSteps(lesson)} />
      ) : (
        <>
          <Tabs<Tab> tabs={tabs} active={tab} onChange={setTab} />
          {tab === "lecture" && <LectureTab lesson={lesson} />}
          {tab === "bridge" && <PythonBridgeSheet />}
          {tab === "visual" && <VisualizerView lesson={lesson} />}
          {tab === "code" && <DemoView lesson={lesson} />}
          {tab === "labs" && (
            <div className="space-y-12">
              {lesson.labs.map((lab, i) => (
                <LabView key={lab.id} lab={lab} index={i} />
              ))}
            </div>
          )}
          {tab === "quiz" && <QuizPanel lessonId={lesson.id} questions={lesson.quiz} />}
          {tab === "practice" && <PracticeView lesson={lesson} />}
        </>
      )}
    </div>
  );
}
