// Lesson 6: sorted vs. unsorted array-based list with animated shifting.
import { useEffect, useState } from "react";
import { VizFrame, VizButton, VizInput, StatPill, VizNarration, StepControls, cellTone, useStepper, type CellTone } from "./VizKit";

const CAP = 10;
type Mode = "sorted" | "unsorted";

interface Frame {
  cells: (number | null)[];
  length: number;
  tones: Record<number, CellTone>;
  pointer?: { index: number; label: string };
  narration: string;
  code: string;
  comparisons: number;
  shifts: number;
}

function pad(items: number[]): (number | null)[] {
  return Array.from({ length: CAP }, (_, i) => (i < items.length ? items[i] : null));
}

function sortedInsert(items: number[], v: number): { frames: Frame[]; result: number[] } {
  const cells = pad(items);
  const n = items.length;
  const frames: Frame[] = [];
  let comps = 0;
  let shifts = 0;
  let loc = 0;
  frames.push({ cells: [...cells], length: n, tones: {}, narration: `insert_item(${v}): first find where ${v} belongs.`, code: "location = 0", comparisons: 0, shifts: 0, pointer: { index: 0, label: "location" } });
  while (loc < n) {
    comps++;
    const less = (cells[loc] as number) < v;
    frames.push({
      cells: [...cells],
      length: n,
      tones: { [loc]: less ? "active" : "found" },
      pointer: { index: loc, label: "location" },
      narration: less ? `items[${loc}] = ${cells[loc]} < ${v}, so keep moving.` : `items[${loc}] = ${cells[loc]} ≥ ${v}, so ${v} goes at index ${loc}.`,
      code: "while location < length and items[location] < item:",
      comparisons: comps,
      shifts,
    });
    if (!less) break;
    loc++;
  }
  if (loc === n) {
    frames.push({ cells: [...cells], length: n, tones: {}, pointer: { index: loc, label: "location" }, narration: `Reached the end: ${v} is the largest, so no shifting is needed.`, code: "location == length", comparisons: comps, shifts });
  }
  for (let i = n; i > loc; i--) {
    cells[i] = cells[i - 1];
    shifts++;
    frames.push({
      cells: [...cells],
      length: n,
      tones: { [i]: "accent", [i - 1]: "muted" },
      pointer: { index: loc, label: "location" },
      narration: `Shift right: items[${i}] = items[${i - 1}] (${cells[i]}).`,
      code: `for i in range(length, location, -1): items[i] = items[i-1]`,
      comparisons: comps,
      shifts,
    });
  }
  cells[loc] = v;
  frames.push({ cells: [...cells], length: n + 1, tones: { [loc]: "found" }, pointer: { index: loc, label: "location" }, narration: `items[${loc}] = ${v}; length += 1. Total: ${comps} comparison(s), ${shifts} shift(s).`, code: "items[location] = item; length += 1", comparisons: comps, shifts });
  const result = [...items.slice(0, loc), v, ...items.slice(loc)];
  return { frames, result };
}

function sortedDelete(items: number[], v: number): { frames: Frame[]; result: number[] } {
  const cells = pad(items);
  const n = items.length;
  const frames: Frame[] = [];
  let comps = 0;
  let shifts = 0;
  let loc = 0;
  let found = -1;
  while (loc < n) {
    comps++;
    const c = cells[loc] as number;
    if (c === v) {
      found = loc;
      frames.push({ cells: [...cells], length: n, tones: { [loc]: "danger" }, pointer: { index: loc, label: "location" }, narration: `items[${loc}] == ${v}: found it.`, code: "if items[location] == item:", comparisons: comps, shifts });
      break;
    }
    if (c > v) {
      frames.push({ cells: [...cells], length: n, tones: { [loc]: "active" }, pointer: { index: loc, label: "location" }, narration: `items[${loc}] = ${c} > ${v}. The list is sorted, so ${v} cannot appear later. Stop early.`, code: "elif items[location] > item: break", comparisons: comps, shifts });
      break;
    }
    frames.push({ cells: [...cells], length: n, tones: { [loc]: "active" }, pointer: { index: loc, label: "location" }, narration: `items[${loc}] = ${c} < ${v}, so keep searching.`, code: "location += 1", comparisons: comps, shifts });
    loc++;
  }
  if (found < 0) {
    frames.push({ cells: [...cells], length: n, tones: {}, narration: `${v} is not in the list. Nothing to delete (${comps} comparison(s)).`, code: "# not found", comparisons: comps, shifts });
    return { frames, result: items };
  }
  for (let i = found; i < n - 1; i++) {
    cells[i] = cells[i + 1];
    shifts++;
    frames.push({ cells: [...cells], length: n, tones: { [i]: "accent", [i + 1]: "muted" }, narration: `Shift left: items[${i}] = items[${i + 1}] (${cells[i]}).`, code: "for i in range(location, length - 1): items[i] = items[i+1]", comparisons: comps, shifts });
  }
  cells[n - 1] = null;
  frames.push({ cells: [...cells], length: n - 1, tones: {}, narration: `Clear the old last slot and length -= 1. Total: ${comps} comparison(s), ${shifts} shift(s). Order is preserved.`, code: "items[length-1] = None; length -= 1", comparisons: comps, shifts });
  return { frames, result: items.filter((_, i) => i !== found) };
}

