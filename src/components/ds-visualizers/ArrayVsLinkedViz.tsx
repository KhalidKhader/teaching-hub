// Lesson 5: array vs. linked memory layout + linked-list variations.
import { useId, useState } from "react";
import { VizFrame, VizButton, VizInput, StatPill, VizNarration, VizLog, cellTone, type CellTone } from "./VizKit";

type Tab = "memory" | "circular" | "dummy" | "headtail";

const TABS: [Tab, string][] = [
  ["memory", "Array vs Linked memory"],
  ["circular", "Circular list"],
  ["dummy", "Header / trailer nodes"],
  ["headtail", "Head + tail pointers"],
];

export default function ArrayVsLinkedViz() {
  const [tab, setTab] = useState<Tab>("memory");
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
        {TABS.map(([t, label]) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              tab === t ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "memory" && <MemoryLayout />}
      {tab === "circular" && <CircularVariant />}
      {tab === "dummy" && <DummyVariant />}
      {tab === "headtail" && <HeadTailVariant />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Memory layout comparison                                            */
/* ------------------------------------------------------------------ */

const ARRAY_CAP = 8;
const BASE = 1000;
// deterministic "scattered" heap addresses
const HEAP_ADDRS = [2480, 1312, 3096, 1744, 2864, 1128, 3528, 2016, 1592, 3304];
// grid cells (col,row) where nodes land in the heap picture
const HEAP_SLOTS: [number, number][] = [
  [3, 1], [0, 0], [5, 2], [1, 2], [4, 0], [0, 3], [5, 0], [2, 1], [1, 0], [3, 3],
];

interface MemNode {
  value: string;
  slot: number; // index into HEAP_ADDRS / HEAP_SLOTS
}

function MemoryLayout() {
  const [arr, setArr] = useState<string[]>(["10", "20", "30", "40"]);
  const [nodes, setNodes] = useState<MemNode[]>([
    { value: "10", slot: 0 },
    { value: "20", slot: 1 },
    { value: "30", slot: 2 },
    { value: "40", slot: 3 },
  ]);
  const [value, setValue] = useState("5");
  const [shifts, setShifts] = useState(0);
  const [ptrs, setPtrs] = useState(0);
  const [last, setLast] = useState<{ shifts: number; ptrs: number } | null>(null);
  const [k, setK] = useState("2");
  const [msg, setMsg] = useState("Insert at the front of both structures and compare the work each one does.");
  const [flashIdx, setFlashIdx] = useState<number | null>(null);

  const insertFront = () => {
    const v = value.trim().slice(0, 4) || "?";
    if (arr.length >= ARRAY_CAP) {
      setMsg(`The array is full (capacity ${ARRAY_CAP}). A real program would need to allocate a bigger array and copy everything.`);
      return;
    }
    const usedSlots = new Set(nodes.map((n) => n.slot));
    const free = HEAP_ADDRS.findIndex((_, i) => !usedSlots.has(i));
    if (free < 0) return;
    const s = arr.length;
    setArr([v, ...arr]);
    setNodes([{ value: v, slot: free }, ...nodes]);
    setShifts((x) => x + s);
    setPtrs((x) => x + 2);
    setLast({ shifts: s, ptrs: 2 });
    setFlashIdx(0);
    setMsg(`Array: moved ${s} element${s === 1 ? "" : "s"} one slot right to open index 0, so O(n). Linked: new node at address ${HEAP_ADDRS[free]}, then new.next = head and head = new: 2 pointer changes, so O(1).`);
    setValue(String(Math.floor(Math.random() * 9) + 1));
  };

  const access = () => {
    const i = Number(k);
    if (!Number.isInteger(i) || i < 0 || i >= arr.length) {
      setMsg(`k must be between 0 and ${arr.length - 1}.`);
      return;
    }
    setFlashIdx(i);
    setMsg(`Array: address = ${BASE} + ${i} × 4 = ${BASE + i * 4}, so one step, O(1). Linked: start at head and follow next ${i} time${i === 1 ? "" : "s"}, so O(k). There is no address formula.`);
  };

  const reset = () => {
    setArr(["10", "20", "30", "40"]);
    setNodes([0, 1, 2, 3].map((i) => ({ value: String((i + 1) * 10), slot: i })));
    setShifts(0);
    setPtrs(0);
    setLast(null);
    setFlashIdx(null);
    setMsg("Reset.");
  };

  const cellW = 7.5; // rem per heap grid column

  return (
    <VizFrame
      title="Same items, two memory layouts"
      subtitle="An array is one contiguous block. Linked nodes live wherever the allocator put them."
      stats={
        <>
          <StatPill label="array shifts (total)" value={shifts} tone={shifts ? "warn" : "default"} />
          <StatPill label="pointer changes (total)" value={ptrs} tone="good" />
          {last && <StatPill label="last insert" value={`${last.shifts} shifts vs ${last.ptrs} ptrs`} />}
        </>
      }
      controls={
        <>
          <VizInput value={value} onChange={setValue} onEnter={insertFront} label="value" width="w-16" />
          <VizButton onClick={insertFront} variant="primary">insert at front (both)</VizButton>
          <VizInput value={k} onChange={setK} onEnter={access} label="k" width="w-12" />
          <VizButton onClick={access}>access item k</VizButton>
          <VizButton onClick={reset} variant="ghost">reset</VizButton>
        </>
      }
    >
      <div className="space-y-8">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Array: contiguous, 4 bytes per int</div>
          <div className="flex gap-0">
            {Array.from({ length: ARRAY_CAP }, (_, i) => (
              <div key={i} className="flex flex-col items-center">
                <div
                  key={`${i}-${arr[i]}`}
                  className={`flex h-14 w-16 items-center justify-center border-2 font-mono text-lg font-semibold transition-all ${
                    i === 0 ? "rounded-l-lg" : ""
                  } ${i === ARRAY_CAP - 1 ? "rounded-r-lg" : ""} ${
                    i < arr.length ? (flashIdx === i ? cellTone.found : cellTone.filled) : cellTone.empty
                  }`}
                >
                  {arr[i] ?? ""}
                </div>
                <span className="mt-1 font-mono text-[0.6875rem] text-slate-500">{BASE + i * 4}</span>
                <span className="font-mono text-[0.6875rem] text-slate-400">[{i}]</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Linked: nodes scattered in the heap; each stores the address of the next</div>
          <div className="flex flex-wrap items-start gap-4">
            <div className="rounded-lg bg-indigo-100 px-3 py-2 font-mono text-sm font-semibold text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
              head = {nodes[0] ? HEAP_ADDRS[nodes[0].slot] : "None"}
            </div>
            <div
              className="relative rounded-xl border border-dashed border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-950"
              style={{ width: `${6 * cellW + 1}rem`, height: "19rem" }}
            >
              {nodes.map((n, i) => {
                const [col, row] = HEAP_SLOTS[n.slot];
                const nextAddr = nodes[i + 1] ? HEAP_ADDRS[nodes[i + 1].slot] : "None";
                return (
                  <div
                    key={`${n.slot}-${n.value}`}
                    className={`absolute animate-pop overflow-hidden rounded-lg border-2 font-mono transition-all ${flashIdx === i ? cellTone.found : cellTone.filled}`}
                    style={{ left: `${col * cellW + 0.5}rem`, top: `${row * 4.6 + 0.6}rem`, width: `${cellW - 1}rem` }}
                  >
                    <div className="bg-slate-100 px-1 text-[0.6rem] whitespace-nowrap text-slate-500 dark:bg-slate-900">@{HEAP_ADDRS[n.slot]} · node {i}</div>
                    <div className="flex">
                      <span className="flex-1 px-2 py-1 text-lg font-bold">{n.value}</span>
                      <span className="border-l-2 border-inherit px-1.5 py-1.5 text-[0.6875rem] text-indigo-700 dark:text-indigo-300">→{nextAddr}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <table className="w-full max-w-3xl text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left dark:border-slate-700">
              <th className="py-2 pr-4">Operation</th>
              <th className="py-2 pr-4">Array</th>
              <th className="py-2">Linked</th>
            </tr>
          </thead>
          <tbody className="[&_td]:py-1.5 [&_td]:pr-4">
            <tr><td>Access k-th item</td><td className="font-mono">O(1) address formula</td><td className="font-mono">O(k) follow pointers</td></tr>
            <tr><td>Insert / delete at front</td><td className="font-mono">O(n) shifting</td><td className="font-mono">O(1) 2 pointers</td></tr>
            <tr><td>Memory</td><td>fixed capacity, may waste slots</td><td>grows as needed; extra space for each next</td></tr>
            <tr><td>Binary search</td><td>possible (random access)</td><td>not practical</td></tr>
          </tbody>
        </table>
      </div>
      <VizNarration>{msg}</VizNarration>
    </VizFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Generic node-row diagram used by the variation tabs                 */
/* ------------------------------------------------------------------ */

interface RowNode {
  label: string;
  tone?: CellTone;
  dummy?: boolean;
}

const svgTone: Record<CellTone, string> = {
  empty: "fill-slate-50 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700",
  filled: "fill-white stroke-slate-400 dark:fill-slate-800 dark:stroke-slate-500",
  active: "fill-amber-100 stroke-amber-500 dark:fill-amber-900/60 dark:stroke-amber-400",
  found: "fill-emerald-100 stroke-emerald-500 dark:fill-emerald-900/60 dark:stroke-emerald-400",
  danger: "fill-rose-100 stroke-rose-500 dark:fill-rose-900/60 dark:stroke-rose-400",
  muted: "fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700",
  accent: "fill-indigo-100 stroke-indigo-500 dark:fill-indigo-900/60 dark:stroke-indigo-400",
};

function NodeRow(props: {
  nodes: RowNode[];
  pointers: { index: number; label: string; hot?: boolean }[];
  circular?: boolean;
  nullEnd?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const W = 96, H = 48, G = 54, X0 = 30, Y = 90;
  const n = props.nodes.length;
  const width = X0 + Math.max(n, 1) * (W + G) + 40;
  const height = props.circular ? 220 : 170;
  const x = (i: number) => X0 + i * (W + G);
  const grouped = new Map<number, { labels: string[]; hot: boolean }>();
  props.pointers.forEach((p) => {
    const g = grouped.get(p.index) ?? { labels: [], hot: false };
    g.labels.push(p.label);
    g.hot = g.hot || !!p.hot;
    grouped.set(p.index, g);
  });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full min-w-[32rem]" style={{ maxWidth: `${width * 1.15}px` }}>
      <defs>
        <marker id={`m-${uid}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="fill-slate-500 dark:fill-slate-400" />
        </marker>
        <marker id={`mh-${uid}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="fill-indigo-600 dark:fill-indigo-400" />
        </marker>
      </defs>
      {n === 0 && (
        <text x={X0} y={Y + 30} className="fill-slate-500 font-mono text-[15px]">(empty list: pointers are None)</text>
      )}
      {props.nodes.map((nd, i) => {
        const sx = x(i) + W - 17;
        const sy = Y + H / 2;
        const isLast = i === n - 1;
        return (
          <g key={`${i}-${nd.label}`}>
            <rect x={x(i)} y={Y} width={W} height={H} rx={8} strokeWidth={2.5} strokeDasharray={nd.dummy ? "6 4" : undefined} className={`transition-all duration-300 ${svgTone[nd.tone ?? (nd.dummy ? "muted" : "filled")]}`} />
            <line x1={x(i) + W - 34} y1={Y} x2={x(i) + W - 34} y2={Y + H} strokeWidth={2} className="stroke-slate-300 dark:stroke-slate-600" />
            <text x={x(i) + (W - 34) / 2} y={Y + H / 2 + 7} textAnchor="middle" className={`font-mono font-bold ${nd.dummy ? "fill-slate-400 text-[14px]" : "fill-slate-900 text-[19px] dark:fill-slate-100"}`}>
              {nd.label}
            </text>
            <circle cx={sx} cy={sy} r={4} className="fill-slate-500 dark:fill-slate-400" />
            {!isLast && (
              <line x1={sx} y1={sy} x2={x(i + 1) - 2} y2={sy} strokeWidth={2} className="stroke-slate-500 dark:stroke-slate-400" markerEnd={`url(#m-${uid})`} />
            )}
            {isLast && props.nullEnd && (
              <>
                <line x1={sx} y1={sy} x2={sx + 40} y2={sy} strokeWidth={2} className="stroke-slate-500 dark:stroke-slate-400" markerEnd={`url(#m-${uid})`} />
                <text x={sx + 44} y={sy + 5} className="fill-slate-500 font-mono text-[13px]">None</text>
              </>
            )}
            {isLast && props.circular && n > 0 && (
              <path
                d={`M ${sx} ${sy} C ${sx + 40} ${sy}, ${sx + 40} ${Y + H + 70}, ${(x(0) + sx) / 2} ${Y + H + 70} S ${x(0) - 30} ${sy}, ${x(0) - 2} ${sy}`}
                fill="none"
                strokeWidth={2.5}
                className="stroke-indigo-500 dark:stroke-indigo-400"
                markerEnd={`url(#mh-${uid})`}
              />
            )}
          </g>
        );
      })}
      {props.circular && n > 0 && (
        <text x={(x(0) + x(n - 1) + W) / 2} y={Y + H + 90} textAnchor="middle" className="fill-indigo-600 font-mono text-[13px] font-semibold dark:fill-indigo-300">
          last.next → first (no None anywhere)
        </text>
      )}
      {[...grouped.entries()].map(([i, g]) => {
        if (i < 0 || i >= n) return null;
        const cx = x(i) + (W - 34) / 2;
        return (
          <g key={`p-${i}`}>
            <text x={cx} y={32} textAnchor="middle" className={`font-mono text-[14px] font-bold ${g.hot ? "fill-indigo-600 dark:fill-indigo-300" : "fill-slate-700 dark:fill-slate-200"}`}>
              {g.labels.join(", ")}
            </text>
            <line x1={cx} y1={40} x2={cx} y2={Y - 4} strokeWidth={2} className={g.hot ? "stroke-indigo-600 dark:stroke-indigo-400" : "stroke-slate-500 dark:stroke-slate-400"} markerEnd={`url(#${g.hot ? "mh" : "m"}-${uid})`} />
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ */

function CircularVariant() {
  const [items, setItems] = useState(["A", "B", "C", "D"]);
  const [hot, setHot] = useState<number | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [v, setV] = useState("E");
  const add = (atFront: boolean) => {
    const val = v.trim().slice(0, 3) || "?";
    const next = atFront ? [val, ...items] : [...items, val];
    setItems(next);
    setHot(atFront ? 0 : next.length - 1);
    setLog((l) => [
      atFront
        ? `insert front ${val}: new.next = list_data.next; list_data.next = new (list_data still points at the last node)`
        : `insert end ${val}: new.next = list_data.next; list_data.next = new; list_data = new (pointer moves to the new last node)`,
      ...l,
    ]);
    setV(String.fromCharCode(((val.charCodeAt(0) - 64) % 26) + 65));
  };
  const remove = () => {
    if (!items.length) return;
    setLog((l) => [`delete first ${items[0]}: list_data.next = list_data.next.next`, ...l]);
    setItems(items.slice(1));
    setHot(null);
  };
  return (
    <VizFrame
      title="Circular linked list"
      subtitle="The external pointer refers to the LAST node, so both the first (last.next) and the last node are O(1) away."
      controls={
        <>
          <VizInput value={v} onChange={setV} label="value" width="w-14" />
          <VizButton onClick={() => add(true)} variant="primary">insert front</VizButton>
          <VizButton onClick={() => add(false)}>insert end</VizButton>
          <VizButton onClick={remove} variant="danger">delete first</VizButton>
        </>
      }
      footer={<VizLog entries={log} />}
    >
      <NodeRow
        nodes={items.map((l, i) => ({ label: l, tone: i === hot ? "found" : undefined }))}
        pointers={items.length ? [{ index: items.length - 1, label: "list_data (last)", hot: true }, { index: 0, label: "list_data.next = first" }] : []}
        circular
      />
      <VizNarration>
        Why point at the last node? <strong>first = list_data.next</strong> is one hop away, and inserting at either end is O(1). Traversal stops when you come back to the start, not when you reach None.
      </VizNarration>
    </VizFrame>
  );
}

function DummyVariant() {
  const [items, setItems] = useState(["17", "25", "40"]);
  const [v, setV] = useState("10");
  const [msg, setMsg] = useState("Header and trailer are permanent dummy nodes, so every real node has a predecessor and a successor.");
  const [hot, setHot] = useState<number | null>(null);
  const insertSorted = () => {
    const val = Number(v);
    if (Number.isNaN(val)) return setMsg("Enter a number.");
    let i = 0;
    while (i < items.length && Number(items[i]) < val) i++;
    const next = [...items.slice(0, i), String(val), ...items.slice(i)];
    setItems(next);
    setHot(i + 1);
    setMsg(`Inserted ${val} after ${i === 0 ? "the HEADER" : items[i - 1]}. No 'if head is None' or 'insert at front' special case: pred always exists, even when it is the header.`);
    setV(String(Math.floor(Math.random() * 60)));
  };
  const delFirst = () => {
    if (!items.length) return setMsg("Only the dummy nodes remain: the list is empty, but header.next is still a valid node (the trailer).");
    setItems(items.slice(1));
    setHot(null);
    setMsg(`Deleted ${items[0]}: header.next = header.next.next. It is the same code as deleting from the middle.`);
  };
  const nodes: RowNode[] = [
    { label: "HEAD", dummy: true },
    ...items.map((l, i) => ({ label: l, tone: (i + 1 === hot ? "found" : undefined) as CellTone | undefined })),
    { label: "TRAIL", dummy: true },
  ];
  return (
    <VizFrame
      title="Header and trailer (dummy) nodes"
      subtitle="Sentinel nodes hold no real data (think −∞ and +∞), and they remove the edge cases."
      controls={
        <>
          <VizInput value={v} onChange={setV} onEnter={insertSorted} label="value" width="w-16" />
          <VizButton onClick={insertSorted} variant="primary">insert (sorted)</VizButton>
          <VizButton onClick={delFirst} variant="danger">delete first real node</VizButton>
        </>
      }
    >
      <NodeRow nodes={nodes} pointers={[{ index: 0, label: "list_data" }]} nullEnd />
      <VizNarration>{msg}</VizNarration>
    </VizFrame>
  );
}

function HeadTailVariant() {
  const [items, setItems] = useState(["Ali", "Sara", "Omar"]);
  const [v, setV] = useState("Lina");
  const [hot, setHot] = useState<{ i: number; which: "front" | "rear" } | null>(null);
  const [msg, setMsg] = useState("A linked queue keeps a pointer to BOTH ends: dequeue at front, enqueue at rear. Both are O(1).");
  const names = ["Huda", "Yousef", "Maya", "Karim", "Rana", "Sami"];
  const enqueue = () => {
    const val = v.trim().slice(0, 6) || "?";
    const next = [...items, val];
    setItems(next);
    setHot({ i: next.length - 1, which: "rear" });
    setMsg(
      items.length
        ? `enqueue(${val}): ① rear.next = new_node  ② rear = new_node. There is no traversal, thanks to the rear pointer.`
        : `enqueue(${val}) on an empty queue: front = rear = new_node (special case).`,
    );
    setV(names[Math.floor(Math.random() * names.length)]);
  };
  const dequeue = () => {
    if (!items.length) return setMsg("dequeue() → EmptyQueueError: front is None.");
    const out = items[0];
    const next = items.slice(1);
    setItems(next);
    setHot(next.length ? { i: 0, which: "front" } : null);
    setMsg(
      next.length
        ? `dequeue() → ${out}: front = front.next.`
        : `dequeue() → ${out}: front = front.next = None, so ALSO set rear = None. Forgetting this is a classic bug!`,
    );
  };
  return (
    <VizFrame
      title="Head + tail pointers (linked queue)"
      subtitle="Without a tail pointer, enqueue would walk the whole list: O(n). With it, O(1)."
      stats={<StatPill label="length" value={items.length} />}
      controls={
        <>
          <VizInput value={v} onChange={setV} onEnter={enqueue} label="value" width="w-20" />
          <VizButton onClick={enqueue} variant="primary">enqueue at rear</VizButton>
          <VizButton onClick={dequeue}>dequeue at front</VizButton>
        </>
      }
    >
      <NodeRow
        nodes={items.map((l, i) => ({ label: l, tone: hot?.i === i ? "found" : undefined }))}
        pointers={
          items.length
            ? [
                { index: 0, label: "front", hot: hot?.which === "front" },
                { index: items.length - 1, label: "rear", hot: hot?.which === "rear" },
              ]
            : []
        }
        nullEnd
      />
      <VizNarration>{msg}</VizNarration>
    </VizFrame>
  );
}
