// Lesson 4: singly linked list box-and-arrow builder with step-by-step pointer rewiring.
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { VizFrame, VizButton, VizInput, StatPill, VizNarration, StepControls, useStepper, type CellTone } from "./VizKit";

interface NodeData {
  id: string;
  value: string;
}

interface LLFrame {
  order: string[];
  values: Record<string, string>;
  next: Record<string, string | null>;
  head: string | null;
  tags: Record<string, string[]>;
  floating: string[];
  tones: Record<string, CellTone>;
  hotEdge?: string; // source id whose `next` just changed
  hotHead?: boolean;
  narration: string;
  code: string;
  output?: string;
}

const MAX_NODES = 8;

function chain(list: NodeData[]): Record<string, string | null> {
  const next: Record<string, string | null> = {};
  list.forEach((n, i) => (next[n.id] = list[i + 1]?.id ?? null));
  return next;
}

function valuesOf(list: NodeData[], extra?: NodeData): Record<string, string> {
  const v: Record<string, string> = {};
  list.forEach((n) => (v[n.id] = n.value));
  if (extra) v[extra.id] = extra.value;
  return v;
}

function base(list: NodeData[], narration: string, code = ""): LLFrame {
  return {
    order: list.map((n) => n.id),
    values: valuesOf(list),
    next: chain(list),
    head: list[0]?.id ?? null,
    tags: {},
    floating: [],
    tones: {},
    narration,
    code,
  };
}

/* ---------------- frame builders ---------------- */

function insertAtFrames(list: NodeData[], pos: number, nn: NodeData): { frames: LLFrame[]; result: NodeData[] } {
  const result = [...list.slice(0, pos), nn, ...list.slice(pos)];
  const order = result.map((n) => n.id);
  const values = valuesOf(list, nn);
  const frames: LLFrame[] = [];
  const v = nn.value;

  if (pos === 0) {
    const nxt = chain(list);
    frames.push({ order, values, next: { ...nxt, [nn.id]: null }, head: list[0]?.id ?? null, tags: { [nn.id]: ["new_node"] }, floating: [nn.id], tones: { [nn.id]: "accent" }, narration: `Create the node. Its next is None for now.`, code: `new_node = Node(${v})` });
    frames.push({ order, values, next: { ...nxt, [nn.id]: list[0]?.id ?? null }, head: list[0]?.id ?? null, tags: { [nn.id]: ["new_node"] }, floating: [nn.id], tones: { [nn.id]: "accent" }, hotEdge: nn.id, narration: `Step 1: point the new node at the current first node. Do this FIRST so the list is never lost.`, code: `new_node.next = head` });
    frames.push({ order, values, next: chain(result), head: nn.id, tags: { [nn.id]: ["new_node"] }, floating: [], tones: { [nn.id]: "found" }, hotHead: true, narration: `Step 2: move head to the new node. Insert at front is O(1): only 2 pointer changes.`, code: `head = new_node` });
    frames.push({ ...base(result, `Done: ${v} is the new first node.`), tones: { [nn.id]: "found" } });
    return { frames, result };
  }

  // traverse to pred = node at index pos-1
  const nxt = chain(list);
  for (let k = 0; k < pos; k++) {
    const id = list[k].id;
    frames.push({
      order: list.map((n) => n.id),
      values,
      next: nxt,
      head: list[0].id,
      tags: { [id]: ["pred"] },
      floating: [],
      tones: { [id]: "active" },
      narration: k === 0 ? `Walk to the node BEFORE position ${pos}. Start at head.` : `Move pred forward one node (${k} of ${pos - 1} moves).`,
      code: k === 0 ? `pred = head` : `pred = pred.next`,
    });
  }
  const pred = list[pos - 1].id;
  const after = list[pos]?.id ?? null;
  frames.push({ order, values, next: { ...nxt, [nn.id]: null }, head: list[0].id, tags: { [pred]: ["pred"], [nn.id]: ["new_node"] }, floating: [nn.id], tones: { [pred]: "active", [nn.id]: "accent" }, narration: `Create the new node ${v}.`, code: `new_node = Node(${v})` });
  frames.push({ order, values, next: { ...nxt, [nn.id]: after }, head: list[0].id, tags: { [pred]: ["pred"], [nn.id]: ["new_node"] }, floating: [nn.id], tones: { [pred]: "active", [nn.id]: "accent" }, hotEdge: nn.id, narration: `Step 1: new_node.next takes pred's successor${after ? "" : " (None)"}. The rest of the list stays reachable.`, code: `new_node.next = pred.next` });
  frames.push({ order, values, next: { ...nxt, [nn.id]: after, [pred]: nn.id }, head: list[0].id, tags: { [pred]: ["pred"], [nn.id]: ["new_node"] }, floating: [nn.id], tones: { [pred]: "active", [nn.id]: "found" }, hotEdge: pred, narration: `Step 2: pred now points to the new node. (Doing step 2 first would lose the rest of the list!)`, code: `pred.next = new_node` });
  frames.push({ ...base(result, `Done: ${v} inserted at position ${pos}.`), tones: { [nn.id]: "found" } });
  return { frames, result };
}

