// Lesson 8: doubly linked list (list_data + tail) with back/next pointers.
// Shows the exact pointer-update order for insert/delete, reverse-in-place,
// and a "bug mode" that forgets location.next.back = location.back.

import { useState, type ReactNode } from "react";
import { Bug, Plus, Repeat, RotateCcw, Trash2 } from "lucide-react";
import { StatPill, StepControls, VizButton, VizFrame, VizInput, VizLog, VizNarration, VizSelect, useStepper } from "./VizKit";

interface DNode {
  id: number;
  info: number;
  next: number | null;
  back: number | null;
}

type Field = "next" | "back" | "list_data" | "tail";

interface DFrame {
  nodes: DNode[];
  order: number[]; // ids in the main row, left to right
  below?: { id: number; col: number }; // node drawn under the row (new or ghost)
  list_data: number | null;
  tail: number | null;
  location?: number | null; // id or null (= None) or undefined (no marker)
  locLabel?: string;
  hl: { id: number | null; field: Field }[];
  broken?: { id: number; field: "back" };
  text: string;
  code: string;
  step?: string;
  done?: boolean;
  ghost?: number;
}

/* ---------------- graph helpers ---------------- */

type Graph = Map<number, DNode>;

function fromValues(values: number[]): { g: Graph; order: number[] } {
  const g: Graph = new Map();
  const order = values.map((_, i) => i + 1);
  values.forEach((v, i) => {
    g.set(i + 1, { id: i + 1, info: v, back: i > 0 ? i : null, next: i < values.length - 1 ? i + 2 : null });
  });
  return { g, order };
}

const snap = (g: Graph) => [...g.values()].map((n) => ({ ...n }));

function verifyLinks(nodes: DNode[], head: number | null, tail: number | null): { ok: boolean; msg: string } {
  const g = new Map(nodes.map((n) => [n.id, n]));
  if (head === null) return tail === null ? { ok: true, msg: "empty list: list_data and tail are both None" } : { ok: false, msg: "list_data is None but tail is not" };
  const h = g.get(head)!;
  if (h.back !== null) return { ok: false, msg: `list_data.back should be None (it points to ${g.get(h.back)?.info})` };
  let cur: DNode | undefined = h;
  let guard = 0;
  while (cur && guard++ < 50) {
    if (cur.next === null) {
      if (tail !== cur.id) return { ok: false, msg: `last node is ${cur.info} but tail is ${tail === null ? "None" : g.get(tail)?.info}` };
      return { ok: true, msg: "every node.next.back is the node itself, and tail is the last node" };
    }
    const nxt: DNode = g.get(cur.next)!;
    if (nxt.back !== cur.id) {
      return { ok: false, msg: `node ${nxt.info}: back points to ${nxt.back === null ? "None" : g.get(nxt.back)?.info}, expected ${cur.info}` };
    }
    cur = nxt;
  }
  return { ok: false, msg: "cycle detected" };
}

/* ---------------- frame builders ---------------- */

interface Built {
  frames: DFrame[];
  result: number[];
  ok: boolean;
}

