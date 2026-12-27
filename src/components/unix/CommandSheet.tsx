// Searchable command reference: on its own page and in the side drawer.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import type { UnixCommand } from "../../types/content";
import { unixTag } from "../../data/unix";
import { unixCommands } from "../../data/unix/commands";
import { manualPage } from "../../data/unix/manual";
import { createMachine, run } from "../../lib/shell";
import { InlineMd } from "../common/Markdown";
import { Badge } from "../common/ui";
import { CopyButton } from "../common/CodeBlock";
import { Output } from "./Ansi";

function rank(c: UnixCommand, q: string): number {
  if (!q) return 1;
  if (c.name === q) return 100;
  if (c.name.startsWith(q)) return 50;
  const all = `${c.name} ${c.summary} ${c.syntax} ${c.options.map((o) => `${o.flag} ${o.meaning}`).join(" ")} ${c.note ?? ""}`.toLowerCase();
  return q.split(/\s+/).every((w) => all.includes(w)) ? (c.summary.toLowerCase().includes(q) ? 10 : 1) : 0;
}

function Entry({ c, open, onToggle }: { c: UnixCommand; open: boolean; onToggle: () => void }) {
  const out = useMemo(() => {
    if (!open) return "";
    try {
      const m = createMachine({ setup: c.setup, interactive: true, manual: manualPage });
      return run(m, c.example, { tty: true, onEvent: (e) => (e.t === "page" || e.t === "edit" ? null : undefined) }).all;
    } catch {
      return "";
    }
  }, [open, c]);
  return (
    <li className="border-b border-slate-200 last:border-0 dark:border-slate-800">
      <button type="button" aria-expanded={open} onClick={onToggle} className="flex w-full items-start gap-2 px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60">
        {open ? <ChevronDown size={16} className="mt-1 shrink-0 text-slate-400" /> : <ChevronRight size={16} className="mt-1 shrink-0 text-slate-400" />}
        <b className="w-24 shrink-0 font-mono break-words text-indigo-700 dark:text-indigo-300">{c.name}</b>
        <span className="min-w-0 text-sm text-slate-600 dark:text-slate-300">
          <InlineMd text={c.summary} />
        </span>
      </button>
      {open && (
        <div className="space-y-3 px-4 pb-4 sm:pl-9">
          <code className="block font-mono text-sm break-words whitespace-pre-wrap">{c.syntax}</code>
          {c.options.length > 0 && (
            <table className="w-full text-sm">
              <tbody>
                {c.options.map((o) => (
                  <tr key={o.flag} className="border-t border-slate-100 align-top dark:border-slate-800">
                    <td className="py-1 pr-4 font-mono font-semibold whitespace-nowrap max-sm:whitespace-normal">{o.flag}</td>
                    <td className="w-full py-1">
                      <InlineMd text={o.meaning} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="rounded-xl bg-slate-950 px-3 py-2 text-slate-100">
            <div className="flex items-start justify-between gap-2">
              <pre className="min-w-0 overflow-x-auto font-mono text-sm">
                <span className="text-emerald-400">$ </span>
                {c.example}
              </pre>
              <CopyButton text={c.example} />
            </div>
            {out && <Output text={out} className="mt-1 text-slate-300" />}
          </div>
          {c.note && (
            <p className="text-sm">
              <InlineMd text={c.note} />
            </p>
          )}
          <div className="flex flex-wrap gap-1.5">
            {c.lessons.map((n) => (
              <Link key={n} to={`/unix/lesson/${n}`} className="hover:opacity-75">
                <Badge tone="indigo">{unixTag(n)}</Badge>
              </Link>
            ))}
          </div>
        </div>
      )}
    </li>
  );
}

export function CommandSheet({ initialQuery = "", autoFocus }: { initialQuery?: string; autoFocus?: boolean }) {
  const [q, setQ] = useState(initialQuery);
  const [group, setGroup] = useState("");
  const [open, setOpen] = useState<string | null>(initialQuery || null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (autoFocus) input.current?.focus();
  }, [autoFocus]);
  const groups = [...new Set(unixCommands.map((c) => c.category))];
  const term = q.trim().toLowerCase();
  const list = unixCommands.map((c) => ({ c, r: rank(c, term) })).filter((x) => x.r && (!group || x.c.category === group));
  const show = term ? [{ name: "", items: list.sort((a, b) => b.r - a.r).map((x) => x.c) }] : groups.map((name) => ({ name, items: list.filter((x) => x.c.category === name).map((x) => x.c) }));
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="space-y-2 border-b border-slate-200 p-3 dark:border-slate-800">
        <label className="flex items-center gap-2 rounded-xl border border-slate-300 px-3 dark:border-slate-700">
          <Search size={16} className="text-slate-400" />
          <input
            ref={input}
            value={q}
            placeholder="Search: grep, permissions, -r, count lines…"
            aria-label="Search commands"
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Escape") e.stopPropagation();
            }}
            className="w-full bg-transparent py-2 outline-none"
          />
        </label>
        <div className="flex flex-wrap gap-1">
          {["", ...groups].map((g) => (
            <button key={g} type="button" onClick={() => setGroup(g)} className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${g === group ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"}`}>
              {g || "All"}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {show
          .filter((s) => s.items.length)
          .map((s) => (
            <section key={s.name}>
              {s.name && <h2 className="bg-slate-100 px-4 py-1 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:bg-slate-800/70 dark:text-slate-400">{s.name}</h2>}
              <ul>
                {s.items.map((c) => (
                  <Entry key={c.name} c={c} open={open === c.name} onToggle={() => setOpen(open === c.name ? null : c.name)} />
                ))}
              </ul>
            </section>
          ))}
        {!list.length && <p className="p-6 text-center text-sm text-slate-500">No command matches “{q}”.</p>}
      </div>
    </div>
  );
}