function insertEndFrames(list: NodeData[], nn: NodeData): { frames: LLFrame[]; result: NodeData[] } {
  if (list.length === 0) return insertAtFrames(list, 0, nn);
  const result = [...list, nn];
  const values = valuesOf(list, nn);
  const nxt = chain(list);
  const frames: LLFrame[] = [];
  list.forEach((n, k) => {
    frames.push({
      order: list.map((x) => x.id),
      values,
      next: nxt,
      head: list[0].id,
      tags: { [n.id]: ["current"] },
      floating: [],
      tones: { [n.id]: "active" },
      narration: k === list.length - 1 ? `current.next is None, so current is the last node. Stop.` : `current.next is not None, so keep walking. This walk is what makes insert-at-end O(n) without a tail pointer.`,
      code: k === 0 ? `current = head` : `current = current.next`,
    });
  });
  const last = list[list.length - 1].id;
  const order = result.map((n) => n.id);
  frames.push({ order, values, next: { ...nxt, [nn.id]: null }, head: list[0].id, tags: { [last]: ["current"], [nn.id]: ["new_node"] }, floating: [nn.id], tones: { [last]: "active", [nn.id]: "accent" }, narration: `Create the new node. Its next stays None because it will be last.`, code: `new_node = Node(${nn.value})` });
  frames.push({ order, values, next: { ...nxt, [nn.id]: null, [last]: nn.id }, head: list[0].id, tags: { [last]: ["current"], [nn.id]: ["new_node"] }, floating: [nn.id], tones: { [last]: "active", [nn.id]: "found" }, hotEdge: last, narration: `Link the old last node to the new node.`, code: `current.next = new_node` });
  frames.push({ ...base(result, `Done: ${nn.value} appended at the end.`), tones: { [nn.id]: "found" } });
  return { frames, result };
}

function deleteFrames(list: NodeData[], v: string): { frames: LLFrame[]; result: NodeData[] } {
  const frames: LLFrame[] = [];
  if (list.length === 0) return { frames: [base(list, "The list is empty (head is None). Nothing to delete.")], result: list };
  const values = valuesOf(list);
  const nxt = chain(list);
  const order = list.map((n) => n.id);
  const idx = list.findIndex((n) => n.value === v);

  if (list[0].value === v) {
    const h = list[0].id;
    frames.push({ order, values, next: nxt, head: h, tags: { [h]: ["location"] }, floating: [], tones: { [h]: "found" }, narration: `head.info == ${v}: the node to delete is the first one (special case).`, code: `location = head` });
    frames.push({ order, values, next: nxt, head: list[1]?.id ?? null, tags: { [h]: ["location"] }, floating: [h], tones: { [h]: "danger" }, hotHead: true, narration: `Move head past it. The old node is now unreachable, and Python's garbage collector frees it.`, code: `head = head.next` });
    const result = list.slice(1);
    frames.push(base(result, `Done: ${v} deleted from the front in O(1).`));
    return { frames, result };
  }

  frames.push({ order, values, next: nxt, head: list[0].id, tags: { [list[0].id]: ["location"] }, floating: [], tones: { [list[0].id]: "active" }, narration: `Start searching with pred_loc = None and location = head.`, code: `pred_loc, location = None, head` });
  for (let k = 0; k < list.length; k++) {
    const loc = list[k].id;
    const pl = k > 0 ? list[k - 1].id : null;
    const tags: Record<string, string[]> = { [loc]: ["location"] };
    const tones: Record<string, CellTone> = { [loc]: k === idx ? "found" : "active" };
    if (pl) {
      tags[pl] = ["pred_loc"];
      tones[pl] = "accent";
    }
    if (k === idx) {
      frames.push({ order, values, next: nxt, head: list[0].id, tags, floating: [], tones, narration: `location.info == ${v}: found it. pred_loc is the node before it.`, code: `if location.info == ${v}:` });
      const after = list[k + 1]?.id ?? null;
      frames.push({ order, values, next: { ...nxt, [pl!]: after }, head: list[0].id, tags, floating: [loc], tones: { ...tones, [loc]: "danger" }, hotEdge: pl!, narration: `Bypass it: pred_loc.next skips over location${after ? "" : " (now None)"}. One pointer change unlinks the node.`, code: `pred_loc.next = location.next` });
      const result = list.filter((n) => n.id !== loc);
      frames.push(base(result, `Done: ${v} deleted. Searching was O(n); unlinking was O(1).`));
      return { frames, result };
    }
    frames.push({ order, values, next: nxt, head: list[0].id, tags, floating: [], tones, narration: `${list[k].value} ≠ ${v}: advance both pointers.`, code: `pred_loc = location; location = location.next` });
  }
  frames.push({ ...base(list, `location is None: ${v} is not in the list. Nothing changes.`, "while location is not None: ..."), tones: {} });
  return { frames, result: list };
}

