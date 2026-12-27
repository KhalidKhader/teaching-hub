// Annotated program: click a note (or a line) to connect code and explanation.
import { useEffect, useState } from "react";
import { GraduationCap } from "lucide-react";
import type { AsmWalkthrough } from "../../types/content";
import { InlineMd } from "../common/Markdown";
import { Card } from "../common/ui";
import { CopyButton } from "../common/CodeBlock";
import { tokenize } from "../../lib/highlight";
import { AsmWorkbench } from "./AsmWorkbench";
import { AsmSimulator } from "./AsmSimulator";

export function Walkthrough({ id, w }: { id: string; w: AsmWalkthrough }) {
  const [at, setAt] = useState(0);
  const [mode, setMode] = useState<"read" | "run">("read");
  useEffect(() => setAt(0), [w]);
  const [a, b] = w.notes[at].lines;
  const lines = tokenize(w.code.replace(/\n+$/, ""), "asm");
  const range = ([x, y]: [number, number]) => (x === y ? `Line ${x}` : `Lines ${x}–${y}`);
  const activity = (
    <Card className="h-fit">
      <h3 className="mb-3 flex items-center gap-2 font-semibold">
        <GraduationCap size={18} /> Guided classroom activity
      </h3>
      <ol className="space-y-3">
        {w.activity.map((t, i) => (
          <li key={i} className="flex gap-3 text-sm">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">{i + 1}</span>
            <div className="min-w-0">
              <InlineMd text={t} />
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-semibold">{w.title}</h3>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            <InlineMd text={w.intro} />
          </p>
        </div>
        <div className="flex gap-1 rounded-xl bg-slate-200/70 p-1 text-sm dark:bg-slate-800">
          {(["read", "run"] as const).map((k) => (
            <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)} className={`rounded-lg px-3 py-1.5 font-medium ${mode === k ? "bg-white shadow-sm dark:bg-slate-700" : "text-slate-600 dark:text-slate-300"}`}>
              {k === "read" ? "Read line by line" : "Run and change it"}
            </button>
          ))}
        </div>
      </div>
      {mode === "run" ? (
        <AsmWorkbench
          title={w.title}
          storageKey={`${id}-walk`}
          starterCode={w.code}
          left={activity}
          sim={<AsmSimulator storageKey={`${id}-walk`} filename={w.filename} starterCode={w.code} input={w.input} />}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="h-fit min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between border-b border-slate-200 px-3 py-1 dark:border-slate-800">
                <span className="font-mono text-xs text-slate-500">{w.filename}</span>
                <CopyButton text={w.code} />
              </div>
              <pre className="overflow-x-auto py-3 font-mono text-[0.85rem] leading-relaxed">
                {lines.map((toks, i) => {
                  const n = i + 1;
                  const note = w.notes.findIndex((x) => n >= x.lines[0] && n <= x.lines[1]);
                  return (
                    <div key={i} onClick={() => note >= 0 && setAt(note)} className={`flex min-w-max border-l-4 px-3 ${note >= 0 ? "cursor-pointer" : ""} ${n >= a && n <= b ? "border-amber-500 bg-amber-100 dark:bg-amber-900/40" : "border-transparent"}`}>
                      <span className="mr-4 inline-block w-6 shrink-0 text-right text-slate-400 select-none dark:text-slate-600">{n}</span>
                      <span className="whitespace-pre">{toks.length ? toks.map((t, j) => <span key={j} className={t.cls}>{t.text}</span>) : " "}</span>
                    </div>
                  );
                })}
              </pre>
            </div>
            <div className="space-y-2">
              {w.notes.map((n, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setAt(i)}
                  className={`flex w-full gap-3 rounded-xl border px-4 py-2.5 text-left transition ${i === at ? "border-amber-400 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/40" : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"}`}
                >
                  <span className="w-20 shrink-0 pt-0.5 font-mono text-xs text-slate-500">{range(n.lines)}</span>
                  <span className="min-w-0">
                    <InlineMd text={n.text} />
                  </span>
                </button>
              ))}
            </div>
          </div>
          {activity}
        </>
      )}
    </div>
  );
}