function buildInsert(values: number[], item: number, mode: "sorted" | "index", index: number): Built {
  const { g, order } = fromValues(values);
  let head: number | null = order[0] ?? null;
  let tail: number | null = order[order.length - 1] ?? null;
  const n = order.length;
  const frames: DFrame[] = [];
  const base = () => ({ nodes: snap(g), order: [...order], list_data: head, tail });

  let li = 0; // index of location in order (n = None)
  frames.push({ ...base(), location: order[0] ?? null, hl: [], code: "location = self.list_data", text: n ? `location starts at the first node (${values[0]}).` : "Empty list: location = None." });
  if (mode === "sorted") {
    while (li < n && g.get(order[li])!.info < item) {
      li++;
      frames.push({ ...base(), location: li < n ? order[li] : null, hl: [], code: "while location is not None and location.info < item:\n    location = location.next", text: `${values[li - 1]} < ${item}: move location to ${li < n ? values[li] : "None"}.` });
    }
  } else {
    const target = Math.max(0, Math.min(index, n));
    while (li < target) {
      li++;
      frames.push({ ...base(), location: li < n ? order[li] : null, hl: [], code: "for _ in range(index):\n    location = location.next", text: `Walk to position ${li}: location → ${li < n ? values[li] : "None"}.` });
    }
  }

  const NEW = 1000;
  g.set(NEW, { id: NEW, info: item, next: null, back: null });
  const loc = li < n ? order[li] : null;
  const below = { id: NEW, col: li - 0.5 };
  const f = (code: string, text: string, hl: DFrame["hl"], step?: string) =>
    frames.push({ ...base(), below, location: loc, hl, code, text, step });

  f("new_node = NodeType(item)", `Allocate new_node(${item}). Both of its pointers start as None.`, []);

  if (n === 0) {
    head = NEW;
    f("self.list_data = new_node", "Empty list: list_data → new_node.", [{ id: null, field: "list_data" }], "1 of 2");
    tail = NEW;
    f("self.tail = new_node", "…and tail → new_node.", [{ id: null, field: "tail" }], "2 of 2");
  } else if (li === 0) {
    const L = g.get(loc!)!;
    g.get(NEW)!.next = L.id;
    f("new_node.next = location", `Front insert. new_node.next → ${L.info}.`, [{ id: NEW, field: "next" }], "1 of 3");
    L.back = NEW;
    f("location.back = new_node", `${L.info}.back → new_node (it was None).`, [{ id: L.id, field: "back" }], "2 of 3");
    head = NEW;
    f("self.list_data = new_node", "list_data → new_node. Done rewiring.", [{ id: null, field: "list_data" }], "3 of 3");
  } else if (li === n) {
    const T = g.get(tail!)!;
    g.get(NEW)!.back = T.id;
    f("new_node.back = self.tail", `Tail insert. new_node.back → ${T.info}.`, [{ id: NEW, field: "back" }], "1 of 3");
    T.next = NEW;
    f("self.tail.next = new_node", `${T.info}.next → new_node (it was None).`, [{ id: T.id, field: "next" }], "2 of 3");
    tail = NEW;
    f("self.tail = new_node", "tail → new_node. Done rewiring.", [{ id: null, field: "tail" }], "3 of 3");
  } else {
    const L = g.get(loc!)!;
    const P = g.get(L.back!)!;
    const N = g.get(NEW)!;
    N.back = L.back;
    f("new_node.back = location.back", `1) new_node.back → ${P.info} (location's predecessor).`, [{ id: NEW, field: "back" }], "1 of 4");
    N.next = L.id;
    f("new_node.next = location", `2) new_node.next → ${L.info}. new_node is fully linked OUT before anyone links IN to it.`, [{ id: NEW, field: "next" }], "2 of 4");
    P.next = NEW;
    f("location.back.next = new_node", `3) ${P.info}.next → new_node. Must happen BEFORE step 4, while location.back still reaches ${P.info}.`, [{ id: P.id, field: "next" }], "3 of 4");
    L.back = NEW;
    f("location.back = new_node", `4) ${L.info}.back → new_node. Doing this earlier would lose the path to ${P.info}.`, [{ id: L.id, field: "back" }], "4 of 4");
  }
  order.splice(li, 0, NEW);
  const fin = { nodes: snap(g), order: [...order], list_data: head, tail };
  frames.push({ ...fin, hl: [], code: "self.length += 1", text: `Inserted ${item}. Run verify_links() to check every back/next pair.`, done: true });
  return { frames, result: order.map((id) => g.get(id)!.info), ok: true };
}

