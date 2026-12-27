// Lesson 12: SVG binary search tree builder: insert, search, delete
// (0/1/2 children with predecessor or successor), skewed vs balanced demos,
// and animated preorder / inorder / postorder / level-order traversals.

import { useState } from "react";
import { Plus, Search, Trash2, Shuffle, TrendingUp, GitBranch, RotateCcw, Play } from "lucide-react";
import { StatPill, StepControls, VizButton, VizFrame, VizInput, VizNarration, VizSelect, useStepper } from "./VizKit";

interface TNode {
  id: number;
  key: number;
  left: TNode | null;
  right: TNode | null;
}

type Tone = "active" | "found" | "danger" | "accent";
type Traversal = "preorder" | "inorder" | "postorder" | "level";

interface BFrame {
  root: TNode | null;
  hl: number | null;
  tone: Tone;
  second?: number | null; // e.g. predecessor/successor node during delete
  path: number[];
  visited: number[];
  output: number[];
  queue?: number[];
  text: string;
  code: string;
  newId?: number;
}

let idCounter = 1;
const newNode = (key: number): TNode => ({ id: idCounter++, key, left: null, right: null });
const clone = (n: TNode | null): TNode | null => (n ? { ...n, left: clone(n.left), right: clone(n.right) } : null);

function insertSilent(root: TNode | null, key: number): TNode | null {
  if (!root) return newNode(key);
  let cur = root;
  for (;;) {
    if (key === cur.key) return root;
    if (key < cur.key) {
      if (!cur.left) { cur.left = newNode(key); return root; }
      cur = cur.left;
    } else {
      if (!cur.right) { cur.right = newNode(key); return root; }
      cur = cur.right;
    }
  }
}

function buildFrom(keys: number[]): TNode | null {
  let r: TNode | null = null;
  for (const k of keys) r = insertSilent(r, k);
  return r;
}

const count = (n: TNode | null): number => (n ? 1 + count(n.left) + count(n.right) : 0);
const levels = (n: TNode | null): number => (n ? 1 + Math.max(levels(n.left), levels(n.right)) : 0);

/* ---------------- frame builders ---------------- */

function insertFrames(root0: TNode | null, key: number): { frames: BFrame[]; root: TNode | null } {
  const root = clone(root0);
  const frames: BFrame[] = [];
  const base = { visited: [], output: [] };
  if (!root) {
    const n = newNode(key);
    frames.push({ ...base, root: n, hl: n.id, tone: "found", path: [], newId: n.id, text: `Empty tree: ${key} becomes the root.`, code: "if node is None: return BSTNode(key)" });
    return { frames, root: n };
  }
  const path: number[] = [];
  let cur = root;
  for (;;) {
    path.push(cur.id);
    if (key === cur.key) {
      frames.push({ ...base, root: clone(root), hl: cur.id, tone: "danger", path: [...path], text: `${key} is already in the tree. A BST holds unique keys, so nothing is inserted.`, code: "if key == node.key: return node" });
      return { frames, root };
    }
    const goLeft = key < cur.key;
    frames.push({ ...base, root: clone(root), hl: cur.id, tone: "active", path: [...path], text: `${key} ${goLeft ? "<" : ">"} ${cur.key}: go ${goLeft ? "LEFT" : "RIGHT"}.`, code: goLeft ? "node.left = self._put_rec(node.left, key)" : "node.right = self._put_rec(node.right, key)" });
    const child = goLeft ? cur.left : cur.right;
    if (!child) {
      const n = newNode(key);
      if (goLeft) cur.left = n;
      else cur.right = n;
      frames.push({ ...base, root: clone(root), hl: n.id, tone: "found", path: [...path, n.id], newId: n.id, text: `Empty spot found: attach ${key} as the ${goLeft ? "left" : "right"} child of ${cur.key}. Remember to ASSIGN the returned node.`, code: "return BSTNode(key)   # caller assigns it" });
      return { frames, root };
    }
    cur = child;
  }
}

