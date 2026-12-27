import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { search } from "../../lib/searchIndex";

const KIND_TONE: Record<string, string> = {
  Lesson: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300",
  Concept: "bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300",
  Lab: "bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300",
  Quiz: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
  LeetCode: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
  Instruction: "bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300",
  Interrupt: "bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300",
  Command: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/50 dark:text-cyan-300",
  Drill: "bg-lime-100 text-lime-800 dark:bg-lime-900/50 dark:text-lime-300",
  Exam: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
  Template: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
  Tool: "bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300",
  Term: "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300",
  Syllabus: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

export function GlobalSearch({ large = false }: { large?: boolean }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const course = useLocation().pathname.split("/")[1];
  const results = useMemo(() => search(q, 12, course), [q, course]);

  useEffect(() => {
    if (large) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(t.tagName) && !t.closest(".cm-editor")) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [large]);

  useEffect(() => setSel(0), [q]);

  function go(i: number) {
    const r = results[i];
    if (!r) return;
    navigate(r.path);
    setQ("");
    setOpen(false);
    input.current?.blur();
  }

  return (
    <div className={`relative ${large ? "w-full" : "w-full max-w-md"}`}>
      <Search size={large ? 20 : 16} className={`absolute ${large ? "top-3.5 left-4" : "top-2.5 left-3"} text-slate-400`} />
      <input
        ref={input}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setSel((s) => Math.min(s + 1, results.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSel((s) => Math.max(s - 1, 0));
          } else if (e.key === "Enter") go(sel);
          else if (e.key === "Escape") input.current?.blur();
        }}
        placeholder={large ? "Search lessons, labs, quizzes, LeetCode, terms…" : "Search…  ( / )"}
        className={`w-full rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-indigo-900 ${
          large ? "py-3 pr-4 pl-12 text-base" : "py-2 pr-3 pl-9 text-sm"
        }`}
      />
      {open && q.trim() && (
        <div className={`z-50 mt-2 max-h-[70vh] w-full sm:absolute sm:min-w-[22rem] ${large ? "absolute" : "fixed inset-x-2 top-12 w-auto sm:inset-x-auto sm:top-auto sm:w-full"} overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl dark:border-slate-700 dark:bg-slate-900`}>
          {results.length === 0 && <div className="px-3 py-3 text-sm text-slate-500">No matches for “{q}”.</div>}
          {results.map((r, i) => (
            <button
              key={`${r.path}-${r.title}-${i}`}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(i)}
              onMouseEnter={() => setSel(i)}
              className={`flex w-full items-start gap-2 rounded-lg px-3 py-2 text-left ${i === sel ? "bg-slate-100 dark:bg-slate-800" : ""}`}
            >
              <span className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase ${KIND_TONE[r.kind]}`}>{r.kind}</span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{r.title}</span>
                <span className="block truncate text-xs text-slate-500">{r.context}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
