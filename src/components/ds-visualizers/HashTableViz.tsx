// Lesson 11: hash table builder with linear probing, quadratic probing and
// separate chaining. Live load factor, clustering highlight, "<DELETED>"
// tombstones and probe counters.

import { useMemo, useState } from "react";
import { Plus, Search, Trash2, RotateCcw, Layers } from "lucide-react";
import { StatPill, StepControls, VizButton, VizFrame, VizInput, VizLog, VizNarration, VizSelect, cellTone, useStepper, type CellTone } from "./VizKit";

type Strategy = "linear" | "quadratic" | "chaining";
type Slot = number | null | "DEL";
type Op = "insert" | "search" | "delete";

interface HFrame {
  open: Slot[];
  chains: number[][];
  probe: number | null; // slot / bucket index being examined
  chainPos?: number; // node index within the chain being compared
  probed: number[]; // order of slots probed in this operation
  tone: CellTone;
  text: string;
  code: string;
  probes: number;
  done: boolean;
}

interface Built {
  frames: HFrame[];
  open: Slot[];
  chains: number[][];
  probes: number;
  ok: boolean;
  msg: string;
}

const hashOf = (key: number, m: number) => ((key % m) + m) % m;

function probeIndex(h: number, i: number, m: number, s: Strategy) {
  return s === "linear" ? (h + i) % m : (h + i * i) % m;
}

function probeExpr(h: number, i: number, m: number, s: Strategy) {
  return s === "linear" ? `(${h} + ${i}) % ${m}` : `(${h} + ${i}²) % ${m}`;
}

function buildOpen(op: Op, open0: Slot[], key: number, s: Strategy): Built {
  const m = open0.length;
  const open = [...open0];
  const frames: HFrame[] = [];
  const probed: number[] = [];
  const h = hashOf(key, m);
  let probes = 0;
  const push = (probe: number | null, tone: CellTone, text: string, code: string, done = false) =>
    frames.push({ open: [...open], chains: [], probe, probed: [...probed], tone, text, code, probes, done });

  push(h, "accent", `hash(${key}) = ${key} % ${m} = ${h}. Start probing at slot ${h}.`, `index = key % table_size   # ${h}`);
  let firstDel = -1;
  for (let i = 0; i < m; i++) {
    const idx = probeIndex(h, i, m, s);
    probed.push(idx);
    probes++;
    const slot = open[idx];
    const where = i === 0 ? `slot ${idx}` : `probe ${i}: ${probeExpr(h, i, m, s)} = ${idx}`;
    if (slot === null) {
      if (op === "insert") {
        const dest = firstDel >= 0 ? firstDel : idx;
        open[dest] = key;
        push(dest, "found", `${where} is empty (None). ${firstDel >= 0 ? `Key absent, so reuse the first tombstone at slot ${dest}.` : `Place ${key} here.`} ${probes} probe${probes > 1 ? "s" : ""}.`, "table[index] = key", true);
        return { frames, open, chains: [], probes, ok: true, msg: `inserted at ${dest}` };
      }
      push(idx, "danger", `${where} is None, so the search STOPS: ${key} is not in the table (${probes} probes).`, "if table[index] is None: return None", true);
      return { frames, open, chains: [], probes, ok: false, msg: "not found" };
    }
    if (slot === "DEL") {
      if (op === "insert" && firstDel < 0) firstDel = idx;
      push(idx, "muted", `${where} holds "<DELETED>": skip the tombstone and keep probing. Stopping here could miss a key placed further along.${op === "insert" && firstDel === idx ? " (Remember it as a possible spot.)" : ""}`, 'if table[index] == "<DELETED>": continue');
      continue;
    }
    if (slot === key) {
      if (op === "insert") {
        push(idx, "found", `${where} already holds ${key}: duplicate, nothing to insert.`, "if table[index] == key: return", true);
        return { frames, open, chains: [], probes, ok: false, msg: "duplicate" };
      }
      if (op === "search") {
        push(idx, "found", `${where} holds ${key}: FOUND after ${probes} probe${probes > 1 ? "s" : ""}.`, "if table[index] == key: return index", true);
        return { frames, open, chains: [], probes, ok: true, msg: `found at ${idx}` };
      }
      open[idx] = "DEL";
      push(idx, "danger", `${where} holds ${key}. Replace it with a "<DELETED>" tombstone (not None!) so later probe chains still work.`, 'table[index] = "<DELETED>"', true);
      return { frames, open, chains: [], probes, ok: true, msg: `deleted from ${idx}` };
    }
    push(idx, "active", `${where} holds ${slot}: collision. Probe the next slot${s === "quadratic" ? ` with offset ${(i + 1) * (i + 1)}` : ""}.`, s === "linear" ? "index = (home + i) % table_size" : "index = (home + i * i) % table_size");
  }
  if (op === "insert" && firstDel >= 0) {
    open[firstDel] = key;
    push(firstDel, "found", `No empty slot was found, but there is a tombstone at ${firstDel}: place ${key} there.`, "table[first_deleted] = key", true);
    return { frames, open, chains: [], probes, ok: true, msg: `inserted at ${firstDel}` };
  }
  push(null, "danger", op === "insert" ? `Probed ${m} slots without finding room.${s === "quadratic" ? " Quadratic probing can cycle without visiting every slot, especially when α > 0.5." : " The table is full."} A resize + full rehash is needed.` : `Probed all ${m} slots: not found.`, "raise TableFullError", true);
  return { frames, open, chains: [], probes, ok: false, msg: op === "insert" ? "no room" : "not found" };
}

