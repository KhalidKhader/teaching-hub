import { ChevronLeft, ChevronRight } from "lucide-react";

export interface LectureStepMeta {
  id: string;
  label: string;
  kind: "overview" | "concept" | "visual" | "code" | "check" | "lab" | "quiz" | "practice" | "bridge";
}

const KIND_COLOR: Record<LectureStepMeta["kind"], string> = {
  overview: "bg-slate-500",
  bridge: "bg-rose-500",
  concept: "bg-sky-500",
  visual: "bg-violet-500",
  code: "bg-indigo-500",
  check: "bg-amber-500",
  lab: "bg-emerald-500",
  quiz: "bg-orange-500",
  practice: "bg-teal-500",
};

export const KIND_LABEL: Record<LectureStepMeta["kind"], string> = {
  overview: "Overview",
  bridge: "Python Bridge",
  concept: "Concept",
  visual: "Visual Demo",
  code: "Live Code",
  check: "Quick Check",
  lab: "Lab / Practice",
  quiz: "Quiz",
  practice: "Practice",
};

export function LectureModeBar(props: { steps: LectureStepMeta[]; index: number; onGo: (i: number) => void }) {
  const { steps, index, onGo } = props;
  const step = steps[index];
  return (
    <div className="no-print sticky top-14 z-30 -mx-4 mb-6 border-b border-slate-200 bg-white/95 px-4 py-2 backdrop-blur sm:-mx-8 sm:px-8 dark:border-slate-800 dark:bg-slate-950/95">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onGo(Math.max(index - 1, 0))}
          disabled={index === 0}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium disabled:opacity-40 dark:border-slate-700"
        >
          <ChevronLeft size={16} /> Prev
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-sm">
            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${KIND_COLOR[step.kind]}`} />
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{KIND_LABEL[step.kind]}</span>
            <span className="truncate font-semibold">{step.label}</span>
            <span className="ml-auto shrink-0 font-mono text-xs text-slate-500">
              {index + 1} / {steps.length}
            </span>
          </div>
          <div className="mt-1.5 flex gap-1">
            {steps.map((s, i) => (
              <button
                key={s.id}
                type="button"
                title={`${KIND_LABEL[s.kind]}: ${s.label}`}
                onClick={() => onGo(i)}
                className={`h-1.5 flex-1 rounded-full transition ${i === index ? KIND_COLOR[s.kind] : i < index ? `${KIND_COLOR[s.kind]} opacity-40` : "bg-slate-200 dark:bg-slate-800"}`}
              />
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onGo(Math.min(index + 1, steps.length - 1))}
          disabled={index === steps.length - 1}
          className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-40"
        >
          Next <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
