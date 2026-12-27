// Lesson 3: circular array queue drawn as a ring, with front / rear / count.
import { useState } from "react";
import { VizFrame, VizButton, VizInput, VizSelect, StatPill, VizLog, VizNarration, cellTone } from "./VizKit";

interface QState {
  cap: number;
  items: (string | null)[];
  front: number;
  rear: number;
  count: number;
}

function fresh(cap: number): QState {
  return { cap, items: Array(cap).fill(null), front: 0, rear: cap - 1, count: 0 };
}

function preset(): QState {
  // capacity 6, items placed so the next enqueues wrap around
  return { cap: 6, items: [null, null, null, "A", "B", "C"], front: 3, rear: 5, count: 3 };
}

type Flash = { i: number; kind: "enq" | "deq" | "err" | "wrap" } | null;

export default function CircularQueueViz() {
  const [q, setQ] = useState<QState>(preset);
  const [input, setInput] = useState("D");
  const [log, setLog] = useState<string[]>([]);
  const [calc, setCalc] = useState<{ text: string; wrap: boolean; err?: boolean }>({
    text: "front = 3, rear = 5, count = 3. The next enqueue computes rear = (5 + 1) % 6 = 0 and wraps around.",
    wrap: false,
  });
  const [flash, setFlash] = useState<Flash>(null);

  const record = (text: string) => setLog((l) => [text, ...l].slice(0, 40));

  const enqueue = () => {
    const v = input.trim() || "?";
    if (q.count === q.cap) {
      setCalc({ text: `enqueue(${v}) → FullQueueError: count == capacity (${q.cap})`, wrap: false, err: true });
      setFlash({ i: q.rear, kind: "err" });
      return record(`enqueue(${v}) → FullQueueError`);
    }
    const newRear = (q.rear + 1) % q.cap;
    const wrap = q.rear + 1 >= q.cap;
    const items = [...q.items];
    items[newRear] = v;
    setQ({ ...q, items, rear: newRear, count: q.count + 1 });
    setFlash({ i: newRear, kind: wrap ? "wrap" : "enq" });
    const text = `enqueue(${v}): rear = (rear + 1) % capacity = (${q.rear} + 1) % ${q.cap} = ${newRear}; items[${newRear}] = ${v}; count = ${q.count + 1}`;
    setCalc({ text: wrap ? text + "  ↺ wrapped around to index 0!" : text, wrap });
    record(text);
    // next letter
    const code = v.length === 1 && /[A-Y]/.test(v) ? String.fromCharCode(v.charCodeAt(0) + 1) : v;
    setInput(code);
  };

  const dequeue = () => {
    if (q.count === 0) {
      setCalc({ text: "dequeue() → EmptyQueueError: count == 0", wrap: false, err: true });
      setFlash({ i: q.front, kind: "err" });
      return record("dequeue() → EmptyQueueError");
    }
    const v = q.items[q.front];
    const newFront = (q.front + 1) % q.cap;
    const wrap = q.front + 1 >= q.cap;
    const items = [...q.items];
    items[q.front] = null;
    setQ({ ...q, items, front: newFront, count: q.count - 1 });
    setFlash({ i: q.front, kind: "deq" });
    const text = `dequeue(): item = items[${q.front}] (${v}); front = (${q.front} + 1) % ${q.cap} = ${newFront}; count = ${q.count - 1}; return ${v}`;
    setCalc({ text: wrap ? text + "  ↺ front wrapped to 0!" : text, wrap });
    record(text);
  };

  const changeCap = (c: string) => {
    const n = Number(c);
    setQ(fresh(n));
    setFlash(null);
    setInput("A");
    setCalc({ text: `QueType(${n}): front = 0, rear = capacity - 1 = ${n - 1}, count = 0`, wrap: false });
    record(`QueType(capacity=${n})`);
  };

  // ring geometry
  const size = 360;
  const c = size / 2;
  const R = 120;
  const slotR = 30;
  const pos = (i: number, r = R) => {
    const a = (2 * Math.PI * i) / q.cap - Math.PI / 2;
    return { x: c + r * Math.cos(a), y: c + r * Math.sin(a) };
  };

  const slotClass = (i: number) => {
    if (flash?.i === i) {
      if (flash.kind === "err") return "fill-rose-100 stroke-rose-500 dark:fill-rose-900/60";
      if (flash.kind === "deq") return "fill-slate-100 stroke-slate-400 dark:fill-slate-800";
      if (flash.kind === "wrap") return "fill-indigo-100 stroke-indigo-500 dark:fill-indigo-900/60";
      return "fill-emerald-100 stroke-emerald-500 dark:fill-emerald-900/60";
    }
    return q.items[i] !== null
      ? "fill-white stroke-slate-400 dark:fill-slate-800 dark:stroke-slate-500"
      : "fill-slate-50 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700";
  };

  return (
    <VizFrame
      title="Circular array queue (QueType)"
      subtitle="Indices wrap with % capacity, so no element ever shifts. count tells full from empty."
      stats={
        <>
          <StatPill label="front" value={q.front} />
          <StatPill label="rear" value={q.rear} />
          <StatPill label="count" value={q.count} tone={q.count === q.cap ? "bad" : q.count === 0 ? "warn" : "good"} />
          <StatPill label="capacity" value={q.cap} />
        </>
      }
      controls={
        <>
          <VizInput value={input} onChange={setInput} onEnter={enqueue} label="item" />
          <VizButton onClick={enqueue} variant="primary">enqueue</VizButton>
          <VizButton onClick={dequeue}>dequeue</VizButton>
          <VizButton onClick={() => { setQ(preset()); setFlash(null); setInput("D"); setLog([]); }} variant="ghost">wrap-around demo</VizButton>
          <div className="ml-auto">
            <VizSelect value={String(q.cap)} onChange={changeCap} label="capacity" options={[4, 5, 6, 7, 8, 9, 10].map((n) => ({ value: String(n), label: String(n) }))} />
          </div>
        </>
      }
      footer={<VizLog entries={log} />}
    >
      <div className="flex flex-wrap items-center justify-center gap-8">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[24rem]" role="img" aria-label="circular queue ring">
          <circle cx={c} cy={c} r={R} className="fill-none stroke-slate-200 dark:stroke-slate-800" strokeWidth={18} />
          {/* direction hint */}
          <text x={c} y={c - 8} textAnchor="middle" className="fill-slate-400 text-[13px]">
            clockwise ↻
          </text>
          <text x={c} y={c + 14} textAnchor="middle" className="fill-slate-500 font-mono text-[13px] dark:fill-slate-400">
            count = {q.count}
          </text>
          {Array.from({ length: q.cap }, (_, i) => {
            const p = pos(i);
            const lbl = pos(i, R + slotR + 18);
            const isF = i === q.front && q.count > 0;
            const isR = i === q.rear && q.count > 0;
            return (
              <g key={`${q.cap}-${i}`}>
                <circle cx={p.x} cy={p.y} r={slotR} strokeWidth={3} className={`transition-all duration-300 ${slotClass(i)}`} />
                <text x={p.x} y={p.y + 7} textAnchor="middle" className="fill-slate-900 font-mono text-[20px] font-bold dark:fill-slate-100">
                  {q.items[i] ?? ""}
                </text>
                <text x={p.x} y={p.y + (q.items[i] === null ? 5 : -14)} textAnchor="middle" className="fill-slate-400 font-mono text-[10px]">
                  [{i}]
                </text>
                {(isF || isR) && (
                  <text x={lbl.x} y={lbl.y + 5} textAnchor="middle" className="font-mono text-[13px] font-bold">
                    {isF && <tspan className="fill-emerald-600 dark:fill-emerald-400">F</tspan>}
                    {isF && isR && <tspan className="fill-slate-400">/</tspan>}
                    {isR && <tspan className="fill-indigo-600 dark:fill-indigo-400">R</tspan>}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2"><span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">F</span> front: index of the next item to dequeue</div>
          <div className="flex items-center gap-2"><span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">R</span> rear: index of the last item enqueued</div>
          <pre className="mt-3 rounded-lg bg-slate-50 p-3 font-mono text-xs leading-relaxed dark:bg-slate-950">{`def enqueue(self, item):
    if self._count == self._cap:
        raise FullQueueError()
    self._rear = (self._rear + 1) % self._cap
    self._items[self._rear] = item
    self._count += 1

def dequeue(self):
    if self._count == 0:
        raise EmptyQueueError()
    item = self._items[self._front]
    self._items[self._front] = None
    self._front = (self._front + 1) % self._cap
    self._count -= 1
    return item`}</pre>
        </div>
      </div>

      {/* linear strip view */}
      <div className="mt-6">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Same slots as a plain array</div>
        <div className="flex justify-center gap-1.5">
          {q.items.map((v, i) => (
            <div key={`${q.cap}-${i}`} className="flex flex-col items-center">
              <div className="h-5 font-mono text-xs font-bold">
                {i === q.front && q.count > 0 && <span className="text-emerald-600 dark:text-emerald-400">front</span>}
              </div>
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-lg border-2 font-mono text-lg font-semibold transition-all ${
                  flash?.i === i
                    ? flash.kind === "err"
                      ? cellTone.danger
                      : flash.kind === "deq"
                        ? cellTone.muted
                        : flash.kind === "wrap"
                          ? cellTone.accent
                          : cellTone.found
                    : v === null
                      ? cellTone.empty
                      : cellTone.filled
                }`}
              >
                {v ?? "·"}
              </div>
              <span className="font-mono text-xs text-slate-500">[{i}]</span>
              <div className="h-5 font-mono text-xs font-bold">
                {i === q.rear && q.count > 0 && <span className="text-indigo-600 dark:text-indigo-400">rear</span>}
              </div>
            </div>
          ))}
        </div>
      </div>

      <VizNarration>
        <span className={`font-mono ${calc.err ? "font-semibold text-rose-700 dark:text-rose-300" : calc.wrap ? "font-semibold text-indigo-700 dark:text-indigo-300" : ""}`}>
          {calc.text}
        </span>
      </VizNarration>
    </VizFrame>
  );
}