function buildDelete(values: number[], item: number, bug: boolean): Built {
  const { g, order } = fromValues(values);
  let head: number | null = order[0] ?? null;
  let tail: number | null = order[order.length - 1] ?? null;
  const n = order.length;
  const frames: DFrame[] = [];
  const base = () => ({ nodes: snap(g), order: [...order], list_data: head, tail });
  let li = 0;
  frames.push({ ...base(), location: order[0] ?? null, hl: [], code: "location = self.list_data", text: n ? `location starts at ${values[0]}.` : "Empty list: nothing to delete." });
  while (li < n && g.get(order[li])!.info !== item) {
    li++;
    frames.push({ ...base(), location: li < n ? order[li] : null, hl: [], code: "while location is not None and location.info != item:\n    location = location.next", text: `${values[li - 1]} ≠ ${item}: location → ${li < n ? values[li] : "None"}.` });
  }
  if (li === n) {
    frames.push({ ...base(), location: null, hl: [], code: "return False", text: `${item} is not in the list.`, done: true });
    return { frames, result: values, ok: false };
  }
  const L = g.get(order[li])!;
  const f = (code: string, text: string, hl: DFrame["hl"], step?: string, broken?: DFrame["broken"]) =>
    frames.push({ ...base(), location: L.id, hl, code, text, step, broken });
  f("# found: location.info == item", `Found ${item}. Which case: only node, first, last, or interior?`, []);

  let ghost: number | undefined;
  let broken: DFrame["broken"];
  if (n === 1) {
    head = null;
    f("self.list_data = None", "Only node: list_data → None.", [{ id: null, field: "list_data" }], "1 of 2");
    tail = null;
    f("self.tail = None", "tail → None.", [{ id: null, field: "tail" }], "2 of 2");
  } else if (li === 0) {
    head = L.next;
    f("self.list_data = location.next", `First node: list_data → ${g.get(L.next!)!.info}.`, [{ id: null, field: "list_data" }], "1 of 2");
    g.get(L.next!)!.back = null;
    f("self.list_data.back = None", `${g.get(L.next!)!.info}.back → None (it is now the first node).`, [{ id: L.next, field: "back" }], "2 of 2");
  } else if (li === n - 1) {
    tail = L.back;
    f("self.tail = location.back", `Last node: tail → ${g.get(L.back!)!.info}.`, [{ id: null, field: "tail" }], "1 of 2");
    g.get(L.back!)!.next = null;
    f("self.tail.next = None", `${g.get(L.back!)!.info}.next → None.`, [{ id: L.back, field: "next" }], "2 of 2");
  } else {
    const P = g.get(L.back!)!;
    const N = g.get(L.next!)!;
    P.next = N.id;
    f("location.back.next = location.next", `1) ${P.info}.next → ${N.info}. The forward chain now skips ${item}.`, [{ id: P.id, field: "next" }], "1 of 2");
    if (bug) {
      broken = { id: N.id, field: "back" };
      ghost = L.id;
      f("# BUG: location.next.back = location.back  ← forgotten!", `2) SKIPPED. ${N.info}.back still points at the deleted node ${item}. Forward traversal looks fine, but backward traversal is broken.`, [], "1 of 2", broken);
    } else {
      N.back = P.id;
      f("location.next.back = location.back", `2) ${N.info}.back → ${P.info}. The backward chain now skips ${item} too.`, [{ id: N.id, field: "back" }], "2 of 2");
    }
  }
  order.splice(li, 1);
  if (!ghost) g.delete(L.id);
  const fin = { nodes: snap(g), order: [...order], list_data: head, tail };
  frames.push({
    ...fin,
    below: ghost ? { id: ghost, col: li - 0.5 } : undefined,
    ghost,
    broken,
    hl: [],
    code: "self.length -= 1",
    text: ghost
      ? `verify_links() FAILS: walking backward from tail reaches the deleted node ${item}. Always update BOTH neighbours.`
      : `Deleted ${item}. The node is unreachable, so the garbage collector frees it.`,
    done: true,
  });
  return { frames, result: values.filter((_, i) => i !== li), ok: true };
}

function buildReverse(values: number[]): Built {
  const { g, order } = fromValues(values);
  let head: number | null = order[0] ?? null;
  let tail: number | null = order[order.length - 1] ?? null;
  const frames: DFrame[] = [];
  const base = () => ({ nodes: snap(g), order: [...order], list_data: head, tail });
  let cur: number | null = head;
  frames.push({ ...base(), location: cur, locLabel: "current", hl: [], code: "current = self.list_data", text: "reverse_in_place(): visit every node once and swap its back and next pointers." });
  while (cur !== null) {
    const c: DNode = g.get(cur)!;
    const tmp = c.next;
    c.next = c.back;
    c.back = tmp;
    frames.push({
      ...base(),
      location: cur,
      locLabel: "current",
      hl: [{ id: cur, field: "next" }, { id: cur, field: "back" }],
      code: "current.back, current.next = current.next, current.back",
      text: `Swap ${c.info}'s pointers: next → ${c.next === null ? "None" : g.get(c.next)!.info}, back → ${c.back === null ? "None" : g.get(c.back)!.info}.`,
    });
    cur = c.back; // old next
    frames.push({ ...base(), location: cur, locLabel: "current", hl: [], code: "current = current.back   # the OLD next", text: cur === null ? "current is None: every node is swapped." : `Move on via current.back (the old next) to ${g.get(cur)!.info}.` });
  }
  const oldHead = head;
  head = tail;
  tail = oldHead;
  frames.push({ ...base(), hl: [{ id: null, field: "list_data" }, { id: null, field: "tail" }], code: "self.list_data, self.tail = self.tail, self.list_data", text: "Finally swap list_data and tail." });
  order.reverse();
  frames.push({ nodes: snap(g), order: [...order], list_data: head, tail, hl: [], code: "# redraw left to right", text: "Redrawn left to right: the list is reversed, with no new nodes and no copying. O(n) time, O(1) extra space.", done: true });
  return { frames, result: [...values].reverse(), ok: true };
}

