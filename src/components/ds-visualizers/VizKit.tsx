// Shared building blocks for every data-structure visualizer, so they share
// one look, one set of controls and one stepping model.

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";

export function VizFrame(props: {
  title: string;
  subtitle?: string;
  controls?: ReactNode;
  stats?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 px-5 py-3 dark:border-slate-800">
        <div>
          <h3 className="text-base font-semibold">{props.title}</h3>
          {props.subtitle && <p className="text-sm text-slate-500 dark:text-slate-400">{props.subtitle}</p>}
        </div>
        {props.stats && <div className="flex flex-wrap gap-2">{props.stats}</div>}
      </div>
      {props.controls && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-900/60">
          {props.controls}
        </div>
      )}
      <div className="overflow-x-auto px-5 py-6">{props.children}</div>
      {props.footer && <div className="border-t border-slate-200 px-5 py-3 dark:border-slate-800">{props.footer}</div>}
    </div>
  );
}

type Variant = "primary" | "secondary" | "danger" | "ghost";
const variants: Record<Variant, string> = {
  primary: "bg-indigo-600 text-white hover:bg-indigo-500 disabled:bg-indigo-300 dark:disabled:bg-indigo-900",
  secondary:
    "border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700",
  danger: "bg-rose-600 text-white hover:bg-rose-500 disabled:bg-rose-300 dark:disabled:bg-rose-900",
  ghost: "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
};

export function VizButton(props: {
  onClick: () => void;
  children: ReactNode;
  variant?: Variant;
  disabled?: boolean;
  title?: string;
}) {
  return (
    <button
      type="button"
      title={props.title}
      disabled={props.disabled}
      onClick={props.onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[props.variant ?? "secondary"]}`}
    >
      {props.children}
    </button>
  );
}

export function VizInput(props: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  width?: string;
  onEnter?: () => void;
  label?: string;
}) {
  return (
    <label className="inline-flex items-center gap-1.5 text-sm">
      {props.label && <span className="text-slate-500 dark:text-slate-400">{props.label}</span>}
      <input
        value={props.value}
        placeholder={props.placeholder}
        onChange={(e) => props.onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") props.onEnter?.();
          e.stopPropagation(); // don't trigger lecture-mode arrow navigation while typing
        }}
        className={`${props.width ?? "w-20"} rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-950`}
      />
    </label>
  );
}

export function VizSelect<T extends string>(props: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  label?: string;
}) {
  return (
    <label className="inline-flex items-center gap-1.5 text-sm">
      {props.label && <span className="text-slate-500 dark:text-slate-400">{props.label}</span>}
      <select
        value={props.value}
        onChange={(e) => props.onChange(e.target.value as T)}
        className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
      >
        {props.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function StatPill(props: { label: string; value: ReactNode; tone?: "default" | "good" | "warn" | "bad" }) {
  const tone = {
    default: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
    good: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
    warn: "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200",
    bad: "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200",
  }[props.tone ?? "default"];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${tone}`}>
      <span className="opacity-70">{props.label}</span>
      <span className="font-mono text-sm">{props.value}</span>
    </span>
  );
}

/** Operation log: newest entry first. */
export function VizLog({ entries, empty = "Operations you perform appear here." }: { entries: string[]; empty?: string }) {
  return (
    <div className="max-h-40 overflow-y-auto rounded-lg bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-700 dark:bg-slate-950 dark:text-slate-300">
      {entries.length === 0 ? (
        <span className="text-slate-400">{empty}</span>
      ) : (
        entries.map((e, i) => (
          <div key={entries.length - i} className={i === 0 ? "font-semibold text-slate-900 dark:text-white" : ""}>
            {e}
          </div>
        ))
      )}
    </div>
  );
}

/** Narration line under a step-through visualizer. */
export function VizNarration({ children }: { children: ReactNode }) {
  return (
    <div className="mt-4 rounded-lg border-l-4 border-indigo-500 bg-indigo-50 px-4 py-2 text-sm text-indigo-950 dark:bg-indigo-950/40 dark:text-indigo-100">
      {children}
    </div>
  );
}

/** Cell / node color classes shared by all visualizers. */
export const cellTone = {
  empty: "border-dashed border-slate-300 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-600",
  filled: "border-slate-300 bg-white text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100",
  active: "border-amber-400 bg-amber-100 text-amber-900 ring-2 ring-amber-300 dark:border-amber-500 dark:bg-amber-900/60 dark:text-amber-100 dark:ring-amber-700",
  found: "border-emerald-500 bg-emerald-100 text-emerald-900 ring-2 ring-emerald-300 dark:border-emerald-500 dark:bg-emerald-900/60 dark:text-emerald-100 dark:ring-emerald-700",
  danger: "border-rose-500 bg-rose-100 text-rose-900 ring-2 ring-rose-300 dark:border-rose-500 dark:bg-rose-900/60 dark:text-rose-100 dark:ring-rose-700",
  muted: "border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600",
  accent: "border-indigo-400 bg-indigo-100 text-indigo-900 ring-2 ring-indigo-300 dark:border-indigo-500 dark:bg-indigo-900/60 dark:text-indigo-100 dark:ring-indigo-700",
} as const;
export type CellTone = keyof typeof cellTone;

/**
 * Step-through model for algorithm traces. Build the full list of frames up
 * front (pure function of the input), then let the user scrub through them.
 */
export function useStepper<T>(frames: T[], intervalMs = 900) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | null>(null);
  const last = Math.max(frames.length - 1, 0);

  useEffect(() => {
    setIndex(0);
    setPlaying(false);
  }, [frames]);

  useEffect(() => {
    if (!playing) return;
    timer.current = window.setInterval(() => {
      setIndex((i) => {
        if (i >= last) {
          setPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, intervalMs);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [playing, last, intervalMs]);

  const next = useCallback(() => setIndex((i) => Math.min(i + 1, last)), [last]);
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);
  const reset = useCallback(() => {
    setPlaying(false);
    setIndex(0);
  }, []);
  const toggle = useCallback(() => {
    if (index >= last) setIndex(0);
    setPlaying((p) => !p);
  }, [index, last]);

  return { index, frame: frames[Math.min(index, last)], total: frames.length, next, prev, reset, toggle, playing, atEnd: index >= last };
}

/** Standard transport controls for useStepper. */
export function StepControls(props: ReturnType<typeof useStepper<unknown>>) {
  return (
    <div className="inline-flex items-center gap-1">
      <VizButton onClick={props.reset} variant="ghost" title="Reset">
        <RotateCcw size={16} />
      </VizButton>
      <VizButton onClick={props.prev} variant="ghost" disabled={props.index === 0} title="Previous step">
        <ChevronLeft size={16} />
      </VizButton>
      <VizButton onClick={props.toggle} variant="primary" title={props.playing ? "Pause" : "Play"}>
        {props.playing ? <Pause size={16} /> : <Play size={16} />}
        {props.playing ? "Pause" : "Play"}
      </VizButton>
      <VizButton onClick={props.next} variant="ghost" disabled={props.atEnd} title="Next step">
        <ChevronRight size={16} />
      </VizButton>
      <span className="ml-2 font-mono text-xs text-slate-500">
        step {props.total ? props.index + 1 : 0}/{props.total}
      </span>
    </div>
  );
}