function searchFrames(root: TNode | null, key: number): BFrame[] {
  const frames: BFrame[] = [];
  const path: number[] = [];
  let cur = root;
  let comps = 0;
  while (cur) {
    path.push(cur.id);
    comps++;
    if (key === cur.key) {
      frames.push({ root, hl: cur.id, tone: "found", path: [...path], visited: [], output: [], text: `Found ${key} after ${comps} comparison${comps > 1 ? "s" : ""}, one per level visited.`, code: "if key == node.key: return node" });
      return frames;
    }
    const goLeft = key < cur.key;
    frames.push({ root, hl: cur.id, tone: "active", path: [...path], visited: [], output: [], text: `${key} ${goLeft ? "<" : ">"} ${cur.key}: search the ${goLeft ? "left" : "right"} subtree.`, code: goLeft ? "node = node.left" : "node = node.right" });
    cur = goLeft ? cur.left : cur.right;
  }
  frames.push({ root, hl: null, tone: "danger", path: [...path], visited: [], output: [], text: `Reached None: ${key} is not in the tree (${comps} comparisons).`, code: "return None" });
  return frames;
}

function deleteFrames(root0: TNode | null, key: number, mode: "pred" | "succ"): { frames: BFrame[]; root: TNode | null } {
  let root = clone(root0);
  const frames: BFrame[] = [];
  const snap = (hl: number | null, tone: Tone, path: number[], text: string, code: string, second?: number | null) =>
    frames.push({ root: clone(root), hl, tone, path: [...path], visited: [], output: [], text, code, second });
  const path: number[] = [];
  let parent: TNode | null = null;
  let cur = root;
  while (cur && cur.key !== key) {
    path.push(cur.id);
    const goLeft = key < cur.key;
    snap(cur.id, "active", path, `${key} ${goLeft ? "<" : ">"} ${cur.key}: go ${goLeft ? "left" : "right"}.`, goLeft ? "node.left = self._delete_rec(node.left, key)" : "node.right = self._delete_rec(node.right, key)");
    parent = cur;
    cur = goLeft ? cur.left : cur.right;
  }
  if (!cur) {
    snap(null, "danger", path, `${key} is not in the tree: nothing to delete.`, "if node is None: return None");
    return { frames, root };
  }
  path.push(cur.id);
  const replaceInParent = (child: TNode | null) => {
    if (!parent) root = child;
    else if (parent.left === cur) parent.left = child;
    else parent.right = child;
  };
  const kids = (cur.left ? 1 : 0) + (cur.right ? 1 : 0);
  if (kids === 0) {
    snap(cur.id, "danger", path, `Found ${key}. Case 1, no children (leaf): just remove it.`, "return None   # parent's link becomes None");
    replaceInParent(null);
    snap(null, "found", [], `${key} removed.`, "# done");
  } else if (kids === 1) {
    const child = (cur.left ?? cur.right)!;
    snap(cur.id, "danger", path, `Found ${key}. Case 2, one child: ${child.key} takes ${key}'s place.`, cur.left ? "return node.left" : "return node.right", child.id);
    replaceInParent(child);
    snap(child.id, "found", [], `${child.key} is linked straight to ${parent ? parent.key : "the root position"}. The BST order still holds.`, "# done");
  } else {
    snap(cur.id, "danger", path, `Found ${key}. Case 3, two children: replace it with its in-order ${mode === "pred" ? "PREDECESSOR (largest in left subtree)" : "SUCCESSOR (smallest in right subtree)"}.`, mode === "pred" ? "pred = node.left\nwhile pred.right: pred = pred.right" : "succ = node.right\nwhile succ.left: succ = succ.left");
    let pp: TNode = cur;
    let p: TNode = mode === "pred" ? cur.left! : cur.right!;
    const walk = [...path, p.id];
    snap(cur.id, "danger", walk, `Step into the ${mode === "pred" ? "left" : "right"} subtree: ${p.key}.`, mode === "pred" ? "pred = node.left" : "succ = node.right", p.id);
    while (mode === "pred" ? p.right : p.left) {
      pp = p;
      p = (mode === "pred" ? p.right : p.left)!;
      walk.push(p.id);
      snap(cur.id, "danger", walk, `Keep going ${mode === "pred" ? "right" : "left"}: ${p.key}.`, mode === "pred" ? "pred = pred.right" : "succ = succ.left", p.id);
    }
    snap(cur.id, "danger", walk, `${p.key} is the ${mode === "pred" ? "predecessor" : "successor"}: it has no ${mode === "pred" ? "right" : "left"} child.`, "# found replacement", p.id);
    const old = cur.key;
    cur.key = p.key;
    snap(cur.id, "accent", walk, `Copy ${p.key} into the node that held ${old}. Now ${p.key} appears twice…`, `node.key = ${mode}.key`, p.id);
    if (mode === "pred") {
      if (pp === cur) pp.left = p.left;
      else pp.right = p.left;
    } else {
      if (pp === cur) pp.right = p.right;
      else pp.left = p.right;
    }
    snap(cur.id, "found", [], `…so delete the old ${p.key} node from the ${mode === "pred" ? "left" : "right"} subtree (Case 1 or 2, since it has at most one child). Done.`, mode === "pred" ? "node.left = self._delete_rec(node.left, pred.key)" : "node.right = self._delete_rec(node.right, succ.key)");
  }
  return { frames, root };
}