function buildChain(op: Op, chains0: number[][], key: number): Built {
  const m = chains0.length;
  const chains = chains0.map((c) => [...c]);
  const frames: HFrame[] = [];
  const h = hashOf(key, m);
  let probes = 1;
  const push = (chainPos: number | undefined, tone: CellTone, text: string, code: string, done = false) =>
    frames.push({ open: [], chains: chains.map((c) => [...c]), probe: h, chainPos, probed: [h], tone, text, code, probes, done });
  push(undefined, "accent", `hash(${key}) = ${key} % ${m} = ${h}. Go to bucket ${h}: ${chains[h].length ? `a chain of ${chains[h].length}` : "empty"}.`, `bucket = self.table[key % self.table_size]`);
  const chain = chains[h];
  for (let j = 0; j < chain.length; j++) {
    probes++;
    if (chain[j] === key) {
      if (op === "insert") {
        push(j, "found", `Node ${j} already holds ${key}: duplicate.`, "if node == key: return", true);
        return { frames, open: [], chains, probes, ok: false, msg: "duplicate" };
      }
      if (op === "search") {
        push(j, "found", `Node ${j} holds ${key}: FOUND (${probes} probes).`, "if node == key: return node", true);
        return { frames, open: [], chains, probes, ok: true, msg: `found in bucket ${h}` };
      }
      push(j, "danger", `Node ${j} holds ${key}: unlink it from the chain. Chaining needs no tombstones.`, "bucket.remove(node)");
      chain.splice(j, 1);
      push(undefined, "found", `${key} removed from bucket ${h}.`, "# done", true);
      return { frames, open: [], chains, probes, ok: true, msg: `deleted from bucket ${h}` };
    }
    push(j, "active", `Node ${j} holds ${chain[j]} ≠ ${key}: follow next.`, "node = node.next");
  }
  if (op === "insert") {
    chain.push(key);
    push(chain.length - 1, "found", `End of chain: append ${key}. Other buckets are untouched, so there is no clustering.`, "bucket.append(key)", true);
    return { frames, open: [], chains, probes, ok: true, msg: `inserted in bucket ${h}` };
  }
  push(undefined, "danger", `End of chain: ${key} not found.`, "return None", true);
  return { frames, open: [], chains, probes, ok: false, msg: "not found" };
}

function emptyOpen(m: number): Slot[] {
  return Array.from({ length: m }, () => null);
}
function emptyChains(m: number): number[][] {
  return Array.from({ length: m }, () => []);
}

function buildAll(keys: number[], m: number, s: Strategy) {
  let open = emptyOpen(m);
  let chains = emptyChains(m);
  let probes = 0;
  for (const k of keys) {
    const b = s === "chaining" ? buildChain("insert", chains, k) : buildOpen("insert", open, k, s);
    open = s === "chaining" ? open : b.open;
    chains = s === "chaining" ? b.chains : chains;
    probes += b.probes;
  }
  return { open, chains, probes };
}

/** Index -> length of the contiguous occupied run it belongs to (wraps around). */
function clusterRuns(open: Slot[]): number[] {
  const m = open.length;
  const res = new Array<number>(m).fill(0);
  const occ = open.map((s) => s !== null);
  if (occ.every(Boolean)) return res.fill(m);
  const start = occ.findIndex((o) => !o); // begin scanning just after an empty slot
  let i = (start + 1) % m;
  let run: number[] = [];
  for (let c = 0; c < m; c++) {
    if (occ[i]) run.push(i);
    else {
      run.forEach((j) => (res[j] = run.length));
      run = [];
    }
    i = (i + 1) % m;
  }
  run.forEach((j) => (res[j] = run.length));
  return res;
}

const CLUSTERED = [17, 34, 51, 68, 85, 18, 35, 52, 19, 36, 53];
const START_KEYS = [23, 44, 12, 34, 56, 7];

