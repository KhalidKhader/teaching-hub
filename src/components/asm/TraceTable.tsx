// Trace table: students predict each cell, then uncover it. The values come
// from running the program on the simulator, so they are always right.
import { useMemo, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { AsmTrace } from "../../types/content";
import { assemble, hex, Machine } from "../../lib/emu8086";
import { cleanOutput, showValue } from "../../lib/emu8086/tests";
import { useSettings } from "../../context/SettingsContext";
import { showKeys } from "./MachineView";
import { InlineMd } from "../common/Markdown";
import { CodeBlock } from "../common/CodeBlock";

const MAX_ROWS = 60;

function runTrace(t: AsmTrace) {
  const m = new Machine(assemble(t.code), { now: () => new Date(2027, 1, 14, 10, 30) });
  if (t.input) m.type(t.input);
  const source = t.code.split("\n");
  const start = t.watch.map((w) => showValue(m, w));
  const rows: { line: number; text: string; values: string[]; changed: boolean[]; printed: string }[] = [];
  let prev = start;
  while (m.state === "ready" && m.current && rows.length < MAX_ROWS) {
    const line = m.current.line;
    const out = m.output.length;
    m.step();
    const values = t.watch.map((w) => showValue(m, w));
    rows.push({ line, text: (source[line - 1] ?? "").replace(/;.*$/, "").trim(), values, changed: values.map((v, i) => v !== prev[i]), printed: m.output.slice(out) });
    prev = values;
  }
  return { start, rows, error: m.error, output: cleanOutput(m.output) };
}

const shown = (s: string) => [...s].map((c) => (c === "\r" ? "CR " : c === "\n" ? "LF " : c === " " ? "␣" : c.charCodeAt(0) < 32 ? `${hex(c.charCodeAt(0), 2)}h ` : c)).join("");

export function TraceTable({ trace }: { trace: AsmTrace }) {
  const { answersOpen } = useSettings();
  const { start, rows, error } = useMemo(() => runTrace(trace), [trace]);
  const [open, setOpen] = useState<Set<number>>(new Set());
  const [hidden, setHidden] = useState(false);
  const isOpen = (i: number) => (answersOpen && !hidden) || open.has(i);
  const all = rows.every((_, i) => isOpen(i));
  const prints = rows.some((r) => r.printed);
  const nextHidden = rows.findIndex((_, i) => !isOpen(i));
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-xl font-semibold">{trace.title}</h3>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          <InlineMd text={trace.intro} />
        </p>
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <CodeBlock code={trace.code} lang="asm" title={trace.input ? `trace.asm · input: ${showKeys(trace.input)}` : "trace.asm"} className="h-fit" />
        <div className="min-w-0">
          <div className="no-print mb-2 flex flex-wrap items-center gap-2 text-sm">
            <button type="button" disabled={nextHidden < 0} onClick={() => setOpen(new Set([...open, nextHidden]))} className="rounded-lg bg-indigo-600 px-3 py-1.5 font-medium text-white hover:bg-indigo-500 disabled:opacity-40">
              Uncover next row
            </button>
            <button
              type="button"
              onClick={() => {
                if (all) {
                  setHidden(true);
                  setOpen(new Set());
                } else setOpen(new Set(rows.map((_, i) => i)));
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 font-medium dark:border-slate-700"
            >
              {all ? <EyeOff size={15} /> : <Eye size={15} />} {all ? "Hide all" : "Uncover all"}
            </button>
            <span className="text-slate-500">Write your prediction first, then uncover the row.</span>
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left dark:bg-slate-800/60">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Line</th>
                  <th className="px-3 py-2">Instruction</th>
                  {trace.watch.map((w) => (
                    <th key={w} className="px-3 py-2 font-mono">
                      {w}
                    </th>
                  ))}
                  {prints && <th className="px-3 py-2">Prints</th>}
                </tr>
              </thead>
              <tbody className="font-mono">
                <tr className="border-t border-slate-100 text-slate-500 dark:border-slate-800">
                  <td className="px-3 py-1.5" />
                  <td />
                  <td className="px-3 py-1.5 font-sans">start</td>
                  {start.map((v, i) => (
                    <td key={i} className="px-3 py-1.5">
                      {v}
                    </td>
                  ))}
                  {prints && <td />}
                </tr>
                {rows.map((r, i) => (
                  <tr key={i} onClick={() => setOpen(new Set([...open, i]))} className="cursor-pointer border-t border-slate-100 hover:bg-indigo-50/50 dark:border-slate-800 dark:hover:bg-indigo-950/20">
                    <td className="px-3 py-1.5 text-slate-400">{i + 1}</td>
                    <td className="px-3 py-1.5 text-slate-400">{r.line}</td>
                    <td className="px-3 py-1.5 whitespace-pre">{r.text}</td>
                    {r.values.map((v, k) => (
                      <td key={k} className="px-3 py-1.5">
                        {isOpen(i) ? (
                          <span className={r.changed[k] ? "rounded bg-amber-200 px-1 font-bold text-amber-950 dark:bg-amber-500/30 dark:text-amber-100" : ""}>{v}</span>
                        ) : (
                          <span aria-label="hidden" className="inline-block h-5 w-14 rounded bg-slate-200 align-middle dark:bg-slate-700" />
                        )}
                      </td>
                    ))}
                    {prints && <td className="px-3 py-1.5">{isOpen(i) ? <b className="text-emerald-700 dark:text-emerald-300">{shown(r.printed)}</b> : <span aria-label="hidden" className="inline-block h-5 w-8 rounded bg-slate-200 align-middle dark:bg-slate-700" />}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length === MAX_ROWS && <p className="mt-2 text-sm text-slate-500">Only the first {MAX_ROWS} steps are shown.</p>}
          {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}
