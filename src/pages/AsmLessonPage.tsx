import type { ReactNode } from "react";
import { Navigate, useParams, useSearchParams } from "react-router-dom";
import { BookOpen, FileCode2, FlaskConical, GraduationCap, MonitorPlay, Table2 } from "lucide-react";
import type { AsmLesson } from "../types/content";
import { asmLessons, getAsmLesson } from "../data/asm";
import { useSettings } from "../context/SettingsContext";
import { useProgress } from "../lib/progress";
import { InlineMd } from "../components/common/Markdown";
import { Badge, Card, Tabs } from "../components/common/ui";
import { ConceptCardView, LectureTab, LectureView, LessonHeader, Overview, type Step } from "../components/lesson/LessonParts";
import { QuickCheck, QuizPanel } from "../components/QuizPanel";
import { AsmVisualView } from "../components/asm/visuals";
import { LabBench } from "../components/asm/LabBench";
import { TraceTable } from "../components/asm/TraceTable";
import { Walkthrough } from "../components/asm/Walkthrough";

type Tab = "lecture" | "visual" | "code" | "trace" | "labs" | "quiz";

function VisualTab({ lesson }: { lesson: AsmLesson }) {
  return (
    <div className="space-y-4">
      <p className="text-slate-600 dark:text-slate-400">
        <InlineMd text={lesson.visualIntro} />
      </p>
      <AsmVisualView visual={lesson.visual} />
    </div>
  );
}

function buildSteps(l: AsmLesson): Step[] {
  return [
    { id: "overview", label: "Objectives & CSLOs", kind: "overview", render: () => <Overview lesson={l} kicker={`Module ${l.number} · ${l.weeks}`} /> },
    ...l.concepts.map((c, i): Step => ({ id: `c${i}`, label: c.title.replace(/[`*]/g, ""), kind: "concept", render: () => <ConceptCardView card={c} lang="asm" big /> })),
    { id: "visual", label: "Interactive visual", kind: "visual", render: () => <VisualTab lesson={l} /> },
    { id: "code", label: l.walkthrough.title, kind: "code", render: () => <Walkthrough id={l.id} w={l.walkthrough} /> },
    { id: "trace", label: `Trace: ${l.trace.title}`, kind: "code", render: () => <TraceTable trace={l.trace} /> },
    {
      id: "check",
      label: "Quick check",
      kind: "check",
      render: () => (
        <Card className="p-8 text-lg">
          <QuickCheck check={l.check} lang="asm" />
        </Card>
      ),
    },
    ...l.labs.map((lab, i): Step => ({ id: lab.id, label: lab.title, kind: "lab", render: () => <LabBench lab={lab} index={i} /> })),
    { id: "quiz", label: "20-point knowledge check", kind: "quiz", render: () => <QuizPanel lessonId={l.id} questions={l.quiz} lang="asm" /> },
  ];
}

export default function AsmLessonPage() {
  const { n = "1" } = useParams();
  const lesson = getAsmLesson(Number(n));
  const [params, setParams] = useSearchParams();
  const { lectureMode } = useSettings();
  const { state } = useProgress();
  if (!lesson) return <Navigate to="/asm" replace />;
  if (lectureMode) return <LectureView key={lesson.id} steps={buildSteps(lesson)} />;

  const tab = (params.get("tab") as Tab) || "lecture";
  const best = state.quizBest[lesson.id];
  const tabs: { id: Tab; label: string; icon: ReactNode; badge?: ReactNode }[] = [
    { id: "lecture", label: "Lecture", icon: <BookOpen size={16} /> },
    { id: "visual", label: "Visual", icon: <MonitorPlay size={16} /> },
    { id: "code", label: "Walkthrough", icon: <FileCode2 size={16} /> },
    { id: "trace", label: "Trace Table", icon: <Table2 size={16} /> },
    { id: "labs", label: `Labs (${lesson.labs.length})`, icon: <FlaskConical size={16} /> },
    { id: "quiz", label: "Quiz", icon: <GraduationCap size={16} />, badge: best !== undefined ? <Badge tone="indigo">{best}/20</Badge> : undefined },
  ];
  return (
    <div className="space-y-6" key={lesson.id}>
      <LessonHeader lesson={lesson} course="Assembly Programming Lab" base="/asm" prefix="M" meta={`Module ${lesson.number} · ${lesson.weeks}`} numbers={asmLessons.map((l) => l.number)} />
      <Tabs<Tab> tabs={tabs} active={tab} onChange={(t) => setParams(t === "lecture" ? {} : { tab: t }, { replace: true })} />
      {tab === "lecture" && <LectureTab lesson={lesson} lang="asm" />}
      {tab === "visual" && <VisualTab lesson={lesson} />}
      {tab === "code" && <Walkthrough id={lesson.id} w={lesson.walkthrough} />}
      {tab === "trace" && <TraceTable trace={lesson.trace} />}
      {tab === "labs" && (
        <div className="space-y-12">
          {lesson.labs.map((lab, i) => (
            <LabBench key={lab.id} lab={lab} index={i} />
          ))}
        </div>
      )}
      {tab === "quiz" && <QuizPanel lessonId={lesson.id} questions={lesson.quiz} lang="asm" />}
    </div>
  );
}