function traversalFrames(root: TNode | null, kind: Traversal): BFrame[] {
  const order: TNode[] = [];
  const queues: number[][] = [];
  const rec = (n: TNode | null) => {
    if (!n) return;
    if (kind === "preorder") order.push(n);
    rec(n.left);
    if (kind === "inorder") order.push(n);
    rec(n.right);
    if (kind === "postorder") order.push(n);
  };
  if (kind === "level") {
    const q: TNode[] = root ? [root] : [];
    while (q.length) {
      const n = q.shift()!;
      if (n.left) q.push(n.left);
      if (n.right) q.push(n.right);
      order.push(n);
      queues.push(q.map((x) => x.key));
    }
  } else rec(root);
  const rule = {
    preorder: "visit node → left subtree → right subtree",
    inorder: "left subtree → visit node → right subtree (gives sorted order in a BST!)",
    postorder: "left subtree → right subtree → visit node (children before parent)",
    level: "level by level using a FIFO queue (deque): BFS",
  }[kind];
  const frames: BFrame[] = [
    { root, hl: null, tone: "active", path: [], visited: [], output: [], queue: kind === "level" && root ? [root.key] : undefined, text: `${kind === "level" ? "Level-order" : kind[0].toUpperCase() + kind.slice(1)}: ${rule}.`, code: kind === "level" ? "q = deque([root])" : `def ${kind}(node): ...` },
  ];
  order.forEach((n, i) => {
    frames.push({
      root,
      hl: n.id,
      tone: "found",
      path: [],
      visited: order.slice(0, i + 1).map((x) => x.id),
      output: order.slice(0, i + 1).map((x) => x.key),
      queue: kind === "level" ? queues[i] : undefined,
      text: kind === "level" ? `Dequeue ${n.key}, output it, and enqueue its children.` : `Visit ${n.key}.`,
      code: kind === "level" ? "node = q.popleft(); out.append(node.key)\nif node.left: q.append(node.left)\nif node.right: q.append(node.right)" : "out.append(node.key)",
    });
  });
  if (order.length) frames[frames.length - 1].text += ` Done: ${order.length} nodes visited in O(n).`;
  return frames;
}

/* ---------------- SVG ---------------- */

const SX = 58;
const SY = 76;
const R = 22;
const PAD = 30;

function layout(root: TNode | null) {
  const pos = new Map<number, { x: number; y: number }>();
  let idx = 0;
  const rec = (n: TNode | null, d: number) => {
    if (!n) return;
    rec(n.left, d + 1);
    pos.set(n.id, { x: PAD + idx * SX + SX / 2, y: PAD + d * SY + R });
    idx++;
    rec(n.right, d + 1);
  };
  rec(root, 0);
  return { pos, n: idx };
}

const toneClass: Record<Tone, string> = {
  active: "fill-amber-100 stroke-amber-500 dark:fill-amber-900/70",
  found: "fill-emerald-100 stroke-emerald-500 dark:fill-emerald-900/70",
  danger: "fill-rose-100 stroke-rose-500 dark:fill-rose-900/70",
  accent: "fill-indigo-100 stroke-indigo-500 dark:fill-indigo-900/70",
};

