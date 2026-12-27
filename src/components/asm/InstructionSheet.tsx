// Searchable 8086 reference: instructions, directives, DOS/BIOS interrupts,
// ASCII codes and colors. Used in the side drawer and on the reference page.
import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ChevronDown, ChevronRight, FlaskConical, Search } from "lucide-react";
import { directives, instructions, type FlagEffect, type InstrCategory, type InstrRef } from "../../data/asm/instructions";
import { colors, interrupts, type IntRef } from "../../data/asm/interrupts";
import { hex } from "../../lib/emu8086";
import { InlineMd } from "../common/Markdown";
import { CodeBlock } from "../common/CodeBlock";
import { TEXT_COLORS } from "./palette";

export type SheetTab = "instructions" | "directives" | "interrupts" | "codes";
const TABS: [SheetTab, string][] = [
  ["instructions", "Instructions"],
  ["directives", "Directives"],
  ["interrupts", "Interrupts"],
  ["codes", "ASCII & colors"],
];
const CATEGORIES = [...new Set(instructions.map((i) => i.category))] as InstrCategory[];
const GROUPS = [...new Set(interrupts.map((i) => i.group))];
const EFFECT: Record<FlagEffect, [string, string]> = {
  r: ["bg-indigo-600 text-white", "set by the result"],
  "0": ["bg-slate-300 text-slate-900 dark:bg-slate-600 dark:text-white", "always 0"],
  "1": ["bg-emerald-600 text-white", "always 1"],
  "?": ["bg-amber-200 text-amber-950 dark:bg-amber-800 dark:text-amber-50", "undefined"],
  "-": ["border border-slate-300 text-slate-500 dark:border-slate-700", "unchanged"],
};