function unsortedInsert(items: number[], v: number): { frames: Frame[]; result: number[] } {
  const cells = pad(items);
  const n = items.length;
  cells[n] = v;
  return {
    frames: [
      { cells: pad(items), length: n, tones: {}, pointer: { index: n, label: "length" }, narration: `Unsorted: order doesn't matter, so put ${v} at index length (${n}).`, code: "items[length] = item", comparisons: 0, shifts: 0 },
      { cells, length: n + 1, tones: { [n]: "found" }, narration: `Done in O(1): 0 comparisons, 0 shifts.`, code: "length += 1", comparisons: 0, shifts: 0 },
    ],
    result: [...items, v],
  };
}

function unsortedDelete(items: number[], v: number): { frames: Frame[]; result: number[] } {
  const cells = pad(items);
  const n = items.length;
  const frames: Frame[] = [];
  let comps = 0;
  for (let loc = 0; loc < n; loc++) {
    comps++;
    if (cells[loc] === v) {
      frames.push({ cells: [...cells], length: n, tones: { [loc]: "danger" }, pointer: { index: loc, label: "location" }, narration: `items[${loc}] == ${v}: found it.`, code: "if items[location] == item:", comparisons: comps, shifts: 0 });
      frames.push({ cells: [...cells], length: n, tones: { [loc]: "danger", [n - 1]: "accent" }, narration: `Unsorted trick: copy the LAST item (${cells[n - 1]}) into the hole. There is no shifting.`, code: "items[location] = items[length - 1]", comparisons: comps, shifts: 0 });
      cells[loc] = cells[n - 1];
      cells[n - 1] = null;
      const result = [...items];
      result[loc] = items[n - 1];
      result.pop();
      frames.push({ cells: [...cells], length: n - 1, tones: { [loc]: "found" }, narration: `length -= 1. ${comps} comparison(s), 0 shifts, but the order changed.`, code: "length -= 1", comparisons: comps, shifts: 0 });
      return { frames, result };
    }
    frames.push({ cells: [...cells], length: n, tones: { [loc]: "active" }, pointer: { index: loc, label: "location" }, narration: `items[${loc}] = ${cells[loc]} ≠ ${v}. Unsorted means no early exit: keep going.`, code: "location += 1", comparisons: comps, shifts: 0 });
  }
  frames.push({ cells: [...cells], length: n, tones: {}, narration: `${v} not found after checking all ${n} items.`, code: "# not found", comparisons: comps, shifts: 0 });
  return { frames, result: items };
}

const SORTED_START = [8, 15, 23, 42, 57, 71];
const UNSORTED_START = [42, 8, 71, 15, 57, 23];

function idle(items: number[], text: string): Frame[] {
  return [{ cells: pad(items), length: items.length, tones: {}, narration: text, code: "", comparisons: 0, shifts: 0 }];
}

