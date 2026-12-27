import type { ReactNode } from "react";
import { Navigate, useParams, useSearchParams } from "react-router-dom";
import { AlertTriangle, BookOpen, FlaskConical, GraduationCap, Keyboard, MonitorPlay, SquareTerminal } from "lucide-react";
import type { UnixLesson } from "../types/content";
import { getUnixLesson, unixLessons, unixTag } from "../data/unix";
import { useSettings } from "../context/SettingsContext";
import { useProgress } from "../lib/progress";
import { Markdown } from "../components/common/Markdown";
import { Badge, Card, SectionTitle, Tabs } from "../components/common/ui";
import { ConceptCardView, LectureTab, LectureView, LessonHeader, Overview, type Step } from "../components/lesson/LessonParts";
import { QuickCheck, QuizPanel } from "../components/QuizPanel";
import { DrillCard, DrillList, Mistakes } from "../components/unix/CommandDrill";
import { LabBench } from "../components/unix/LabBench";
import { SessionPlayer } from "../components/unix/SessionPlayer";
import { UnixVisualView } from "../components/unix/visuals";

type Tab = "lecture" | "visual" | "session" | "drills" | "mistakes" | "labs" | "quiz";

function VisualTab({ lesson }: { lesson: UnixLesson }) {
  return (
    <div className="space-y-4">
      <Markdown text={lesson.visualIntro} className="text-slate-600 dark:text-slate-400" />
      <UnixVisualView visual={lesson.visual} />
    </div>
  );
}

function buildSteps(l: UnixLesson): Step[] {
  return [
    { id: "overview", label: "Objectives & CSLOs", kind: "overview", render: () => <Overview lesson={l} kicker={`${l.tag} · ${l.weeks}`} /> },
    ...l.concepts.map((c, i): Step => ({ id: `c${i}`, label: c.title.replace(/[`*]/g, ""), kind: "concept", render: () => <ConceptCardView card={c} lang="bash" big /> })),
    { id: "visual", label: "Interactive visual", kind: "visual", render: () => <VisualTab lesson={l} /> },
    { id: "session", label: `Terminal: ${l.session.title}`, kind: "code", render: () => <SessionPlayer session={l.session} id={`${l.id}-lecture`} /> },
    {
      id: "check",
      label: "Quick check",
      kind: "check",
      render: () => (
        <Card className="p-8 text-lg">
          <QuickCheck check={l.check} lang="bash" />
        </Card>
      ),
    },
    ...l.drills.map((d, i): Step => ({ id: `d${i}`, label: `Drill ${i + 1}`, kind: "practice", render: () => <DrillCard drill={d} id={`${l.id}:${i}`} index={i} /> })),
    { id: "mistakes", label: "Common mistakes", kind: "concept", render: () => <Mistakes list={l.mistakes} /> },
    ...l.labs.map((lab, i): Step => ({ id: lab.id, label: `Lab task ${i + 1}: ${lab.title}`, kind: "lab", render: () => <LabBench lab={lab} index={i} /> })),
    { id: "quiz", label: "20-point knowledge check", kind: "quiz", render: () => <QuizPanel lessonId={l.id} questions={l.quiz} lang="bash" /> },
  ];
}

export default function UnixLessonPage() {
  const { n = "8" } = useParams();
  const lesson = getUnixLesson(Number(n));
  const [params, setParams] = useSearchParams();
  const { lectureMode } = useSettings();
  const { state } = useProgress();
  if (!lesson) return <Navigate to="/unix" replace />;
  if (lectureMode) return <LectureView key={lesson.id} steps={buildSteps(lesson)} />;

  const tab = (params.get("tab") as Tab) || "lecture";
  const best = state.quizBest[lesson.id];
  const tabs: { id: Tab; label: string; icon: ReactNode; badge?: ReactNode }[] = [
    { id: "lecture", label: "Lecture", icon: <BookOpen size={16} /> },
    { id: "visual", label: "Visual", icon: <MonitorPlay size={16} /> },
    { id: "session", label: "Guided terminal", icon: <SquareTerminal size={16} /> },
    { id: "drills", label: `Drills (${lesson.drills.length})`, icon: <Keyboard size={16} /> },
    { id: "mistakes", label: "Mistakes", icon: <AlertTriangle size={16} /> },
    { id: "labs", label: `Lab tasks (${lesson.labs.length})`, icon: <FlaskConical size={16} /> },
    { id: "quiz", label: "Quiz", icon: <GraduationCap size={16} />, badge: best !== undefined ? <Badge tone="indigo">{best}/20</Badge> : undefined },
  ];
  return (
    <div className="space-y-6" key={lesson.id}>
      <LessonHeader lesson={lesson} course="UNIX Lab" base="/unix" prefix="" meta={`${lesson.tag} · ${lesson.weeks} · ${lesson.part === "final" ? "final material (75%)" : "midterm material (25%)"}`} numbers={unixLessons.map((l) => l.number)} name={unixTag} />
      <Tabs<Tab> tabs={tabs} active={tab} onChange={(t) => setParams(t === "lecture" ? {} : { tab: t }, { replace: true })} />
      {tab === "lecture" && <LectureTab lesson={lesson} lang="bash" />}
      {tab === "visual" && <VisualTab lesson={lesson} />}
      {tab === "session" && <SessionPlayer session={lesson.session} id={lesson.id} />}
      {tab === "drills" && <DrillList drills={lesson.drills} lessonId={lesson.id} />}
      {tab === "mistakes" && (
        <>
          <SectionTitle sub="What you see, why it happens and what to do.">Common mistakes</SectionTitle>
          <Mistakes list={lesson.mistakes} />
        </>
      )}
      {tab === "labs" && (
        <div className="space-y-12">
          {lesson.labs.map((lab, i) => (
            <LabBench key={lab.id} lab={lab} index={i} />
          ))}
        </div>
      )}
      {tab === "quiz" && <QuizPanel lessonId={lesson.id} questions={lesson.quiz} lang="bash" />}
    </div>
  );
}
