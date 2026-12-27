// Weak draft next to the strong version. The strong side and the edits stay
// hidden until Reveal. Clicking an edit highlights it in both texts.
import { useEffect, useState } from "react";
import type { Rewrite } from "../../types/content";
import { countWords } from "../../lib/writing";
import { InlineMd } from "../common/Markdown";
import { CopyButton } from "../common/CodeBlock";
import { Reveal } from "../common/Reveal";
import { Badge, Card } from "../common/ui";
import { DocText, markOf, plainText } from "./DocText";

/** Tells the card that the reveal is open. */
function WhileOpen({ onChange }: { onChange: (open: boolean) => void }) {
  useEffect(() => {
    onChange(true);
    return () => onChange(false);
  }, [onChange]);
  return null;
}

const SOFT = { before: "bg-rose-100 dark:bg-rose-900/40", after: "bg-emerald-200/70 dark:bg-emerald-800/50" };
const STRONG = { before: "bg-rose-300 ring-2 ring-rose-500 dark:bg-rose-800", after: "bg-emerald-300 ring-2 ring-emerald-600 dark:bg-emerald-700" };

export function RewriteCard({ rewrite: r, index }: { rewrite: Rewrite; index?: number }) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(true);
  const [active, setActive] = useState<number | null>(null);
  const pick = (i: number) => setActive((a) => (a === i ? null : i));
  const marks = (side: "before" | "after", text: string) =>
    open ? r.edits.flatMap((e, i) => (i === active ? markOf(text, e[side], i, STRONG[side]) : notes ? markOf(text, e[side], i, SOFT[side]) : [])).sort((a, b) => Number(b.id === active) - Number(a.id === active)) : [];
  return (
    <Card className="@container space-y-4">
      <div>
        <h3 className="text-lg font-semibold">
          {index !== undefined && <span className="mr-2 font-mono text-sm text-slate-400">{index + 1}</span>}
          {r.title}
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <InlineMd text={r.context} />
        </p>
      </div>
      <div className="grid grid-cols-1 items-start gap-4 @3xl:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-rose-300 p-4 dark:border-rose-900">
          <div className="mb-2 flex justify-between text-xs font-semibold tracking-wide text-slate-500 uppercase">
            <span>Weak draft</span>
            <span className="font-normal normal-case">{countWords(r.weak)} words</span>
          </div>
          <DocText text={r.weak} marks={marks("before", r.weak)} onMark={pick} />
        </div>
        <div className="min-w-0">
          {!open && <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">What would you change? Decide first, then compare.</p>}
          <Reveal label="Reveal strong version">
            <WhileOpen onChange={setOpen} />
            <DocText text={r.strong} marks={marks("after", r.strong)} onMark={pick} />
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
              {countWords(r.strong)} words
              <CopyButton text={plainText(r.strong)} />
            </div>
          </Reveal>
        </div>
      </div>
      {open && (
        <div className="animate-fade-in">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-semibold">What changed and why</h4>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" className="h-4 w-4 accent-indigo-600" checked={notes} onChange={(e) => setNotes(e.target.checked)} />
              Highlight all edits
            </label>
          </div>
          <ul className="grid grid-cols-1 gap-2 @3xl:grid-cols-2">
            {r.edits.map((e, i) => (
              <li key={i}>
                <button
                  type="button"
                  aria-pressed={active === i}
                  onClick={() => pick(i)}
                  className={`flex h-full w-full flex-col items-start gap-1 rounded-xl border p-3 text-left text-sm break-words ${active === i ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40" : "border-slate-200 hover:border-indigo-300 dark:border-slate-700 dark:hover:border-indigo-700"}`}
                >
                  <Badge tone="indigo">{e.reason}</Badge>
                  <span className="block whitespace-pre-line text-rose-700 line-through decoration-rose-400/60 dark:text-rose-300">{e.before}</span>
                  <span className="block whitespace-pre-line text-emerald-800 dark:text-emerald-300">{e.after}</span>
                  <span className="block text-slate-600 dark:text-slate-400">
                    <InlineMd text={e.why} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
