// Lesson 10: side-by-side search comparison in lockstep.
// Sequential, early-termination, move-to-front, transpose and binary search,
// each with a live comparison counter.

import { useMemo, useState } from "react";
import { Search, RotateCcw, Repeat } from "lucide-react";
import { StatPill, StepControls, VizButton, VizFrame, VizInput, VizNarration, cellTone, useStepper, type CellTone } from "./VizKit";

type AlgoKey = "seq" | "early" | "mtf" | "transpose" | "binary";

interface PFrame {
  arr: number[];
  hl: number | null;
  tone: CellTone;
  low?: number;
  mid?: number;
  high?: number;
  comps: number;
  text: string;
  done: boolean;
  found?: boolean;
}

interface Panel {
  key: AlgoKey;
  title: string;
  note: string;
  frames: PFrame[];
}

function sequential(arr: number[], t: number): PFrame[] {
  const f: PFrame[] = [];
  let comps = 0;
  for (let i = 0; i < arr.length; i++) {
    comps++;
    if (arr[i] === t) {
      f.push({ arr, hl: i, tone: "found", comps, text: `list[${i}] == ${t}: found after ${comps} comparison${comps > 1 ? "s" : ""}.`, done: true, found: true });
      return f;
    }
    f.push({ arr, hl: i, tone: "active", comps, text: `list[${i}] = ${arr[i]} ≠ ${t}, keep going.`, done: false });
  }
  f.push({ arr, hl: null, tone: "danger", comps, text: `Reached the end: not found (${comps} comparisons, the worst case).`, done: true, found: false });
  return f;
}

function early(sorted: number[], t: number): PFrame[] {
  const f: PFrame[] = [];
  let comps = 0;
  for (let i = 0; i < sorted.length; i++) {
    comps++;
    if (sorted[i] === t) {
      f.push({ arr: sorted, hl: i, tone: "found", comps, text: `Found at index ${i}.`, done: true, found: true });
      return f;
    }
    if (sorted[i] > t) {
      f.push({ arr: sorted, hl: i, tone: "danger", comps, text: `${sorted[i]} > ${t}: the list is sorted, so ${t} can't appear later. Stop early.`, done: true, found: false });
      return f;
    }
    f.push({ arr: sorted, hl: i, tone: "active", comps, text: `${sorted[i]} < ${t}, keep going.`, done: false });
  }
  f.push({ arr: sorted, hl: null, tone: "danger", comps, text: "Reached the end: not found.", done: true, found: false });
  return f;
}

function selfOrganizing(arr: number[], t: number, kind: "mtf" | "transpose"): { frames: PFrame[]; next: number[] } {
  const f = sequential(arr, t);
  const last = f[f.length - 1];
  if (!last.found || last.hl === null || last.hl === 0) {
    if (last.found && last.hl === 0) last.text += " Already at the front: no reorder.";
    return { frames: f, next: arr };
  }
  const i = last.hl;
  const next = [...arr];
  let dest: number;
  if (kind === "mtf") {
    const [x] = next.splice(i, 1);
    next.unshift(x);
    dest = 0;
  } else {
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    dest = i - 1;
  }
  last.done = false;
  f.push({
    arr: next,
    hl: dest,
    tone: "accent",
    comps: last.comps,
    text: kind === "mtf" ? `Move-to-Front: ${t} jumps to index 0, so the next search for it costs 1 comparison.` : `Transpose: swap ${t} one place toward the front (index ${dest}).`,
    done: true,
    found: true,
  });
  return { frames: f, next };
}

function binary(sorted: number[], t: number): PFrame[] {
  const f: PFrame[] = [];
  let low = 0;
  let high = sorted.length - 1;
  let comps = 0;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    comps++;
    if (sorted[mid] === t) {
      f.push({ arr: sorted, hl: mid, tone: "found", low, mid, high, comps, text: `mid = (${low} + ${high}) // 2 = ${mid}; list[mid] == ${t}: found!`, done: true, found: true });
      return f;
    }
    if (t < sorted[mid]) {
      f.push({ arr: sorted, hl: mid, tone: "active", low, mid, high, comps, text: `mid = ${mid}; ${t} < ${sorted[mid]}, so high = mid - 1 = ${mid - 1}. Half the list is gone.`, done: false });
      high = mid - 1;
    } else {
      f.push({ arr: sorted, hl: mid, tone: "active", low, mid, high, comps, text: `mid = ${mid}; ${t} > ${sorted[mid]}, so low = mid + 1 = ${mid + 1}. Half the list is gone.`, done: false });
      low = mid + 1;
    }
  }
  f.push({ arr: sorted, hl: null, tone: "danger", low, high, comps, text: `low (${low}) > high (${high}): the range is empty, not found.`, done: true, found: false });
  return f;
}