function traverseFrames(list: NodeData[]): LLFrame[] {
  const frames: LLFrame[] = [];
  const out: string[] = [];
  if (!list.length) return [base(list, "head is None: the loop body never runs.", "current = head")];
  list.forEach((n, k) => {
    frames.push({ ...base(list, k === 0 ? "Start at the first node." : "Follow the next pointer.", k === 0 ? "current = head" : "current = current.next"), tags: { [n.id]: ["current"] }, tones: { [n.id]: "active" }, output: out.join(" ") });
    out.push(n.value);
    frames.push({ ...base(list, `Visit the node: print its info (${n.value}).`, "print(current.info)"), tags: { [n.id]: ["current"] }, tones: { [n.id]: "found" }, output: out.join(" ") });
  });
  frames.push({ ...base(list, "current = current.next gives None, so the loop ends. Traversal is O(n).", "while current is not None:"), output: out.join(" ") });
  return frames;
}

/* ---------------- rendering ---------------- */

const svgTone: Record<CellTone, string> = {
  empty: "fill-slate-50 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700",
  filled: "fill-white stroke-slate-400 dark:fill-slate-800 dark:stroke-slate-500",
  active: "fill-amber-100 stroke-amber-500 dark:fill-amber-900/60 dark:stroke-amber-400",
  found: "fill-emerald-100 stroke-emerald-500 dark:fill-emerald-900/60 dark:stroke-emerald-400",
  danger: "fill-rose-100 stroke-rose-500 dark:fill-rose-900/60 dark:stroke-rose-400",
  muted: "fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700",
  accent: "fill-indigo-100 stroke-indigo-500 dark:fill-indigo-900/60 dark:stroke-indigo-400",
};

const W = 100;
const H = 50;
const G = 58;
const X0 = 30;
const ROW_Y = 105;
const FLOAT_Y = 215;

