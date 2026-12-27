import type { ReactNode } from "react";
import { Navigate, useParams, useSearchParams } from "react-router-dom";
import { BookOpen, FileText, GraduationCap, ListChecks, MonitorPlay, PenLine, Replace, Users } from "lucide-react";
import type { TwLesson } from "../types/content";
import { getTwLesson, twLessons } from "../data/tw";
import { useSettings } from "../context/SettingsContext";
import { useProgress } from "../lib/progress";
import { InlineMd } from "../components/common/Markdown";
import { Badge, Card, Tabs } from "../components/common/ui";
import { ConceptCardView, LectureTab, LectureView, LessonHeader, Overview, type Step } from "../components/lesson/LessonParts";
import { QuickCheck, QuizPanel } from "../components/QuizPanel";
import { DrillCard } from "../components/tw/Drills";
import { ModelDoc } from "../components/tw/ModelDoc";
import { RewriteCard } from "../components/tw/RewriteCard";
import { TaskBench } from "../components/tw/TaskBench";
import { TwVisualView } from "../components/tw/visuals";

type Tab = "lecture" | "visual" | "rewrites" | "model" | "drills" | "labs" | "quiz";

function VisualTab({ lesson }: { lesson: TwLesson }) {
  return (
    <div className="space-y-4">
      <p className="text-slate-600 dark:text-slate-400">
        <InlineMd text={lesson.visualIntro} />
      </p>
      <TwVisualView visual={lesson.visual} />
    </div>
  );
}

function Activity({ steps }: { steps: string[] }) {
  return (
    <Card>
      <h3 className="mb-2 flex items-center gap-2 font-semibold">
        <Users size={17} /> In-class activity
      </h3>
      <ol className="list-decimal space-y-1.5 pl-5">
        {steps.map((s, i) => (
          <li key={i}>
            <InlineMd text={s} />
          </li>
        ))}
      </ol>
    </Card>
  );
}

function buildSteps(l: TwLesson): Step[] {
  return [
    { id: "overview", label: "Objectives & CSLOs", kind: "overview", render: () => <Overview lesson={l} kicker={`Module ${l.number} · ${l.weeks}`} /> },
    ...l.concepts.map((c, i): Step => ({ id: `c${i}`, label: c.title.replace(/[`*]/g, ""), kind: "concept", render: () => <ConceptCardView card={c} lang="prose" big /> })),
    { id: "visual", label: "Interactive visual", kind: "visual", render: () => <VisualTab lesson={l} /> },
    ...l.rewrites.map((r, i): Step => ({ id: `r${i}`, label: `Rewrite: ${r.title}`, kind: "practice", render: () => <RewriteCard rewrite={r} /> })),
    { id: "model", label: l.model.title, kind: "visual", render: () => <ModelDoc model={l.model} /> },
    { id: "activity", label: "In-class activity", kind: "practice", render: () => <Activity steps={l.activity} /> },
    ...l.drills.map((d, i): Step => ({ id: `d${i}`, label: `Drill ${i + 1}`, kind: "practice", render: () => <DrillCard drill={d} index={i} /> })),
    {
      id: "check",
      label: "Quick check",
      kind: "check",
      render: () => (
        <Card className="p-8 text-lg">
          <QuickCheck check={l.check} lang="prose" />
        </Card>
      ),
    },
    ...l.labs.map((t, i): Step => ({ id: t.id, label: t.title, kind: "lab", render: () => <TaskBench task={t} index={i} /> })),
    { id: "quiz", label: "20-point knowledge check", kind: "quiz", render: () => <QuizPanel lessonId={l.id} questions={l.quiz} lang="prose" /> },
  ];
}

export default function TwLessonPage() {
  const { n = "1" } = useParams();
  const lesson = getTwLesson(Number(n));
  const [params, setParams] = useSearchParams();
  const { lectureMode } = useSettings();
  const { state } = useProgress();
  if (!lesson) return <Navigate to="/tw" replace />;
  if (lectureMode) return <LectureView key={lesson.id} steps={buildSteps(lesson)} />;

  const tab = (params.get("tab") as Tab) || "lecture";
  const best = state.quizBest[lesson.id];
  const tabs: { id: Tab; label: string; icon: ReactNode; badge?: ReactNode }[] = [
    { id: "lecture", label: "Lecture", icon: <BookOpen size={16} /> },
    { id: "visual", label: "Visual", icon: <MonitorPlay size={16} /> },
    { id: "rewrites", label: "Rewrites", icon: <Replace size={16} /> },
    { id: "model", label: "Model document", icon: <FileText size={16} /> },
    { id: "drills", label: "Drills", icon: <ListChecks size={16} /> },
    { id: "labs", label: `Writing tasks (${lesson.labs.length})`, icon: <PenLine size={16} /> },
    { id: "quiz", label: "Quiz", icon: <GraduationCap size={16} />, badge: best !== undefined ? <Badge tone="indigo">{best}/20</Badge> : undefined },
  ];
  return (
    <div className="space-y-6" key={lesson.id}>
      <LessonHeader lesson={lesson} course="Technical Writing" base="/tw" prefix="M" meta={`Module ${lesson.number} · ${lesson.weeks}`} numbers={twLessons.map((l) => l.number)} />
      <Tabs<Tab> tabs={tabs} active={tab} onChange={(t) => setParams(t === "lecture" ? {} : { tab: t }, { replace: true })} />
      {tab === "lecture" && <LectureTab lesson={lesson} lang="prose" />}
      {tab === "visual" && <VisualTab lesson={lesson} />}
      {tab === "rewrites" && lesson.rewrites.map((r, i) => <RewriteCard key={i} rewrite={r} index={i} />)}
      {tab === "model" && (
        <>
          <ModelDoc model={lesson.model} />
          <Activity steps={lesson.activity} />
        </>
      )}
      {tab === "drills" && lesson.drills.map((d, i) => <DrillCard key={i} drill={d} index={i} />)}
      {tab === "labs" && (
        <div className="space-y-12">
          {lesson.labs.map((t, i) => (
            <TaskBench key={t.id} task={t} index={i} />
          ))}
        </div>
      )}
      {tab === "quiz" && <QuizPanel lessonId={lesson.id} questions={lesson.quiz} lang="prose" />}
    </div>
  );
}