/* ---------------- SVG ---------------- */

const NW = 126;
const NH = 50;
const GAP = 62;
const X0 = 100;
const Y = 100;
const Y2 = 250;
const COLORS = { base: "#64748b", amber: "#f59e0b", emerald: "#10b981", rose: "#f43f5e", indigo: "#6366f1", sky: "#0ea5e9" } as const;
type ColorKey = keyof typeof COLORS;

function DArrow(p: { x1: number; y1: number; x2: number; y2: number; color: ColorKey; width?: number; dashed?: boolean }) {
  return (
    <path
      d={`M ${p.x1} ${p.y1} L ${p.x2} ${p.y2}`}
      fill="none"
      stroke={COLORS[p.color]}
      strokeWidth={p.width ?? 2}
      strokeDasharray={p.dashed ? "6 5" : undefined}
      markerEnd={`url(#dll-head-${p.color})`}
      className="transition-all duration-300"
    />
  );
}

function DllSvg({ fr }: { fr: DFrame }) {
  const nodeMap = new Map(fr.nodes.map((n) => [n.id, n]));
  const pos = new Map<number, { x: number; y: number }>();
  fr.order.forEach((id, i) => pos.set(id, { x: X0 + i * (NW + GAP), y: Y }));
  if (fr.below) pos.set(fr.below.id, { x: X0 + fr.below.col * (NW + GAP), y: Y2 });
  const cols = Math.max(fr.order.length, 1);
  const width = X0 + cols * (NW + GAP) + 40;
  const height = fr.below ? Y2 + NH + 40 : Y + NH + 70;
  const isHl = (id: number | null, field: Field) => fr.hl.some((h) => h.id === id && h.field === field);

  const arrows: ReactNode[] = [];
  for (const [id, p] of pos) {
    const node = nodeMap.get(id);
    if (!node) continue;
    (["next", "back"] as const).forEach((field) => {
      const target = node[field];
      if (target === null) return;
      const tp = pos.get(target);
      if (!tp) return;
      const lane = field === "next" ? -11 : 11;
      const sy = p.y + NH / 2 + lane;
      let x1: number, y1: number, x2: number, y2: number;
      if (Math.abs(tp.y - p.y) < 1) {
        const right = tp.x > p.x;
        x1 = right ? p.x + NW : p.x;
        x2 = right ? tp.x : tp.x + NW;
        y1 = sy;
        y2 = tp.y + NH / 2 + lane;
      } else {
        const down = tp.y > p.y;
        x1 = p.x + (field === "next" ? NW - 15 : 15);
        y1 = down ? p.y + NH : p.y;
        x2 = tp.x + NW / 2 + (field === "next" ? -18 : 18);
        y2 = down ? tp.y : tp.y + NH;
      }
      const hl = isHl(id, field);
      const brk = fr.broken && fr.broken.id === id && fr.broken.field === field;
      arrows.push(
        <DArrow
          key={`${id}-${field}`}
          x1={x1} y1={y1} x2={x2 + (x2 > x1 ? -2 : x2 < x1 ? 2 : 0)} y2={y2}
          color={brk ? "rose" : hl ? "amber" : field === "next" ? "base" : "sky"}
          width={hl || brk ? 3.4 : 2}
          dashed={brk}
        />,
      );
    });
  }

  const headLabel = (field: "list_data" | "tail", target: number | null) => {
    const hl = isHl(null, field);
    const color: ColorKey = hl ? "amber" : "indigo";
    const same = fr.list_data !== null && fr.list_data === fr.tail;
    const offset = same ? (field === "list_data" ? -34 : 34) : 0;
    if (target === null) {
      return (
        <text key={field} x={X0 + (field === "tail" ? 160 : 0)} y={34} className="font-mono text-[15px] font-bold" fill={COLORS[color]}>
          {field} = None
        </text>
      );
    }
    const tp = pos.get(target);
    if (!tp) return null;
    const cx = tp.x + NW / 2 + offset;
    return (
      <g key={field} className="transition-all duration-300">
        <text x={cx} y={30} textAnchor="middle" fill={COLORS[color]} className="font-mono text-[15px] font-bold">
          {field}
        </text>
        <DArrow x1={cx} y1={36} x2={tp.x + NW / 2 + offset * 0.6} y2={tp.y - 3} color={color} width={hl ? 3.4 : 2} />
      </g>
    );
  };

  const locPos = fr.location !== undefined ? (fr.location === null ? null : pos.get(fr.location)) : undefined;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" style={{ minWidth: `${Math.min(width, 900) / 16}rem` }} role="img" aria-label="Doubly linked list">
      <defs>
        {(Object.keys(COLORS) as ColorKey[]).map((c) => (
          <marker key={c} id={`dll-head-${c}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={COLORS[c]} />
          </marker>
        ))}
      </defs>
      {headLabel("list_data", fr.list_data)}
      {headLabel("tail", fr.tail)}
      {arrows}
      {[...pos].map(([id, p]) => {
        const node = nodeMap.get(id);
        if (!node) return null;
        const isGhost = fr.ghost === id;
        const isNew = id === 1000 && !fr.done;
        const isLoc = fr.location === id && !fr.done;
        const fill = isGhost
          ? "fill-rose-50 dark:fill-rose-950"
          : isNew
            ? "fill-indigo-100 dark:fill-indigo-900/70"
            : isLoc
              ? "fill-amber-100 dark:fill-amber-900/70"
              : "fill-white dark:fill-slate-800";
        const stroke = isGhost ? "stroke-rose-500" : isNew ? "stroke-indigo-500" : isLoc ? "stroke-amber-500" : "stroke-slate-400 dark:stroke-slate-500";
        const cell = (field: "back" | "next", cx: number) => {
          const v = node[field];
          const hl = isHl(id, field);
          return v === null ? (
            <text x={cx} y={p.y + NH / 2 + 6} textAnchor="middle" className={`font-mono text-[16px] ${hl ? "fill-amber-500" : "fill-slate-400"}`}>
              ∅
            </text>
          ) : (
            <circle cx={cx} cy={p.y + NH / 2 + (field === "next" ? -11 : 11)} r={hl ? 5 : 4} fill={hl ? COLORS.amber : field === "next" ? COLORS.base : COLORS.sky} />
          );
        };
        return (
          <g key={id} className={`transition-all duration-300 ${isGhost ? "opacity-70" : ""} ${isNew ? "animate-pop" : ""}`} style={isNew ? { transformOrigin: `${p.x + NW / 2}px ${p.y + NH / 2}px` } : undefined}>
            <rect x={p.x} y={p.y} width={NW} height={NH} rx={8} className={`${fill} ${stroke}`} strokeWidth={2} strokeDasharray={isGhost ? "6 4" : undefined} />
            <line x1={p.x + 30} y1={p.y} x2={p.x + 30} y2={p.y + NH} className={stroke} strokeWidth={1.5} />
            <line x1={p.x + NW - 30} y1={p.y} x2={p.x + NW - 30} y2={p.y + NH} className={stroke} strokeWidth={1.5} />
            {cell("back", p.x + 15)}
            {cell("next", p.x + NW - 15)}
            <text x={p.x + NW / 2} y={p.y + NH / 2 + 7} textAnchor="middle" className="fill-slate-900 font-mono text-[20px] font-semibold dark:fill-slate-100">
              {node.info}
            </text>
            {isNew && (
              <text x={p.x + NW / 2} y={p.y + NH + 22} textAnchor="middle" className="fill-indigo-600 font-mono text-[14px] font-bold dark:fill-indigo-300">
                new_node
              </text>
            )}
            {isGhost && (
              <text x={p.x + NW / 2} y={p.y + NH + 22} textAnchor="middle" className="fill-rose-600 font-mono text-[14px] font-bold dark:fill-rose-300">
                deleted (still referenced!)
              </text>
            )}
          </g>
        );
      })}
      {locPos !== undefined && !fr.done && (
        locPos === null ? (
          <text x={X0 + fr.order.length * (NW + GAP) - 40} y={Y + NH + 34} className="fill-amber-600 font-mono text-[15px] font-bold dark:fill-amber-300">
            {fr.locLabel ?? "location"} = None
          </text>
        ) : (
          <g className="transition-all duration-300">
            <DArrow x1={locPos.x + NW / 2} y1={Y + NH + 34} x2={locPos.x + NW / 2} y2={Y + NH + 4} color="amber" />
            <text x={locPos.x + NW / 2} y={Y + NH + 52} textAnchor="middle" className="fill-amber-600 font-mono text-[15px] font-bold dark:fill-amber-300">
              {fr.locLabel ?? "location"}
            </text>
          </g>
        )
      )}
    </svg>
  );
}

/* ---------------- component ---------------- */

const START = [10, 20, 30, 40];

export default function DoublyLinkedViz() {
  const [list, setList] = useState<number[]>(START);
  const [value, setValue] = useState("25");
  const [mode, setMode] = useState<"sorted" | "index">("sorted");
  const [index, setIndex] = useState("2");
  const [bug, setBug] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [trace, setTrace] = useState<{ frames: DFrame[]; title: string }>(() => {
    const b = buildInsert(START, 0, "sorted", 0);
    return { frames: b.frames.slice(0, 1).map((f) => ({ ...f, location: undefined, code: "# ready", text: "Insert, delete or reverse. Watch the order of every pointer update." })), title: "ready" };
  });
  const stepper = useStepper(trace.frames, 1200);
  const fr = stepper.frame;

  const v = Number.parseInt(value, 10);
  const valid = Number.isFinite(v) && Math.abs(v) < 1000;

  const apply = (b: Built, title: string) => {
    setTrace({ frames: b.frames, title });
    setList(b.result);
    setLog((l) => [`${title} → ${b.ok ? "ok" : "not found"} · ${b.frames.length} steps`, ...l]);
  };

  const verify = fr.done ? verifyLinks(fr.nodes, fr.list_data, fr.tail) : null;

  return (
    <VizFrame
      title="Doubly Linked List: Pointer Update Order"
      subtitle="Each node has back | info | next. list_data is the first node and tail is the last."
      stats={
        <>
          <StatPill label="length" value={fr.order.length} />
          {fr.step && <StatPill label="update" value={fr.step} tone="warn" />}
          {verify && <StatPill label="verify_links()" value={verify.ok ? "✓ pass" : "✗ FAIL"} tone={verify.ok ? "good" : "bad"} />}
        </>
      }
      controls={
        <>
          <VizInput label="item" value={value} onChange={setValue} />
          <VizSelect
            value={mode}
            onChange={setMode}
            options={[
              { value: "sorted", label: "sorted position" },
              { value: "index", label: "at index" },
            ]}
          />
          {mode === "index" && <VizInput label="index" value={index} onChange={setIndex} width="w-14" />}
          <VizButton
            variant="primary"
            disabled={!valid || list.length >= 7}
            onClick={() => apply(buildInsert(list, v, mode, Number.parseInt(index, 10) || 0), `insert(${v})`)}
          >
            <Plus size={16} /> Insert
          </VizButton>
          <VizButton variant="danger" disabled={!valid} onClick={() => apply(buildDelete(list, v, bug), `delete(${v})${bug ? " [bug]" : ""}`)}>
            <Trash2 size={16} /> Delete
          </VizButton>
          <VizButton disabled={list.length === 0} onClick={() => apply(buildReverse(list), "reverse_in_place()")}>
            <Repeat size={16} /> Reverse in place
          </VizButton>
          <VizButton variant={bug ? "danger" : "ghost"} onClick={() => setBug((b) => !b)} title="Skip location.next.back = location.back on interior deletes">
            <Bug size={16} /> Bug mode: {bug ? "ON" : "off"}
          </VizButton>
          <VizButton variant="ghost" onClick={() => { setList(START); setLog([]); }}>
            <RotateCcw size={16} /> Reset
          </VizButton>
          <div className="ml-auto">
            <StepControls {...stepper} />
          </div>
        </>
      }
      footer={<VizLog entries={log} />}
    >
      <DllSvg fr={fr} />
      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 font-mono text-sm leading-relaxed text-slate-100">{fr.code}</pre>
        <div className="flex flex-wrap content-start gap-3 text-sm">
          <span className="inline-flex items-center gap-1.5"><span className="h-1 w-6 rounded bg-slate-500" /> next (top lane)</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-1 w-6 rounded bg-sky-500" /> back (bottom lane)</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-1 w-6 rounded bg-amber-500" /> pointer just changed</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-1 w-6 rounded bg-rose-500" /> broken link</span>
          {verify && <span className={`w-full font-mono text-xs ${verify.ok ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}`}>verify_links(): {verify.msg}</span>}
          {bug && <span className="w-full text-xs text-rose-700 dark:text-rose-300">Bug mode only affects interior deletes. The committed list is rebuilt cleanly for the next operation.</span>}
        </div>
      </div>
      <VizNarration>{fr.text}</VizNarration>
    </VizFrame>
  );
}