function ListDiagram({ f }: { f: LLFrame }) {
  const uid = useId().replace(/:/g, "");
  const idx = (id: string) => f.order.indexOf(id);
  const xOf = (id: string) => X0 + idx(id) * (W + G);
  const yOf = (id: string) => (f.floating.includes(id) ? FLOAT_Y : ROW_Y);
  const width = X0 + Math.max(f.order.length, 1) * (W + G) + 70;
  const inRow = f.order.filter((id) => !f.floating.includes(id));
  const lastInRow = inRow[inRow.length - 1];

  const tagsFor = (id: string) => [...(f.head === id ? ["head"] : []), ...(f.tags[id] ?? [])];

  return (
    <svg viewBox={`0 0 ${width} 280`} className="h-auto w-full min-w-[36rem]" style={{ maxWidth: `${width * 1.15}px` }}>
      <defs>
        <marker id={`a-${uid}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="fill-slate-500 dark:fill-slate-400" />
        </marker>
        <marker id={`h-${uid}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="fill-indigo-600 dark:fill-indigo-400" />
        </marker>
      </defs>

      {f.head === null && (
        <text x={X0} y={40} className="fill-indigo-600 font-mono text-[15px] font-bold dark:fill-indigo-300">
          head = None
        </text>
      )}

      {/* next pointers */}
      {f.order.map((id) => {
        const t = f.next[id];
        const sx = xOf(id) + W - 18;
        const sy = yOf(id) + H / 2;
        const hot = f.hotEdge === id;
        if (t === null || t === undefined) {
          if (id === lastInRow && !f.floating.includes(id)) {
            return (
              <g key={`e-${id}`}>
                <line x1={sx} y1={sy} x2={sx + G + 4} y2={sy} strokeWidth={hot ? 3 : 2} className={hot ? "stroke-indigo-600 dark:stroke-indigo-400" : "stroke-slate-500 dark:stroke-slate-400"} markerEnd={`url(#${hot ? "h" : "a"}-${uid})`} />
                <text x={sx + G + 10} y={sy + 5} className="fill-slate-500 font-mono text-[14px] dark:fill-slate-400">None</text>
              </g>
            );
          }
          return null;
        }
        if (idx(t) < 0) return null;
        const tx = xOf(t);
        const ty = yOf(t) + H / 2;
        return (
          <line
            key={`e-${id}`}
            x1={sx}
            y1={sy}
            x2={tx - 2}
            y2={ty}
            strokeWidth={hot ? 3 : 2}
            className={`transition-all duration-300 ${hot ? "stroke-indigo-600 dark:stroke-indigo-400" : "stroke-slate-500 dark:stroke-slate-400"}`}
            markerEnd={`url(#${hot ? "h" : "a"}-${uid})`}
          />
        );
      })}

      {/* nodes */}
      {f.order.map((id) => {
        const x = xOf(id);
        const y = yOf(id);
        const tone = f.tones[id] ?? "filled";
        const tags = tagsFor(id);
        const nullNext = f.next[id] === null;
        return (
          <g key={id} className="transition-all duration-300">
            <rect x={x} y={y} width={W} height={H} rx={8} strokeWidth={2.5} className={svgTone[tone]} />
            <line x1={x + W - 36} y1={y} x2={x + W - 36} y2={y + H} strokeWidth={2} className="stroke-slate-300 dark:stroke-slate-600" />
            <text x={x + (W - 36) / 2} y={y + H / 2 + 7} textAnchor="middle" className="fill-slate-900 font-mono text-[20px] font-bold dark:fill-slate-100">
              {f.values[id]}
            </text>
            {nullNext && !(id === lastInRow && !f.floating.includes(id)) ? (
              <line x1={x + W - 30} y1={y + H - 8} x2={x + W - 6} y2={y + 8} strokeWidth={2} className="stroke-slate-400" />
            ) : (
              <circle cx={x + W - 18} cy={y + H / 2} r={4} className="fill-slate-500 dark:fill-slate-400" />
            )}
            <text x={x + (W - 36) / 2} y={y + H + 15} textAnchor="middle" className="fill-slate-400 font-mono text-[10px]">info</text>
            <text x={x + W - 18} y={y + H + 15} textAnchor="middle" className="fill-slate-400 font-mono text-[10px]">next</text>
            {tags.length > 0 && (
              <g>
                <text
                  x={x + (W - 36) / 2}
                  y={f.floating.includes(id) ? y - 30 : 38}
                  textAnchor="middle"
                  className={`font-mono text-[14px] font-bold ${f.hotHead && tags[0] === "head" ? "fill-indigo-600 dark:fill-indigo-300" : "fill-slate-700 dark:fill-slate-200"}`}
                >
                  {tags.join(", ")}
                </text>
                <line
                  x1={x + (W - 36) / 2}
                  y1={f.floating.includes(id) ? y - 24 : 46}
                  x2={x + (W - 36) / 2}
                  y2={y - 4}
                  strokeWidth={2}
                  className={f.hotHead && tags[0] === "head" ? "stroke-indigo-600 dark:stroke-indigo-400" : "stroke-slate-500 dark:stroke-slate-400"}
                  markerEnd={`url(#${f.hotHead && tags[0] === "head" ? "h" : "a"}-${uid})`}
                />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/* ---------------- component ---------------- */

const START: NodeData[] = [
  { id: "n1", value: "12" },
  { id: "n2", value: "30" },
  { id: "n3", value: "45" },
  { id: "n4", value: "7" },
];

export default function LinkedListViz() {
  const [list, setList] = useState<NodeData[]>(START);
  const [frames, setFrames] = useState<LLFrame[]>(() => [base(START, "A singly linked list: each node stores info and a reference (next) to the following node.")]);
  const [value, setValue] = useState("99");
  const [pos, setPos] = useState("2");
  const [error, setError] = useState("");
  const counter = useRef(10);
  const st = useStepper(frames, 1100);
  const f = st.frame;

  const framesMemo = useMemo(() => frames, [frames]);
  useEffect(() => {
    if (framesMemo.length > 1) st.toggle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [framesMemo]);

  const newNode = (): NodeData | null => {
    const v = value.trim();
    if (!v) {
      setError("Enter a value first.");
      return null;
    }
    if (list.length >= MAX_NODES) {
      setError(`This demo holds at most ${MAX_NODES} nodes. Delete one first.`);
      return null;
    }
    setError("");
    counter.current += 1;
    return { id: `n${counter.current}`, value: v.slice(0, 4) };
  };

  const apply = (r: { frames: LLFrame[]; result: NodeData[] }) => {
    setList(r.result);
    setFrames(r.frames);
    setValue(String(Math.floor(Math.random() * 90) + 10));
  };

  const insertFront = () => {
    const nn = newNode();
    if (nn) apply(insertAtFrames(list, 0, nn));
  };
  const insertAt = () => {
    const p = Number(pos);
    if (!Number.isInteger(p) || p < 0 || p > list.length) {
      setError(`Position must be an integer from 0 to ${list.length}.`);
      return;
    }
    const nn = newNode();
    if (nn) apply(insertAtFrames(list, p, nn));
  };
  const insertEnd = () => {
    const nn = newNode();
    if (nn) apply(insertEndFrames(list, nn));
  };
  const del = () => {
    setError("");
    const r = deleteFrames(list, value.trim());
    setList(r.result);
    setFrames(r.frames);
  };
  const traverse = () => {
    setError("");
    setFrames(traverseFrames(list));
  };
  const reset = () => {
    setList(START);
    setFrames([base(START, "Back to the starting list.")]);
    setError("");
  };

  return (
    <VizFrame
      title="Singly linked list: pointer rewiring, step by step"
      subtitle="Watch the ORDER of the pointer updates. The wrong order loses the rest of the list."
      stats={
        <>
          <StatPill label="length" value={list.length} />
          <StatPill label="head" value={list[0]?.value ?? "None"} />
        </>
      }
      controls={
        <>
          <VizInput value={value} onChange={setValue} label="value" width="w-16" />
          <VizInput value={pos} onChange={setPos} label="pos" width="w-12" />
          <VizButton onClick={insertFront} variant="primary">insert front</VizButton>
          <VizButton onClick={insertAt}>insert at pos</VizButton>
          <VizButton onClick={insertEnd}>insert end</VizButton>
          <VizButton onClick={del} variant="danger">delete value</VizButton>
          <VizButton onClick={traverse}>traverse</VizButton>
          <VizButton onClick={reset} variant="ghost">reset</VizButton>
          <div className="ml-auto">
            <StepControls {...st} />
          </div>
        </>
      }
    >
      {error && <div className="mb-3 rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">{error}</div>}
      <ListDiagram f={f} />
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto]">
        <VizNarration>{f.narration}</VizNarration>
        <div className="mt-4 flex flex-col gap-2">
          {f.code && (
            <code className="rounded-lg bg-slate-900 px-4 py-2 font-mono text-base text-emerald-300 dark:bg-black">{f.code}</code>
          )}
          {f.output !== undefined && (
            <div className="rounded-lg bg-slate-100 px-4 py-2 font-mono text-sm dark:bg-slate-800">
              <span className="text-slate-500">output: </span>
              {f.output || "—"}
            </div>
          )}
        </div>
      </div>
    </VizFrame>
  );
}
