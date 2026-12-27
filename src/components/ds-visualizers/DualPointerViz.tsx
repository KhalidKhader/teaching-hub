// Lesson 7: sorted singly linked list with Dale's dual-pointer search
// (pred_loc / location) and the exact rewiring order for insert and delete.

import { useMemo, useState } from "react";
import { Plus, Trash2, RotateCcw } from "lucide-react";
import { StatPill, StepControls, VizButton, VizFrame, VizInput, VizLog, VizNarration, useStepper } from "./VizKit";

interface Pending {
  value: number;
  at: number; // gap index: drawn between row[at-1] and row[at]
  linkNext: boolean; // new_node.next = location done
  fromPred: boolean; // pred_loc.next / list_data = new_node done
}

type Tone = "search" | "stop" | "rewire" | "done" | "fail";

interface DPFrame {
  row: number[];
  pred: number | null; // index into row
  loc: number | null; // index into row; row.length means None
  pending?: Pending;
  removed?: number;
  bypass?: boolean;
  code: string;
  text: string;
  tone: Tone;
  highlight?: number;
}

function insertFrames(row: number[], item: number): { frames: DPFrame[]; result: number[] } {
  const f: DPFrame[] = [];
  const n = row.length;
  let pred: number | null = null;
  let loc = 0;
  f.push({
    row, pred, loc,
    code: "location = self.list_data\npred_loc = None\nmore_to_search = location is not None",
    text: n ? `Start: location → first node (${row[0]}), pred_loc = None.` : "The list is empty, so location = None and more_to_search is False.",
    tone: "search",
  });
  let more = n > 0;
  while (more) {
    if (item > row[loc]) {
      pred = loc;
      loc = loc + 1;
      f.push({
        row, pred, loc,
        code: "if item > location.info:\n    pred_loc = location\n    location = location.next",
        text: `${item} > ${row[pred]}: advance BOTH pointers. pred_loc → ${row[pred]}, location → ${loc < n ? row[loc] : "None"}.`,
        tone: "search",
      });
      if (loc === n) {
        more = false;
        f.push({
          row, pred, loc,
          code: "more_to_search = location is not None   # False",
          text: "location is None: we walked off the end. The new node becomes the last node.",
          tone: "stop",
        });
      }
    } else {
      more = false;
      f.push({
        row, pred, loc,
        code: "else:\n    more_to_search = False",
        text: `${item} ≤ ${row[loc]}: stop. The new node belongs between pred_loc (${pred === null ? "None" : row[pred]}) and location (${row[loc]}).`,
        tone: "stop",
      });
    }
  }
  const at = loc;
  const base = { row, pred, loc };
  f.push({ ...base, pending: { value: item, at, linkNext: false, fromPred: false }, code: "new_node = NodeType(item)", text: `Allocate a new node holding ${item}. Nothing points to it yet.`, tone: "rewire" });
  f.push({
    ...base,
    pending: { value: item, at, linkNext: true, fromPred: false },
    code: "new_node.next = location",
    text: loc < n
      ? `Step 1: new_node.next = location. The new node now points at ${row[loc]}. Link the new node FIRST so the rest of the list is never lost.`
      : "Step 1: new_node.next = location (None). The new node will be the last node.",
    tone: "rewire",
  });
  f.push({
    ...base,
    pending: { value: item, at, linkNext: true, fromPred: true },
    code: pred === null ? "self.list_data = new_node" : "pred_loc.next = new_node",
    text: pred === null
      ? "Step 2: pred_loc is None, so the new node is the new first node: list_data = new_node."
      : `Step 2: pred_loc.next = new_node. ${row[pred]} now points at ${item}.`,
    tone: "rewire",
  });
  const result = [...row.slice(0, at), item, ...row.slice(at)];
  f.push({ row: result, pred: null, loc: null, highlight: at, code: "self.length += 1", text: `Done: ${item} inserted and the list is still sorted. Length = ${result.length}.`, tone: "done" });
  return { frames: f, result };
}

