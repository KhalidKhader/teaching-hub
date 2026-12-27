// CLO / CSLO coverage matrix: rows are lessons or weeks, columns are outcomes.
// ✓ = mapped in the official syllabus schedule, ○ = also practiced in the hub.
import { Link } from "react-router-dom";
import type { Clo } from "../../types/content";

export interface CloRow {
  label: string;
  sub?: string;
  to?: string;
  official: string[];
  practiced?: string[];
}

export function CloMatrix({ clos, rows, note }: { clos: Clo[]; rows: CloRow[]; note?: string }) {
  const totals = clos.map((c) => rows.filter((r) => r.official.includes(c.id)).length);
  const practicedTotals = clos.map((c) => rows.filter((r) => r.practiced?.includes(c.id)).length);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {clos.map((c) => (
          <div key={c.id} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-900">
            <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{c.id}</span>{" "}
            <span className="font-semibold">{c.verb}</span> {c.text}
          </div>
        ))}
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/60">
            <tr>
              <th className="px-4 py-2.5 text-left font-semibold">Module</th>
              {clos.map((c) => (
                <th key={c.id} className="w-24 px-2 py-2.5 text-center font-mono font-semibold">
                  {c.id}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-slate-100 dark:border-slate-800">
                <td className="px-4 py-2">
                  {r.to ? (
                    <Link to={r.to} className="font-medium hover:text-indigo-600 hover:underline dark:hover:text-indigo-400">
                      {r.label}
                    </Link>
                  ) : (
                    <span className="font-medium">{r.label}</span>
                  )}
                  {r.sub && <span className="ml-2 text-xs text-slate-500">{r.sub}</span>}
                </td>
                {clos.map((c) => {
                  const off = r.official.includes(c.id);
                  const pr = r.practiced?.includes(c.id);
                  return (
                    <td key={c.id} className="px-2 py-2 text-center">
                      {off ? (
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 font-bold text-white" title="Official syllabus mapping">
                          ✓
                        </span>
                      ) : pr ? (
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-indigo-300 text-indigo-500 dark:border-indigo-700" title="Also practiced">
                          ○
                        </span>
                      ) : (
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-slate-200 bg-slate-50 text-xs dark:border-slate-700 dark:bg-slate-800/60">
            <tr>
              <td className="px-4 py-2 font-semibold">Coverage (✓ official / ○ practiced)</td>
              {clos.map((c, i) => (
                <td key={c.id} className="px-2 py-2 text-center font-mono">
                  {totals[i]} / {practicedTotals[i]}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="text-xs text-slate-500">
        <span className="font-semibold">✓</span> mapped in the official syllabus schedule · <span className="font-semibold">○</span> additionally practiced in this
        hub's labs and quizzes. {note}
      </p>
    </div>
  );
}