interface Run {
  target: number;
  panels: Panel[];
}

function makeRun(base: number[], mtfList: number[], trList: number[], t: number) {
  const sorted = [...base].sort((a, b) => a - b);
  const m = selfOrganizing(mtfList, t, "mtf");
  const tr = selfOrganizing(trList, t, "transpose");
  const panels: Panel[] = [
    { key: "seq", title: "Sequential (unsorted)", note: "O(n)", frames: sequential(base, t) },
    { key: "early", title: "Sequential + early termination (sorted)", note: "O(n), stops early when missing", frames: early(sorted, t) },
    { key: "mtf", title: "Move-to-Front (self-organizing)", note: "adapts to repeated searches", frames: m.frames },
    { key: "transpose", title: "Transpose (self-organizing)", note: "adapts gradually", frames: tr.frames },
    { key: "binary", title: "Binary search (sorted)", note: "O(log n)", frames: binary(sorted, t) },
  ];
  return { run: { target: t, panels } as Run, mtf: m.next, tr: tr.next };
}

function parseList(s: string): number[] {
  const seen = new Set<number>();
  const out: number[] = [];
  for (const tok of s.split(/[\s,]+/)) {
    const v = Number.parseInt(tok, 10);
    if (Number.isFinite(v) && !seen.has(v) && out.length < 14) {
      seen.add(v);
      out.push(v);
    }
  }
  return out;
}

const DEFAULT = [42, 7, 19, 73, 4, 88, 23, 56, 15, 61];