function deleteFrames(row: number[], item: number): { frames: DPFrame[]; result: number[] } {
  const f: DPFrame[] = [];
  const n = row.length;
  let pred: number | null = null;
  let loc = 0;
  f.push({
    row, pred, loc,
    code: "location = self.list_data\npred_loc = None",
    text: n ? `Start: location → ${row[0]}, pred_loc = None.` : "The list is empty: nothing to delete.",
    tone: "search",
  });
  while (loc < n && row[loc] < item) {
    pred = loc;
    loc++;
    f.push({
      row, pred, loc,
      code: "while location is not None and location.info < item:\n    pred_loc = location\n    location = location.next",
      text: `${row[pred]} < ${item}: advance. pred_loc → ${row[pred]}, location → ${loc < n ? row[loc] : "None"}.`,
      tone: "search",
    });
  }
  if (loc === n || row[loc] !== item) {
    f.push({
      row, pred, loc,
      code: "if location is None or location.info != item:\n    return False",
      text: loc === n
        ? `Reached None: ${item} is not in the list.`
        : `${row[loc]} > ${item}. The list is sorted, so ${item} cannot appear later. Stop early: not found.`,
      tone: "fail",
    });
    return { frames: f, result: row };
  }
  f.push({ row, pred, loc, removed: loc, code: "# location.info == item", text: `Found ${item}. pred_loc is ${pred === null ? "None (deleting the first node)" : row[pred]}.`, tone: "stop" });
  f.push({
    row, pred, loc, removed: loc, bypass: true,
    code: pred === null ? "self.list_data = location.next" : "pred_loc.next = location.next",
    text: pred === null
      ? `list_data now skips over ${item} to ${loc + 1 < n ? row[loc + 1] : "None"}.`
      : `pred_loc.next = location.next: ${row[pred]} now points past ${item} to ${loc + 1 < n ? row[loc + 1] : "None"}.`,
    tone: "rewire",
  });
  const result = row.filter((_, i) => i !== loc);
  f.push({ row: result, pred: null, loc: null, code: "self.length -= 1", text: `Done: ${item} is unreachable, so Python's garbage collector reclaims it. Length = ${result.length}.`, tone: "done" });
  return { frames: f, result };
}

/* ---------------- SVG drawing ---------------- */

const NW = 100;
const NH = 46;
const GAP = 58;
const X0 = 150;
const Y = 96;
const Y2 = 210;
const COLORS = { base: "#64748b", amber: "#f59e0b", emerald: "#10b981", rose: "#f43f5e", indigo: "#6366f1" } as const;
type ColorKey = keyof typeof COLORS;

const nx = (i: number) => X0 + i * (NW + GAP);

function Arrow(p: { x1: number; y1: number; x2: number; y2: number; color?: ColorKey; curve?: number; dashed?: boolean; width?: number }) {
  const c = p.color ?? "base";
  const d = p.curve
    ? `M ${p.x1} ${p.y1} Q ${(p.x1 + p.x2) / 2} ${Math.min(p.y1, p.y2) - p.curve} ${p.x2} ${p.y2}`
    : `M ${p.x1} ${p.y1} L ${p.x2} ${p.y2}`;
  return (
    <path
      d={d}
      fill="none"
      stroke={COLORS[c]}
      strokeWidth={p.width ?? 2.2}
      strokeDasharray={p.dashed ? "6 5" : undefined}
      markerEnd={`url(#dp-head-${c})`}
      className="transition-all duration-300"
    />
  );
}

function NodeBox(p: { x: number; y: number; value: number; tone: "normal" | "active" | "found" | "danger" | "faded" | "new"; nullNext?: boolean }) {
  const fill = {
    normal: "fill-white dark:fill-slate-800",
    active: "fill-amber-100 dark:fill-amber-900/70",
    found: "fill-emerald-100 dark:fill-emerald-900/70",
    danger: "fill-rose-100 dark:fill-rose-900/70",
    faded: "fill-slate-100 dark:fill-slate-900",
    new: "fill-indigo-100 dark:fill-indigo-900/70",
  }[p.tone];
  const stroke = {
    normal: "stroke-slate-400 dark:stroke-slate-500",
    active: "stroke-amber-500",
    found: "stroke-emerald-500",
    danger: "stroke-rose-500",
    faded: "stroke-slate-300 dark:stroke-slate-700",
    new: "stroke-indigo-500",
  }[p.tone];
  return (
    <g className={`transition-all duration-300 ${p.tone === "faded" ? "opacity-50" : ""}`}>
      <rect x={p.x} y={p.y} width={NW} height={NH} rx={8} className={`${fill} ${stroke}`} strokeWidth={2} />
      <line x1={p.x + NW - 34} y1={p.y} x2={p.x + NW - 34} y2={p.y + NH} className={stroke} strokeWidth={2} />
      <text x={p.x + (NW - 34) / 2} y={p.y + NH / 2 + 7} textAnchor="middle" className="fill-slate-900 font-mono text-[20px] font-semibold dark:fill-slate-100">
        {p.value}
      </text>
      {p.nullNext ? (
        <line x1={p.x + NW - 30} y1={p.y + NH - 6} x2={p.x + NW - 4} y2={p.y + 6} className={stroke} strokeWidth={2} />
      ) : (
        <circle cx={p.x + NW - 17} cy={p.y + NH / 2} r={4} fill={COLORS.base} />
      )}
    </g>
  );
}

