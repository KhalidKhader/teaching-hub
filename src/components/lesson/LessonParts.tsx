// Lesson building blocks shared by every course: header, concept cards,
// the lecture tab and the step-by-step Lecture Mode view.
import { useCallback, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Target } from "lucide-react";
import type { CodeLang, ConceptCard, Lesson } from "../../types/content";
import { useProgress, lessonProgress } from "../../lib/progress";
import { useLectureKeys } from "../../hooks/useLectureKeys";
import { InlineMd, Markdown } from "../common/Markdown";
import { CodeBlock } from "../common/CodeBlock";
import { Badge, Callout, Card } from "../common/ui";
import { parseTranscript } from "../../lib/shell/transcript";
import { Transcript } from "../unix/Ansi";
import { QuickCheck } from "../QuizPanel";
import { LectureModeBar, type LectureStepMeta } from "../layout/LectureModeBar";

type Basics = Pick<Lesson, "id" | "number" | "title" | "subtitle" | "weeks" | "clos" | "objectives" | "concepts" | "check" | "quiz"> & { labs: { id: string }[] };

export type Step = LectureStepMeta & { render: () => ReactNode };

export function ConceptCardView({ card, big = false, index, lang = "python" }: { card: ConceptCard; big?: boolean; index?: number; lang?: CodeLang }) {
  return (
    <Card className={`print-break ${big ? "p-8" : ""}`}>
      <div className="mb-3 flex items-baseline gap-3">
        {index !== undefined && <span className="font-mono text-sm text-slate-400">{String(index + 1).padStart(2, "0")}</span>}
        <h3 className={`${big ? "text-3xl" : "text-lg"} font-semibold tracking-tight`}>
          <InlineMd text={card.title} />
        </h3>
      </div>
      <div className={big && card.code ? "grid grid-cols-1 gap-6 xl:grid-cols-2" : "space-y-4"}>
        <Markdown text={card.body} className={big ? "text-xl" : ""} />
        {card.code && (lang === "bash" && card.lang === "text" && parseTranscript(card.code) ? <Transcript code={card.code} /> : <CodeBlock code={card.code} lang={card.lang ?? lang} />)}
      </div>
      {card.callout && (
        <div className="mt-4">
          <Callout tone={card.callout.tone} text={card.callout.text} />
        </div>
      )}
    </Card>
  );
}

export function LectureTab({ lesson, lang }: { lesson: Basics; lang?: CodeLang }) {
  return (
    <div className="space-y-5">
      <Card>
        <h3 className="mb-2 font-semibold">Learning objectives</h3>
        <ul className="list-disc space-y-1 pl-5">
          {lesson.objectives.map((o, i) => (
            <li key={i}>
              <InlineMd text={o} />
            </li>
          ))}
        </ul>
      </Card>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {lesson.concepts.map((c, i) => (
          <ConceptCardView key={i} card={c} index={i} lang={lang} />
        ))}
      </div>
      <Card>
        <h3 className="mb-3 font-semibold">Quick check</h3>
        <QuickCheck check={lesson.check} lang={lang} />
      </Card>
    </div>
  );
}

export function Overview({ lesson, kicker }: { lesson: Basics; kicker: string }) {
  return (
    <Card className="p-8">
      <div className="font-mono text-sm text-slate-500">{kicker}</div>
      <h2 className="mt-1 text-4xl font-bold tracking-tight">{lesson.title}</h2>
      <p className="mt-2 text-xl text-slate-600 dark:text-slate-400">{lesson.subtitle}</p>
      <h3 className="mt-6 mb-3 text-lg font-semibold">Learning objectives</h3>
      <ul className="space-y-2 text-lg">
        {lesson.objectives.map((o, i) => (
          <li key={i} className="flex gap-3">
            <Target size={20} className="mt-1 shrink-0 text-indigo-500" />
            <span>
              <InlineMd text={o} />
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-2">
        {lesson.clos.official.map((c) => (
          <Badge key={c} tone="indigo">
            {c} (syllabus)
          </Badge>
        ))}
        {lesson.clos.practiced.map((c) => (
          <Badge key={c}>{c} (practiced)</Badge>
        ))}
      </div>
    </Card>
  );
}

export function LectureView({ steps }: { steps: Step[] }) {
  const [params, setParams] = useSearchParams();
  const index = Math.min(Math.max(Number(params.get("step") ?? 0) || 0, 0), steps.length - 1);
  const go = useCallback(
    (i: number) => {
      const next = new URLSearchParams(params);
      next.set("step", String(i));
      setParams(next, { replace: true });
      window.scrollTo({ top: 0 });
    },
    [params, setParams],
  );
  const prev = useCallback(() => go(Math.max(index - 1, 0)), [go, index]);
  const next = useCallback(() => go(Math.min(index + 1, steps.length - 1)), [go, index, steps.length]);
  useLectureKeys(true, prev, next);
  return (
    <div>
      <LectureModeBar steps={steps} index={index} onGo={go} />
      <div key={steps[index].id} className="animate-fade-in">
        {steps[index].render()}
      </div>
      <p className="no-print mt-8 text-center text-xs text-slate-400">← → or PageUp/PageDown (presentation clicker) to move between blocks</p>
    </div>
  );
}

export function LessonHeader(props: { lesson: Basics; course: string; base: string; prefix: string; meta: string; numbers: number[]; /** Name of a module when it is not prefix + number. */ name?: (n: number) => string }) {
  const { lesson, base, prefix } = props;
  const { state, setReviewed } = useProgress();
  const p = lessonProgress(lesson, state);
  const at = props.numbers.indexOf(lesson.number);
  const prev = props.numbers[at - 1];
  const next = props.numbers[at + 1];
  const name = props.name ?? ((n: number) => `${prefix}${n}`);
  const nav = "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800";
  return (
    <header className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link to={base} className="hover:underline">
          {props.course}
        </Link>
        <span>/</span>
        <span>{props.meta}</span>
      </div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold tracking-tight">
            <span className="text-indigo-600 dark:text-indigo-400">
              {name(lesson.number)}
              {props.name ? ":" : "."}
            </span>{" "}
            {lesson.title}
          </h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">{lesson.subtitle}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {lesson.clos.official.map((c) => (
              <Badge key={c} tone="indigo">
                {c}
              </Badge>
            ))}
            {lesson.clos.practiced.map((c) => (
              <Badge key={c}>{c} ○</Badge>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 lg:flex-col lg:items-end">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-900">
            <input type="checkbox" className="h-4 w-4 accent-emerald-600" checked={!!state.reviewed[lesson.id]} onChange={(e) => setReviewed(lesson.id, e.target.checked)} />
            Lesson reviewed
            <span className="font-mono text-xs text-slate-500">
              ({p.done}/{p.total})
            </span>
          </label>
          <div className="flex gap-2">
            {prev !== undefined && (
              <Link to={`${base}/lesson/${prev}`} className={nav}>
                <ChevronLeft size={15} /> {name(prev)}
              </Link>
            )}
            {next !== undefined && (
              <Link to={`${base}/lesson/${next}`} className={nav}>
                {name(next)} <ChevronRight size={15} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