export default function SortedArrayListViz() {
  const [mode, setMode] = useState<Mode>("sorted");
  const [items, setItems] = useState<number[]>(SORTED_START);
  const [frames, setFrames] = useState<Frame[]>(() => idle(SORTED_START, "A sorted list on a fixed array (capacity 10). Insert 30 to watch the shifting."));
  const [value, setValue] = useState("30");
  const [totals, setTotals] = useState({ comparisons: 0, shifts: 0 });
  const st = useStepper(frames, 750);
  const f = st.frame;

  useEffect(() => {
    if (frames.length > 1) st.toggle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frames]);

  const run = (kind: "insert" | "delete") => {
    const v = Number(value);
    if (!Number.isFinite(v) || value.trim() === "") {
      setFrames(idle(items, "Enter a number."));
      return;
    }
    if (kind === "insert" && items.length >= CAP) {
      setFrames(idle(items, `FullListError: the array holds at most ${CAP} items.`));
      return;
    }
    const fn = mode === "sorted" ? (kind === "insert" ? sortedInsert : sortedDelete) : kind === "insert" ? unsortedInsert : unsortedDelete;
    const r = fn(items, v);
    const lastF = r.frames[r.frames.length - 1];
    setTotals((t) => ({ comparisons: t.comparisons + lastF.comparisons, shifts: t.shifts + lastF.shifts }));
    setItems(r.result);
    setFrames(r.frames);
    if (kind === "insert") setValue(String(Math.floor(Math.random() * 99) + 1));
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    const start = m === "sorted" ? SORTED_START : UNSORTED_START;
    setItems(start);
    setTotals({ comparisons: 0, shifts: 0 });
    setFrames(
      idle(
        start,
        m === "sorted"
          ? "Sorted mode: insert and delete must keep the order, so elements shift. O(n)."
          : "Unsorted mode: insert at the end in O(1); delete moves the last item into the hole.",
      ),
    );
  };

  return (
    <VizFrame
      title={mode === "sorted" ? "Sorted array-based list (SortedType)" : "Unsorted array-based list (UnsortedType)"}
      subtitle="Every shift is real work that Python's list.insert() would hide from you."
      stats={
        <>
          <StatPill label="length" value={f.length} />
          <StatPill label="comparisons (this op)" value={f.comparisons} />
          <StatPill label="shifts (this op)" value={f.shifts} tone={f.shifts ? "warn" : "default"} />
          <StatPill label="total shifts" value={totals.shifts} />
        </>
      }
      controls={
        <>
          <div className="mr-2 inline-flex overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700">
            {(["sorted", "unsorted"] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                className={`px-3 py-1.5 text-sm font-medium capitalize transition ${
                  mode === m ? "bg-indigo-600 text-white" : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <VizInput value={value} onChange={setValue} onEnter={() => run("insert")} label="item" width="w-16" />
          <VizButton onClick={() => run("insert")} variant="primary">insert_item</VizButton>
          <VizButton onClick={() => run("delete")} variant="danger">delete_item</VizButton>
          <div className="ml-auto">
            <StepControls {...st} />
          </div>
        </>
      }
    >
      <div className="flex justify-center">
        <div className="flex gap-1.5">
          {f.cells.map((c, i) => {
            const tone: CellTone = f.tones[i] ?? (i < f.length ? "filled" : "empty");
            return (
              <div key={i} className="flex flex-col items-center">
                <div className="h-6 font-mono text-xs font-bold text-indigo-600 dark:text-indigo-300">
                  {f.pointer?.index === i ? f.pointer.label : ""}
                </div>
                <div
                  key={`${i}-${c}`}
                  className={`flex h-14 w-14 items-center justify-center rounded-lg border-2 font-mono text-xl font-bold transition-all duration-300 ${cellTone[tone]} ${tone === "accent" || tone === "found" ? "animate-pop" : ""}`}
                >
                  {c ?? (i < f.length ? "" : "·")}
                </div>
                <span className="mt-1 font-mono text-xs text-slate-500">[{i}]</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-3 text-center font-mono text-xs text-slate-500">
        length = {f.length} · capacity = {CAP} · slots ≥ length are unused
      </div>
      <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto]">
        <VizNarration>{f.narration}</VizNarration>
        {f.code && <code className="mt-4 self-start rounded-lg bg-slate-900 px-4 py-2 font-mono text-sm text-emerald-300 dark:bg-black">{f.code}</code>}
      </div>
    </VizFrame>
  );
}