function PointerLabel(p: { x: number; y: number; label: string; color: ColorKey; targetX: number; targetY: number }) {
  return (
    <g className="transition-all duration-300">
      <text x={p.x} y={p.y} textAnchor="middle" fill={COLORS[p.color]} className="font-mono text-[15px] font-bold">
        {p.label}
      </text>
      <Arrow x1={p.x} y1={p.y + 6} x2={p.targetX} y2={p.targetY - 3} color={p.color} />
    </g>
  );
}

function ListSvg({ fr }: { fr: DPFrame }) {
  const { row, pred, loc, pending, removed, bypass } = fr;
  const n = row.length;
  const width = nx(n) + 120;
  const height = pending ? Y2 + NH + 30 : Y + NH + 50;
  const cy = Y + NH / 2;
  const nullX = nx(n);
  const pendingX = pending ? nx(pending.at) - (NW + GAP) / 2 : 0;

  const toneFor = (i: number): "normal" | "active" | "found" | "danger" | "faded" => {
    if (removed === i) return bypass ? "faded" : "danger";
    if (fr.highlight === i) return "found";
    if (i === loc && fr.tone !== "done") return fr.tone === "fail" ? "danger" : "active";
    if (i === pred) return "active";
    return "normal";
  };

  // list_data arrow target
  let headTarget: { x: number; y: number } | null = n ? { x: nx(0), y: cy } : null;
  if (pending && pending.fromPred && pred === null) headTarget = { x: pendingX, y: Y2 + NH / 2 };
  if (bypass && pred === null && removed !== undefined) headTarget = removed + 1 < n ? { x: nx(removed + 1), y: cy } : { x: nullX, y: cy };

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" style={{ minWidth: `${Math.min(width, 900) / 16}rem` }} role="img" aria-label="Sorted singly linked list">
      <defs>
        {(Object.keys(COLORS) as ColorKey[]).map((c) => (
          <marker key={c} id={`dp-head-${c}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={COLORS[c]} />
          </marker>
        ))}
      </defs>

      {/* list_data pointer box */}
      <rect x={12} y={cy - 18} width={96} height={36} rx={8} className="fill-indigo-50 stroke-indigo-400 dark:fill-indigo-950" strokeWidth={2} />
      <text x={60} y={cy + 6} textAnchor="middle" className="fill-indigo-700 font-mono text-[15px] font-bold dark:fill-indigo-200">
        list_data
      </text>
      {headTarget ? (
        <Arrow x1={108} y1={cy} x2={headTarget.x - 2} y2={headTarget.y} color={(pending?.fromPred && pred === null) || (bypass && pred === null) ? "amber" : "indigo"} width={(pending?.fromPred && pred === null) || (bypass && pred === null) ? 3.2 : 2.2} />
      ) : (
        <text x={130} y={cy + 6} className="fill-slate-500 font-mono text-[16px]">None</text>
      )}

      {/* next arrows */}
      {row.map((_, i) => {
        const sx = nx(i) + NW - 17;
        if (pending && pending.fromPred && pred === i) {
          return <Arrow key={`a${i}`} x1={sx} y1={cy} x2={pendingX + 10} y2={Y2 - 2} color="amber" width={3.2} />;
        }
        if (bypass && pred === i && removed !== undefined) {
          const tx = removed + 1 < n ? nx(removed + 1) + 20 : nullX + 20;
          return <Arrow key={`a${i}`} x1={sx} y1={Y} x2={tx} y2={Y - 2} color="amber" curve={70} width={3.2} />;
        }
        const tx = i + 1 < n ? nx(i + 1) : nullX;
        return <Arrow key={`a${i}`} x1={sx} y1={cy} x2={tx - 2} y2={cy} color={removed === i && bypass ? "base" : "base"} dashed={removed === i && bypass} />;
      })}

      {/* None terminator */}
      {n > 0 && (
        <text x={nullX + 6} y={cy + 6} className="fill-slate-500 font-mono text-[16px] font-semibold">
          None
        </text>
      )}

      {/* nodes */}
      {row.map((v, i) => (
        <NodeBox key={`n${i}-${v}`} x={nx(i)} y={Y} value={v} tone={toneFor(i)} />
      ))}

      {/* pending node */}
      {pending && (
        <g className="animate-pop" style={{ transformOrigin: `${pendingX + NW / 2}px ${Y2 + NH / 2}px` }}>
          <NodeBox x={pendingX} y={Y2} value={pending.value} tone="new" nullNext={!pending.linkNext} />
          <text x={pendingX + NW / 2} y={Y2 + NH + 22} textAnchor="middle" className="fill-indigo-600 font-mono text-[14px] font-bold dark:fill-indigo-300">
            new_node
          </text>
          {pending.linkNext && (
            <Arrow x1={pendingX + NW - 17} y1={Y2 + NH / 2} x2={pending.at < n ? nx(pending.at) + 24 : nullX + 18} y2={Y + NH + 2} color="emerald" width={3} />
          )}
        </g>
      )}

      {/* pred_loc / location labels (above the row) */}
      {pred !== null && fr.tone !== "done" && (
        <PointerLabel x={nx(pred) + (NW - 34) / 2} y={Y - 48} label="pred_loc" color="amber" targetX={nx(pred) + (NW - 34) / 2} targetY={Y} />
      )}
      {pred === null && loc !== null && fr.tone !== "done" && n > 0 && (
        <text x={4} y={Y - 40} textAnchor="start" fill={COLORS.amber} className="font-mono text-[14px] font-bold">
          pred_loc = None
        </text>
      )}
      {loc !== null && fr.tone !== "done" && (
        <PointerLabel
          x={(loc < n ? nx(loc) : nullX) + (NW - 34) / 2 + (loc === n ? -10 : 0)}
          y={Y - 48}
          label="location"
          color={fr.tone === "fail" ? "rose" : "indigo"}
          targetX={(loc < n ? nx(loc) : nullX) + (NW - 34) / 2 + (loc === n ? -10 : 0)}
          targetY={loc < n ? Y : cy - 12}
        />
      )}
    </svg>
  );
}

/* ---------------- component ---------------- */

const START = [10, 25, 40, 55, 70];

export default function DualPointerViz() {
  const [list, setList] = useState<number[]>(START);
  const [value, setValue] = useState("33");
  const [trace, setTrace] = useState<{ frames: DPFrame[]; title: string }>(() => ({ frames: insertFrames(START, 33).frames.slice(0, 1), title: "Ready" }));
  const [log, setLog] = useState<string[]>([]);
  const stepper = useStepper(trace.frames, 1100);
  const fr = stepper.frame;

  const parsed = Number.parseInt(value, 10);
  const valid = Number.isFinite(parsed) && Math.abs(parsed) < 1000;

  const run = (op: "insert" | "delete") => {
    if (!valid) return;
    if (op === "insert" && list.length >= 9) {
      setLog((l) => [`insert(${parsed}) skipped: demo list is limited to 9 nodes`, ...l]);
      return;
    }
    const { frames, result } = op === "insert" ? insertFrames(list, parsed) : deleteFrames(list, parsed);
    setTrace({ frames, title: `${op}_item(${parsed})` });
    const found = op === "insert" || result.length !== list.length;
    setLog((l) => [`${op}_item(${parsed}) → ${found ? "ok" : "not found"} · ${frames.length} steps`, ...l]);
    setList(result);
  };

  const reset = () => {
    setList(START);
    setTrace({ frames: insertFrames(START, 0).frames.slice(0, 1), title: "Ready" });
    setLog([]);
  };

  const codeLines = useMemo(() => fr.code.split("\n"), [fr.code]);

  return (
    <VizFrame
      title="Sorted Linked List: Dual-Pointer Trace"
      subtitle="pred_loc trails one node behind location so we can rewire the link before location."
      stats={
        <>
          <StatPill label="length" value={fr.row.length} />
          <StatPill label="op" value={trace.title} />
        </>
      }
      controls={
        <>
          <VizInput label="item" value={value} onChange={setValue} onEnter={() => run("insert")} />
          <VizButton variant="primary" onClick={() => run("insert")} disabled={!valid}>
            <Plus size={16} /> insert_item
          </VizButton>
          <VizButton variant="danger" onClick={() => run("delete")} disabled={!valid}>
            <Trash2 size={16} /> delete_item
          </VizButton>
          <VizButton variant="ghost" onClick={reset}>
            <RotateCcw size={16} /> Reset list
          </VizButton>
          <div className="ml-auto">
            <StepControls {...stepper} />
          </div>
        </>
      }
      footer={<VizLog entries={log} />}
    >
      <ListSvg fr={fr} />
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 font-mono text-sm leading-relaxed text-slate-100">
          {codeLines.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </pre>
        <div className="flex flex-wrap content-start gap-2 text-sm">
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-amber-400" /> pred_loc / pointer being changed</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-indigo-500" /> location</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-emerald-500" /> new_node.next</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-rose-500" /> node being removed / not found</span>
        </div>
      </div>
      <VizNarration>{fr.text}</VizNarration>
    </VizFrame>
  );
}
