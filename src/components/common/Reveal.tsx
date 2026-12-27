// Answer-gated content. Hidden by default (always hidden in Lecture Mode)
// until the instructor or student clicks "Reveal".
import { useEffect, useState, type ReactNode } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { useSettings } from "../../context/SettingsContext";

export function Reveal(props: { label?: string; children: ReactNode; tone?: "answer" | "solution" | "hint" }) {
  const { answersOpen } = useSettings();
  const [open, setOpen] = useState(answersOpen);
  useEffect(() => setOpen(answersOpen), [answersOpen]);

  const tone =
    props.tone === "hint"
      ? "border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40"
      : "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30";

  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="no-print inline-flex items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-600 dark:hover:bg-indigo-950/40 dark:hover:text-indigo-200"
      >
        {props.tone === "hint" ? <Eye size={16} /> : <Lock size={16} />}
        {props.label ?? "Reveal solution"}
      </button>
    );

  return (
    <div className={`animate-fade-in rounded-xl border ${tone} p-4`}>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{props.label?.replace(/^Reveal /, "") ?? "Solution"}</span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="no-print inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-500 hover:bg-white/60 dark:hover:bg-slate-800"
        >
          <EyeOff size={14} /> Hide
        </button>
      </div>
      {props.children}
    </div>
  );
}