function PanelView({ panel, step }: { panel: Panel; step: number }) {
  const fr = panel.frames[Math.min(step, panel.frames.length - 1)];
  const finished = step >= panel.frames.length - 1;
  const outOfRange = (i: number) => fr.low !== undefined && fr.high !== undefined && (i < fr.low || i > fr.high);
  return (
    <div className={`rounded-xl border p-3 transition-all ${finished ? (fr.found ? "border-emerald-300 dark:border-emerald-800" : "border-rose-300 dark:border-rose-800") : "border-slate-200 dark:border-slate-700"}`}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-semibold">{panel.title}</span>
          <span className="ml-2 text-xs text-slate-500">{panel.note}</span>
        </div>
        <StatPill label="comparisons" value={fr.comps} tone={finished ? (fr.found ? "good" : "bad") : "default"} />
      </div>
      <div className="flex flex-wrap gap-1">
        {fr.arr.map((v, i) => {
          let tone: CellTone = "filled";
          if (fr.hl === i) tone = fr.tone;
          else if (panel.key === "binary" && outOfRange(i)) tone = "muted";
          return (
            <div key={i} className="flex flex-col items-center">
              <div className={`flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-base font-semibold transition-all duration-300 ${cellTone[tone]}`}>{v}</div>
              <span className="font-mono text-[0.65rem] text-slate-400">{i}</span>
              {panel.key === "binary" && (
                <span className="h-4 font-mono text-[0.65rem] font-bold leading-4">
                  {[fr.low === i && "low", fr.mid === i && "mid", fr.high === i && "high"].filter(Boolean).map((l) => (
                    <span key={String(l)} className={l === "mid" ? "text-amber-600 dark:text-amber-300" : "text-indigo-600 dark:text-indigo-300"}>
                      {l}{" "}
                    </span>
                  ))}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{fr.text}</p>
    </div>
  );
}

export default function SearchStepper() {
  const [listText, setListText] = useState(DEFAULT.join(", "));
  const [base, setBase] = useState<number[]>(DEFAULT);
  const [targetText, setTargetText] = useState("56");
  const [mtfList, setMtfList] = useState<number[]>(DEFAULT);
  const [trList, setTrList] = useState<number[]>(DEFAULT);
  const [totals, setTotals] = useState<Record<AlgoKey, number>>({ seq: 0, early: 0, mtf: 0, transpose: 0, binary: 0 });
  const [searches, setSearches] = useState(0);
  const [run, setRun] = useState<Run>(() => makeRun(DEFAULT, DEFAULT, DEFAULT, 56).run);

  const steps = useMemo(() => {
    const total = Math.max(...run.panels.map((p) => p.frames.length));
    return Array.from({ length: total }, (_, i) => i);
  }, [run]);
  const stepper = useStepper(steps, 1000);

  const target = Number.parseInt(targetText, 10);
  const validTarget = Number.isFinite(target);

  const doSearch = (times: number) => {
    if (!validTarget) return;
    let m = mtfList;
    let tr = trList;
    const add: Record<AlgoKey, number> = { seq: 0, early: 0, mtf: 0, transpose: 0, binary: 0 };
    let last: Run | null = null;
    for (let k = 0; k < times; k++) {
      const r = makeRun(base, m, tr, target);
      m = r.mtf;
      tr = r.tr;
      last = r.run;
      r.run.panels.forEach((p) => (add[p.key] += p.frames[p.frames.length - 1].comps));
    }
    setMtfList(m);
    setTrList(tr);
    setTotals((t) => ({ seq: t.seq + add.seq, early: t.early + add.early, mtf: t.mtf + add.mtf, transpose: t.transpose + add.transpose, binary: t.binary + add.binary }));
    setSearches((s) => s + times);
    // Animate the last search. For a repeat, show the state before the final search.
    if (last) setRun(last);
  };

  const loadList = () => {
    const l = parseList(listText);
    if (!l.length) return;
    setBase(l);
    setMtfList(l);
    setTrList(l);
    setTotals({ seq: 0, early: 0, mtf: 0, transpose: 0, binary: 0 });
    setSearches(0);
    const t = validTarget ? target : l[0];
    setRun(makeRun(l, l, l, t).run);
  };

  const leader = useMemo(() => {
    const finals = run.panels.map((p) => ({ key: p.key, title: p.title, c: p.frames[p.frames.length - 1].comps }));
    return finals.reduce((a, b) => (b.c < a.c ? b : a));
  }, [run]);

  return (
    <VizFrame
      title="Search Algorithms Side by Side"
      subtitle="Same target, five strategies, one shared clock. Count the comparisons."
      stats={
        <>
          <StatPill label="target" value={run.target} />
          <StatPill label="n" value={base.length} />
          <StatPill label="searches" value={searches} />
        </>
      }
      controls={
        <>
          <VizInput label="list" value={listText} onChange={setListText} onEnter={loadList} width="w-64" />
          <VizButton onClick={loadList}>
            <RotateCcw size={16} /> Load list
          </VizButton>
          <VizInput label="target" value={targetText} onChange={setTargetText} onEnter={() => doSearch(1)} width="w-16" />
          <VizButton variant="primary" onClick={() => doSearch(1)} disabled={!validTarget}>
            <Search size={16} /> Search
          </VizButton>
          <VizButton onClick={() => doSearch(5)} disabled={!validTarget} title="Run the same search 5 times to watch the self-organizing lists adapt">
            <Repeat size={16} /> Repeat ×5
          </VizButton>
          <div className="ml-auto">
            <StepControls {...stepper} />
          </div>
        </>
      }
      footer={
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold">Total comparisons over {searches} search{searches === 1 ? "" : "es"}:</span>
          {run.panels.map((p) => (
            <StatPill key={p.key} label={p.title.split(" (")[0]} value={totals[p.key]} />
          ))}
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        {run.panels.map((p) => (
          <PanelView key={p.key} panel={p} step={stepper.index} />
        ))}
      </div>
      <VizNarration>
        {stepper.atEnd
          ? `Fewest comparisons this time: ${leader.title} (${leader.c}). Search the same target again: Move-to-Front drops to 1 comparison immediately, while Transpose improves one step at a time.`
          : "Press Play or step through. Every panel advances one comparison per step."}
      </VizNarration>
    </VizFrame>
  );
}