function TreeSvg({ fr }: { fr: BFrame }) {
  const { pos, n } = layout(fr.root);
  const lv = levels(fr.root);
  const width = Math.max(n, 3) * SX + PAD * 2;
  const height = Math.max(lv, 1) * SY + PAD;
  const pathSet = new Set(fr.path);
  const visitedSet = new Set(fr.visited);
  const nodes: TNode[] = [];
  const edges: { a: TNode; b: TNode }[] = [];
  const walk = (t: TNode | null) => {
    if (!t) return;
    nodes.push(t);
    if (t.left) edges.push({ a: t, b: t.left });
    if (t.right) edges.push({ a: t, b: t.right });
    walk(t.left);
    walk(t.right);
  };
  walk(fr.root);

  if (!fr.root) {
    return <div className="flex h-40 items-center justify-center font-mono text-slate-400">root = None (empty tree)</div>;
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto h-auto w-full" style={{ maxWidth: `${Math.max(width, 360) / 16 * 1.15}rem`, minWidth: `${Math.min(width, 700) / 16}rem` }} role="img" aria-label="Binary search tree">
      {edges.map(({ a, b }) => {
        const pa = pos.get(a.id)!;
        const pb = pos.get(b.id)!;
        const onPath = pathSet.has(a.id) && pathSet.has(b.id);
        return (
          <line
            key={`${a.id}-${b.id}`}
            x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y}
            className={`transition-all duration-300 ${onPath ? "stroke-amber-500" : "stroke-slate-400 dark:stroke-slate-600"}`}
            strokeWidth={onPath ? 3.5 : 2}
          />
        );
      })}
      {nodes.map((t) => {
        const p = pos.get(t.id)!;
        let cls = "fill-white stroke-slate-400 dark:fill-slate-800 dark:stroke-slate-500";
        if (visitedSet.has(t.id)) cls = "fill-emerald-50 stroke-emerald-400 dark:fill-emerald-950 dark:stroke-emerald-700";
        if (pathSet.has(t.id)) cls = "fill-amber-50 stroke-amber-400 dark:fill-amber-950 dark:stroke-amber-700";
        if (fr.second === t.id) cls = toneClass.accent;
        if (fr.hl === t.id) cls = toneClass[fr.tone];
        const isNew = fr.newId === t.id;
        return (
          <g key={t.id} className={`transition-all duration-300 ${isNew ? "animate-pop" : ""}`} style={{ transformOrigin: `${p.x}px ${p.y}px` }}>
            <circle cx={p.x} cy={p.y} r={R} className={cls} strokeWidth={fr.hl === t.id ? 3.5 : 2} />
            <text x={p.x} y={p.y + 6} textAnchor="middle" className="fill-slate-900 font-mono text-[17px] font-bold dark:fill-slate-100">
              {t.key}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------------- component ---------------- */

const START = [50, 30, 70, 20, 40, 60, 80];
const SKEWED = [10, 20, 30, 40, 50, 60, 70];
const BALANCED = [40, 20, 60, 10, 30, 50, 70];

function randomKeys(): number[] {
  const s = new Set<number>();
  while (s.size < 9) s.add(5 + Math.floor(Math.random() * 90));
  return [...s];
}

function idle(root: TNode | null, text: string): BFrame[] {
  return [{ root, hl: null, tone: "active", path: [], visited: [], output: [], text, code: "# ready" }];
}

export default function BstViz() {
  const [root, setRoot] = useState<TNode | null>(() => buildFrom(START));
  const [keyText, setKeyText] = useState("45");
  const [mode, setMode] = useState<"pred" | "succ">("pred");
  const [trav, setTrav] = useState<Traversal>("inorder");
  const [frames, setFrames] = useState<BFrame[]>(() => idle(buildFrom(START), "Insert, search or delete a key, or animate a traversal."));
  const stepper = useStepper(frames, 900);
  const fr = stepper.frame;

  const key = Number.parseInt(keyText, 10);
  const valid = Number.isFinite(key) && Math.abs(key) < 1000;
  const size = count(root);
  const lv = levels(root);
  const minLevels = size ? Math.floor(Math.log2(size)) + 1 : 0;

  const load = (keys: number[], text: string) => {
    const r = buildFrom(keys);
    setRoot(r);
    setFrames(idle(r, text));
  };

  const doInsert = () => {
    if (!valid) return;
    if (size >= 20) {
      setFrames(idle(root, "Demo limit: 20 nodes. Clear or delete some first."));
      return;
    }
    const res = insertFrames(root, key);
    setRoot(res.root);
    setFrames(res.frames);
  };
  const doDelete = () => {
    if (!valid) return;
    const res = deleteFrames(root, key, mode);
    setRoot(res.root);
    setFrames(res.frames);
  };

  return (
    <VizFrame
      title="Binary Search Tree Builder"
      subtitle="Left subtree < node < right subtree. Every operation follows one root-to-leaf path."
      stats={
        <>
          <StatPill label="nodes" value={size} />
          <StatPill label="levels" value={lv} tone={lv > minLevels + 1 ? "warn" : "good"} />
          <StatPill label="height (edges)" value={size ? lv - 1 : -1} />
          <StatPill label="best possible levels" value={minLevels} />
        </>
      }
      controls={
        <>
          <VizInput label="key" value={keyText} onChange={setKeyText} onEnter={doInsert} width="w-16" />
          <VizButton variant="primary" onClick={doInsert} disabled={!valid}>
            <Plus size={16} /> Insert
          </VizButton>
          <VizButton onClick={() => valid && setFrames(searchFrames(root, key))} disabled={!valid}>
            <Search size={16} /> Search
          </VizButton>
          <VizButton variant="danger" onClick={doDelete} disabled={!valid}>
            <Trash2 size={16} /> Delete
          </VizButton>
          <VizSelect
            label="2-child delete uses"
            value={mode}
            onChange={setMode}
            options={[
              { value: "pred", label: "predecessor" },
              { value: "succ", label: "successor" },
            ]}
          />
          <span className="mx-1 h-6 w-px bg-slate-300 dark:bg-slate-700" />
          <VizSelect
            label="traversal"
            value={trav}
            onChange={setTrav}
            options={[
              { value: "preorder", label: "Preorder" },
              { value: "inorder", label: "Inorder" },
              { value: "postorder", label: "Postorder" },
              { value: "level", label: "Level-order (BFS)" },
            ]}
          />
          <VizButton onClick={() => setFrames(traversalFrames(root, trav))} disabled={!root}>
            <Play size={16} /> Traverse
          </VizButton>
          <span className="mx-1 h-6 w-px bg-slate-300 dark:bg-slate-700" />
          <VizButton onClick={() => load(SKEWED, "Inserting sorted keys 10..70 builds a SKEWED tree: 7 levels, basically a linked list, so search is O(n).")}>
            <TrendingUp size={16} /> Skewed
          </VizButton>
          <VizButton onClick={() => load(BALANCED, "Inserting the middle key first builds a BALANCED tree: 3 levels for 7 nodes, so search is O(log n).")}>
            <GitBranch size={16} /> Balanced
          </VizButton>
          <VizButton onClick={() => load(randomKeys(), "Random insertion order.")}>
            <Shuffle size={16} /> Random
          </VizButton>
          <VizButton variant="ghost" onClick={() => load([], "Empty tree.")}>
            <RotateCcw size={16} /> Clear
          </VizButton>
          <div className="ml-auto">
            <StepControls {...stepper} />
          </div>
        </>
      }
    >
      <TreeSvg fr={fr} />
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 font-mono text-sm leading-relaxed text-slate-100">{fr.code}</pre>
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">output</div>
          <div className="flex min-h-[2.5rem] flex-wrap gap-1.5">
            {fr.output.length === 0 ? (
              <span className="text-sm text-slate-400">(traversal output appears here)</span>
            ) : (
              fr.output.map((k, i) => (
                <span key={i} className={`animate-pop rounded-lg border-2 px-2.5 py-1 font-mono text-base font-semibold ${i === fr.output.length - 1 ? "border-emerald-500 bg-emerald-100 dark:bg-emerald-900/60" : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800"}`}>
                  {k}
                </span>
              ))
            )}
          </div>
          {fr.queue && (
            <div className="font-mono text-sm">
              <span className="text-slate-500">queue: </span>[{fr.queue.join(", ")}]
            </div>
          )}
        </div>
      </div>
      <VizNarration>{fr.text}</VizNarration>
    </VizFrame>
  );
}