export default function HashTableViz() {
  const [m, setM] = useState(11);
  const [strategy, setStrategy] = useState<Strategy>("linear");
  const [keyText, setKeyText] = useState("45");
  const [open, setOpen] = useState<Slot[]>(() => buildAll(START_KEYS, 11, "linear").open);
  const [chains, setChains] = useState<number[][]>(() => buildAll(START_KEYS, 11, "chaining").chains);
  const [totalProbes, setTotalProbes] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const [frames, setFrames] = useState<HFrame[]>(() => [
    { open: buildAll(START_KEYS, 11, "linear").open, chains: buildAll(START_KEYS, 11, "chaining").chains, probe: null, probed: [], tone: "filled", text: "Insert, search or delete a key. Try the clustered-keys preset with linear vs quadratic probing.", code: "index = key % table_size", probes: 0, done: true },
  ]);
  const stepper = useStepper(frames, 1000);
  const fr = stepper.frame;

  const key = Number.parseInt(keyText, 10);
  const validKey = Number.isFinite(key) && Math.abs(key) < 100000;

  const liveKeys = (): number[] => (strategy === "chaining" ? chains.flat() : (open.filter((s) => typeof s === "number") as number[]));

  const reset = (size: number, s: Strategy, keys: number[], note: string) => {
    const b = buildAll(keys, size, s);
    setM(size);
    setStrategy(s);
    setOpen(s === "chaining" ? emptyOpen(size) : b.open);
    setChains(s === "chaining" ? b.chains : emptyChains(size));
    setTotalProbes(b.probes);
    setFrames([{ open: b.open, chains: b.chains, probe: null, probed: [], tone: "filled", text: note, code: "# rehash: insert every key again", probes: b.probes, done: true }]);
    setLog((l) => [`${note} (${b.probes} probes)`, ...l]);
  };

  const doOp = (op: Op) => {
    if (!validKey) return;
    const b = strategy === "chaining" ? buildChain(op, chains, key) : buildOpen(op, open, key, strategy);
    if (strategy === "chaining") setChains(b.chains);
    else setOpen(b.open);
    setFrames(b.frames);
    setTotalProbes((t) => t + b.probes);
    setLog((l) => [`${op}(${key}) → ${b.msg} · ${b.probes} probe${b.probes > 1 ? "s" : ""}`, ...l]);
  };

  const shownOpen = fr.open.length ? fr.open : open;
  const shownChains = fr.chains.length ? fr.chains : chains;
  const items = strategy === "chaining" ? shownChains.reduce((a, c) => a + c.length, 0) : shownOpen.filter((s) => typeof s === "number").length;
  const tombstones = strategy === "chaining" ? 0 : shownOpen.filter((s) => s === "DEL").length;
  const alpha = items / m;
  const runs = useMemo(() => (strategy === "chaining" ? [] : clusterRuns(shownOpen)), [strategy, shownOpen]);
  const largest = runs.length ? Math.max(...runs) : 0;

  const comparison = useMemo(() => {
    const lin = buildAll(CLUSTERED, 17, "linear").probes;
    const quad = buildAll(CLUSTERED, 17, "quadratic").probes;
    const ch = buildAll(CLUSTERED, 17, "chaining").probes;
    return { lin, quad, ch };
  }, []);

  return (
    <VizFrame
      title="Hash Table Builder"
      subtitle="hash(key) = key % table_size. Collisions are resolved by open addressing (probing) or separate chaining."
      stats={
        <>
          <StatPill label="α = items / size" value={`${items}/${m} = ${alpha.toFixed(2)}`} tone={alpha > 0.7 ? "bad" : alpha > 0.5 ? "warn" : "good"} />
          {strategy !== "chaining" && <StatPill label="tombstones" value={tombstones} tone={tombstones ? "warn" : "default"} />}
          {strategy !== "chaining" && <StatPill label="largest cluster" value={largest} tone={largest >= 4 ? "bad" : largest >= 3 ? "warn" : "default"} />}
          <StatPill label="probes (this op)" value={fr.probes} />
          <StatPill label="probes (total)" value={totalProbes} />
        </>
      }
      controls={
        <>
          <VizSelect
            label="strategy"
            value={strategy}
            onChange={(s) => reset(m, s, liveKeys(), `Switched to ${s} and rehashed the live keys`)}
            options={[
              { value: "linear", label: "Linear probing" },
              { value: "quadratic", label: "Quadratic probing" },
              { value: "chaining", label: "Separate chaining" },
            ]}
          />
          <VizSelect
            label="table_size"
            value={String(m)}
            onChange={(v) => reset(Number(v), strategy, liveKeys(), `Resized to ${v}: every key must be REHASHED (key % ${v} changes)`)}
            options={["7", "11", "13", "17", "19"].map((v) => ({ value: v, label: v }))}
          />
          <VizInput label="key" value={keyText} onChange={setKeyText} onEnter={() => doOp("insert")} width="w-20" />
          <VizButton variant="primary" onClick={() => doOp("insert")} disabled={!validKey}>
            <Plus size={16} /> Insert
          </VizButton>
          <VizButton onClick={() => doOp("search")} disabled={!validKey}>
            <Search size={16} /> Search
          </VizButton>
          <VizButton variant="danger" onClick={() => doOp("delete")} disabled={!validKey}>
            <Trash2 size={16} /> Delete
          </VizButton>
          <VizButton onClick={() => reset(17, strategy, CLUSTERED, "Loaded clustered keys [17, 34, 51, 68, 85, 18, 35, 52, 19, 36, 53] into size 17")}>
            <Layers size={16} /> Clustered keys
          </VizButton>
          <VizButton variant="ghost" onClick={() => reset(m, strategy, [], "Cleared the table")}>
            <RotateCcw size={16} /> Clear
          </VizButton>
          <div className="ml-auto">
            <StepControls {...stepper} />
          </div>
        </>
      }
      footer={
        <div className="space-y-2">
          <div className="text-sm text-slate-600 dark:text-slate-300">
            Clustered preset, total insert probes at size 17: <b>linear {comparison.lin}</b> · <b>quadratic {comparison.quad}</b> · <b>chaining {comparison.ch}</b>. Keys ≡ 0, 1, 2 (mod 17) pile into one long run under linear probing (primary clustering).
          </div>
          <VizLog entries={log} />
        </div>
      }
    >
      {strategy === "chaining" ? (
        <div className="space-y-1.5">
          {shownChains.map((chain, i) => {
            const active = fr.probe === i;
            return (
              <div key={i} className="flex items-center gap-2">
                <div className={`flex h-10 w-12 shrink-0 items-center justify-center rounded-lg border-2 font-mono text-sm font-semibold transition-all ${active ? cellTone.accent : cellTone.filled}`}>[{i}]</div>
                {chain.map((v, j) => {
                  const tone: CellTone = active && fr.chainPos === j ? fr.tone : "filled";
                  return (
                    <div key={`${j}-${v}`} className="flex items-center gap-2">
                      <span className="text-slate-400">→</span>
                      <div className={`flex h-10 min-w-12 items-center justify-center rounded-lg border-2 px-2 font-mono text-base font-semibold transition-all duration-300 ${cellTone[tone]}`}>{v}</div>
                    </div>
                  );
                })}
                <span className="font-mono text-xs text-slate-400">{chain.length ? "→ None" : "None"}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-x-1.5 gap-y-4" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(3.9rem, 1fr))` }}>
          {shownOpen.map((slot, i) => {
            let tone: CellTone = slot === null ? "empty" : slot === "DEL" ? "muted" : "filled";
            if (fr.probe === i) tone = fr.tone;
            const order = fr.probed.indexOf(i);
            const run = runs[i] ?? 0;
            return (
              <div key={i} className="flex flex-col items-center">
                <span className="h-4 font-mono text-[0.7rem] font-bold text-amber-600 dark:text-amber-300">{order >= 0 ? `#${order + 1}` : ""}</span>
                <div className={`flex h-14 w-full items-center justify-center rounded-lg border-2 font-mono font-semibold transition-all duration-300 ${cellTone[tone]} ${slot === "DEL" ? "text-[0.65rem] text-rose-500" : "text-lg"}`}>
                  {slot === null ? "∅" : slot === "DEL" ? "<DELETED>" : slot}
                </div>
                <div className={`mt-1 h-1.5 w-full rounded transition-all ${run >= 4 ? "bg-rose-500" : run >= 2 ? "bg-amber-400" : "bg-transparent"}`} title={run ? `cluster of ${run}` : ""} />
                <span className="font-mono text-xs text-slate-500">{i}</span>
              </div>
            );
          })}
        </div>
      )}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 font-mono text-sm text-slate-100">{fr.code}</pre>
        <div className="flex flex-wrap content-start gap-3 text-sm">
          {strategy !== "chaining" && (
            <>
              <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-6 rounded bg-amber-400" /> cluster (run ≥ 2)</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-6 rounded bg-rose-500" /> long cluster (≥ 4)</span>
              <span className="inline-flex items-center gap-1.5"><span className="font-mono text-xs font-bold text-amber-600">#k</span> probe order</span>
            </>
          )}
          <span className="text-slate-500">Keep α below about 0.5 for quadratic probing and below about 0.7 for linear probing. Resizing means rehashing every key.</span>
        </div>
      </div>
      <VizNarration>{fr.text}</VizNarration>
    </VizFrame>
  );
}
