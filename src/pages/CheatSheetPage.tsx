// "Python for Java/C++ Programmers" printable cheat sheet + complexity guardrails.
import { Printer } from "lucide-react";
import { bridgeRows, guardrails } from "../data/ds/pythonBridge";
import { InlineMd } from "../components/common/Markdown";
import { Callout } from "../components/common/ui";

export function PythonBridgeSheet() {
  return (
    <div className="space-y-6">
      <Callout tone="warn">
        <div className="font-semibold">Complexity Guardrail</div>
        <p className="mt-1">
          Python's built-ins <code className="font-mono">.insert(0, x)</code>, <code className="font-mono">.pop(0)</code>,{" "}
          <code className="font-mono">.sort()</code> and <code className="font-mono">dict</code> hide array shifting and hashing costs. In labs that implement an ADT
          from scratch, these shortcuts are <strong>forbidden</strong>. Write the index shifting and pointer rewiring explicitly. The lab editor warns you when it
          detects them.
        </p>
      </Callout>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left dark:bg-slate-800/60">
            <tr>
              <th className="px-4 py-2.5">Concept</th>
              <th className="px-4 py-2.5">Java</th>
              <th className="px-4 py-2.5">C++</th>
              <th className="px-4 py-2.5 text-indigo-700 dark:text-indigo-300">Python</th>
              <th className="px-4 py-2.5">Note</th>
            </tr>
          </thead>
          <tbody>
            {bridgeRows.map((r) => (
              <tr key={r.concept} className="print-break border-t border-slate-100 align-top dark:border-slate-800">
                <td className="px-4 py-2 font-medium">{r.concept}</td>
                <td className="px-4 py-2 font-mono text-xs whitespace-pre-wrap text-slate-600 dark:text-slate-400">{r.java}</td>
                <td className="px-4 py-2 font-mono text-xs whitespace-pre-wrap text-slate-600 dark:text-slate-400">{r.cpp}</td>
                <td className="px-4 py-2 font-mono text-xs font-semibold whitespace-pre-wrap text-indigo-700 dark:text-indigo-300">{r.python}</td>
                <td className="px-4 py-2 text-xs text-slate-600 dark:text-slate-400">{r.note && <InlineMd text={r.note} />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h3 className="mb-3 text-lg font-semibold">Hidden costs of Python built-ins</h3>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left dark:bg-slate-800/60">
              <tr>
                <th className="px-4 py-2.5">Looks like one step</th>
                <th className="px-4 py-2.5">Real cost</th>
                <th className="px-4 py-2.5">Why</th>
                <th className="px-4 py-2.5">In from-scratch labs</th>
              </tr>
            </thead>
            <tbody>
              {guardrails.map((g) => (
                <tr key={g.looksLike} className="print-break border-t border-slate-100 align-top dark:border-slate-800">
                  <td className="px-4 py-2 font-mono text-xs">{g.looksLike}</td>
                  <td className="px-4 py-2 font-mono font-semibold text-rose-600 dark:text-rose-400">{g.hiddenCost}</td>
                  <td className="px-4 py-2 text-slate-600 dark:text-slate-400">{g.why}</td>
                  <td className="px-4 py-2">
                    <InlineMd text={g.inLabs} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function CheatSheetPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="font-mono text-sm text-slate-500">Data Structures · 240112030 · Lesson 1 bridge</div>
          <h1 className="text-3xl font-bold tracking-tight">Python for Java/C++ Programmers</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">Pin it, print it, keep it next to the editor for the first weeks.</p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          <Printer size={16} /> Print / Save PDF
        </button>
      </header>
      <PythonBridgeSheet />
    </div>
  );
}