const plain = (s: string) => s.toLowerCase().replace(/[`*]/g, "");
export const instrSlug = (i: InstrRef) => i.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const intSlug = (i: IntRef) => `${i.int} ${i.fn}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** Exact names first, then names that start with the query, then the rest. */
function rank(q: string, names: string[], text: string): number {
  if (!q) return 1;
  const n = names.map((x) => x.toLowerCase());
  if (n.includes(q)) return 4;
  if (n.some((x) => x.startsWith(q))) return 3;
  if (n.some((x) => x.includes(q))) return 2;
  return q.split(/\s+/).every((t) => text.includes(t)) ? 1 : 0;
}

function Flags({ i }: { i: InstrRef }) {
  if (typeof i.flags === "string") return <p className="text-sm">{i.flags === "unchanged" ? "No flags change." : <InlineMd text={i.flags} />}</p>;
  return (
    <div className="flex flex-wrap gap-1">
      {(Object.entries(i.flags) as [string, FlagEffect][]).map(([f, e]) => (
        <span key={f} title={`${f}F: ${EFFECT[e][1]}`} className={`rounded px-1.5 py-0.5 font-mono text-xs font-semibold ${EFFECT[e][0]}`}>
          {f}F {e === "-" ? "–" : e}
        </span>
      ))}
    </div>
  );
}

const Label = ({ children }: { children: ReactNode }) => <div className="mt-3 mb-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">{children}</div>;

function Row({ head, sub, tag, open, onToggle, children }: { head: ReactNode; sub: ReactNode; tag?: string; open: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <div className="border-b border-slate-200 last:border-0 dark:border-slate-800">
      <button type="button" aria-expanded={open} onClick={onToggle} className="flex w-full items-start gap-2 px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50">
        {open ? <ChevronDown size={16} className="mt-1 shrink-0" /> : <ChevronRight size={16} className="mt-1 shrink-0" />}
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <b className="font-mono">{head}</b>
            {tag && <span className="text-xs text-slate-500">{tag}</span>}
          </span>
          <span className="block text-sm text-slate-600 dark:text-slate-400">{sub}</span>
        </span>
      </button>
      {open && <div className="px-4 pb-4 @xl:pl-9">{children}</div>}
    </div>
  );
}

function Note({ text }: { text: string }) {
  return (
    <p className="mt-3 flex gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
      <AlertTriangle size={15} className="mt-0.5 shrink-0" />
      <span className="min-w-0">
        <InlineMd text={text} />
      </span>
    </p>
  );
}

const TryLink = ({ id }: { id: string }) => (
  <Link to={`/asm/workbench?try=${id}`} className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">
    <FlaskConical size={14} /> Open this example in the simulator
  </Link>
);

function AsciiAndColors() {
  const names: Record<number, string> = { 7: "BEL", 8: "BS", 9: "TAB", 10: "LF", 13: "CR", 27: "ESC", 32: "space" };
  const cells = [7, 8, 9, 10, 13, 27, ...Array.from({ length: 95 }, (_, i) => i + 32)];
  return (
    <div className="space-y-5 p-3">
      <div>
        <b>ASCII codes</b>
        <p className="text-sm text-slate-600 dark:text-slate-400">Digits start at 30h, capital letters at 41h, small letters at 61h. A small letter is its capital + 20h.</p>
        <div className="mt-2 grid grid-cols-5 gap-1 font-mono text-xs @xl:grid-cols-10">
          {cells.map((c) => (
            <div key={c} title={`decimal ${c}`} className="flex items-baseline justify-between rounded border border-slate-200 px-1.5 py-1 dark:border-slate-700">
              <b className="text-sm">{names[c] ?? String.fromCharCode(c)}</b>
              <span className="text-slate-500">{hex(c, 2)}</span>
            </div>
          ))}
        </div>
      </div>
      <div>
        <b>Color codes</b>
        <p className="text-sm text-slate-600 dark:text-slate-400">Text attribute = background × 16 + foreground. Example: 1Eh = yellow (0Eh) on blue (1).</p>
        <div className="mt-2 grid grid-cols-1 gap-1 text-sm @md:grid-cols-2">
          {colors.map((c, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="h-6 w-10 rounded border border-slate-300 dark:border-slate-600" style={{ background: TEXT_COLORS[i] }} />
              <span className="font-mono">{hex(i, 1)}h</span> {typeof c === "string" ? c : c.name}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function InstructionSheet({ initialTab = "instructions", initialQuery = "", autoFocus }: { initialTab?: SheetTab; initialQuery?: string; autoFocus?: boolean }) {
  const [tab, setTab] = useState<SheetTab>(initialTab);
  const [q, setQ] = useState(initialQuery);
  const [cat, setCat] = useState<string>("All");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const query = plain(q.trim());
  const toggle = (id: string) =>
    setOpen((s) => {
      const t = new Set(s);
      if (!t.delete(id)) t.add(id);
      return t;
    });
  const pick = <T,>(list: T[], names: (x: T) => string[], text: (x: T) => string) =>
    list
      .map((x) => ({ x, r: rank(query, names(x), plain(text(x))) }))
      .filter((e) => e.r)
      .sort((a, b) => b.r - a.r)
      .map((e) => e.x);

  const ins = useMemo(
    () => pick(instructions.filter((i) => cat === "All" || i.category === cat), (i) => [i.name, ...(i.aliases ?? [])], (i) => [i.name, i.category, i.summary, ...(i.aliases ?? []), ...i.operands, ...i.rules].join(" ")),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [query, cat],
  );
  const dirs = useMemo(() => pick(directives, (d) => [d.name], (d) => `${d.name} ${d.summary} ${d.syntax}`), [query]); // eslint-disable-line react-hooks/exhaustive-deps
  const ints = useMemo(
    () => pick(interrupts.filter((i) => cat === "All" || i.group === cat), (i) => [`${i.int} ${i.fn}`, i.int], (i) => [i.int, i.fn, i.title, ...i.input, ...i.output].join(" ")),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [query, cat],
  );
  const chips = tab === "instructions" ? CATEGORIES : tab === "interrupts" ? GROUPS : [];
  // A search that finds one entry opens it.
  const isOpen = (id: string, count: number) => open.has(id) !== (query !== "" && count === 1);
  const count = tab === "instructions" ? ins.length : tab === "directives" ? dirs.length : ints.length;

  return (
    <div className="@container flex min-h-0 flex-col">
      <div className="flex gap-1 overflow-x-auto border-b border-slate-200 px-2 dark:border-slate-800">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => {
              setTab(id);
              setCat("All");
            }}
            className={`shrink-0 border-b-2 px-2.5 py-2 text-sm font-medium ${tab === id ? "border-indigo-500 text-indigo-700 dark:text-indigo-300" : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab !== "codes" && (
        <div className="space-y-2 border-b border-slate-200 p-3 dark:border-slate-800">
          <label className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 dark:border-slate-700">
            <Search size={16} className="shrink-0 text-slate-400" />
            <input
              value={q}
              autoFocus={autoFocus}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key !== "Escape" && e.stopPropagation()}
              placeholder={tab === "interrupts" ? "Search, e.g. 09h or cursor" : "Search, e.g. MOV or multiply"}
              aria-label="Search the reference"
              className="w-full bg-transparent py-2 text-sm outline-none"
            />
            <span className="shrink-0 text-xs text-slate-500">{count} found</span>
          </label>
          {chips.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {["All", ...chips].map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={cat === c}
                  onClick={() => setCat(c)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${cat === c ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"}`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {tab === "instructions" &&
          ins.map((i) => (
            <Row key={i.name} head={[i.name, ...(i.aliases ?? [])].join(" / ")} tag={i.category} sub={<InlineMd text={i.summary} />} open={isOpen(i.name, ins.length)} onToggle={() => toggle(i.name)}>
              <Label>Operands</Label>
              <ul className="font-mono text-sm">
                {i.operands.map((o) => (
                  <li key={o}>{o === "No operands" ? <span className="font-sans">No operands</span> : `${i.name.split(/[ /]/)[0]} ${o}`}</li>
                ))}
              </ul>
              {i.rules.length > 0 && (
                <>
                  <Label>Rules</Label>
                  <ul className="list-disc space-y-0.5 pl-5 text-sm">
                    {i.rules.map((r) => (
                      <li key={r}>
                        <InlineMd text={r} />
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <Label>What it does</Label>
              <pre className="font-mono text-sm whitespace-pre-wrap">{i.operation}</pre>
              <Label>Flags</Label>
              <Flags i={i} />
              <Label>Example</Label>
              <CodeBlock code={i.example} lang="asm" title="example.asm" />
              <TryLink id={instrSlug(i)} />
              {i.note && <Note text={i.note} />}
            </Row>
          ))}
        {tab === "directives" &&
          dirs.map((d) => (
            <Row key={d.name} head={d.name} sub={<InlineMd text={d.summary} />} open={isOpen(d.name, dirs.length)} onToggle={() => toggle(d.name)}>
              <Label>Syntax</Label>
              <pre className="font-mono text-sm whitespace-pre-wrap">{d.syntax}</pre>
              <Label>Example</Label>
              <CodeBlock code={d.example} lang="asm" title="example.asm" />
            </Row>
          ))}
        {tab === "interrupts" &&
          ints.map((i) => {
            const id = intSlug(i);
            return (
              <Row key={id} head={`${i.int}${i.fn ? ` · ${i.fn}` : ""}`} sub={i.title} open={isOpen(id, ints.length)} onToggle={() => toggle(id)}>
                <Label>Put in</Label>
                <ul className="font-mono text-sm">{i.input.map((x) => <li key={x}>{x}</li>)}</ul>
                <Label>Get back</Label>
                <ul className="font-mono text-sm">{i.output.map((x) => <li key={x}>{x}</li>)}</ul>
                <Label>Example</Label>
                <CodeBlock code={i.example} lang="asm" title="example.asm" />
                {i.simulator && <TryLink id={id} />}
                <p className="mt-2 text-xs text-slate-500">
                  Works in: {["TASM / emu8086", i.simulator && "this simulator", i.online && "the online editor"].filter(Boolean).join(", ")}.
                </p>
                {i.note && <Note text={i.note} />}
              </Row>
            );
          })}
        {tab === "codes" && <AsciiAndColors />}
        {tab !== "codes" && count === 0 && <p className="p-6 text-center text-sm text-slate-500">Nothing matches “{q}”. Try a shorter word{cat !== "All" ? ` or the category All` : ""}.</p>}
        {tab === "instructions" && (
          <p className="flex flex-wrap gap-x-3 gap-y-1 px-3 py-3 text-xs text-slate-500">
            Flags: {Object.entries(EFFECT).map(([k, [cls, t]]) => <span key={k}><span className={`rounded px-1 font-mono ${cls}`}>{k === "-" ? "–" : k}</span> {t}</span>)}
          </p>
        )}
      </div>
    </div>
  );
}
