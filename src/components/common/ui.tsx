// Small presentational primitives shared across pages.
import type { ReactNode } from "react";
import { AlertTriangle, Info, Lightbulb } from "lucide-react";
import { Markdown } from "./Markdown";
import type { Callout as CalloutT } from "../../types/content";

export function Callout({ tone, text, children }: Partial<CalloutT> & { children?: ReactNode }) {
  const map = {
    info: { cls: "border-sky-400 bg-sky-50 text-sky-950 dark:bg-sky-950/40 dark:text-sky-100", Icon: Info },
    warn: { cls: "border-amber-400 bg-amber-50 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100", Icon: AlertTriangle },
    tip: { cls: "border-emerald-400 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100", Icon: Lightbulb },
  }[tone ?? "info"];
  return (
    <div className={`flex gap-3 rounded-xl border-l-4 px-4 py-3 ${map.cls}`}>
      <map.Icon size={20} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">{text ? <Markdown text={text} /> : children}</div>
    </div>
  );
}

export function ProgressBar({ value, accent = "indigo", className = "" }: { value: number; accent?: string; className?: string }) {
  const color = { indigo: "bg-indigo-500", amber: "bg-amber-500", emerald: "bg-emerald-500", sky: "bg-sky-500" }[accent] ?? "bg-indigo-500";
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 ${className}`}>
      <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  );
}

export function Tabs<T extends string>(props: {
  tabs: { id: T; label: string; icon?: ReactNode; badge?: ReactNode }[];
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="no-print -mx-1 flex gap-1 overflow-x-auto border-b border-slate-200 px-1 dark:border-slate-800">
      {props.tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => props.onChange(t.id)}
          className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition ${
            props.active === t.id
              ? "border-indigo-500 text-indigo-700 dark:text-indigo-300"
              : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          {t.icon}
          {t.label}
          {t.badge}
        </button>
      ))}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${className}`}>{children}</div>
  );
}

export function SectionTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-4">
      <h2 className="text-xl font-semibold tracking-tight">{children}</h2>
      {sub && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{sub}</p>}
    </div>
  );
}

export function Badge({ children, tone = "slate" }: { children: ReactNode; tone?: "slate" | "green" | "amber" | "red" | "indigo" }) {
  const cls = {
    slate: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    green: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300",
    amber: "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300",
    red: "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300",
    indigo: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300",
  }[tone];
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{children}</span>;
}

export function DifficultyBadge({ level }: { level: "Easy" | "Medium" | "Hard" }) {
  return <Badge tone={level === "Easy" ? "green" : level === "Medium" ? "amber" : "red"}>{level}</Badge>;
}
