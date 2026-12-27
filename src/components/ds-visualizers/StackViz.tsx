// Lesson 2: array-based stack with top index + LIFO bracket-matching trace.
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import {
  VizFrame,
  VizButton,
  VizInput,
  VizSelect,
  StatPill,
  VizLog,
  VizNarration,
  StepControls,
  cellTone,
  useStepper,
  type CellTone,
} from "./VizKit";

type Mode = "ops" | "brackets";

export default function StackViz() {
  const [mode, setMode] = useState<Mode>("ops");
  return (
    <div className="space-y-4">
      <div className="inline-flex overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700">
        {(
          [
            ["ops", "Push / Pop / Peek"],
            ["brackets", "LIFO in action: bracket matcher"],
          ] as [Mode, string][]
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`px-4 py-2 text-sm font-medium transition ${
              mode === m
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {mode === "ops" ? <StackOps /> : <BracketTrace />}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function StackOps() {
  const [capacity, setCapacity] = useState("6");
  const cap = Number(capacity);
  const [items, setItems] = useState<(string | null)[]>(() => ["5", "12", "8", null, null, null]);
  const [top, setTop] = useState(2);
  const [input, setInput] = useState("20");
  const [log, setLog] = useState<string[]>([]);
  const [msg, setMsg] = useState<{ err: boolean; text: string }>({ err: false, text: "Try push, pop and peek. Watch the `top` index." });
  const [flash, setFlash] = useState<{ i: number; tone: CellTone } | null>(null);

  const record = (text: string, err = false) => {
    setMsg({ err, text });
    setLog((l) => [text, ...l].slice(0, 40));
  };

  const changeCap = (c: string) => {
    const n = Number(c);
    setCapacity(c);
    setItems(Array(n).fill(null));
    setTop(-1);
    setFlash(null);
    record(`StackType(capacity=${n}) → self._items = [None] * ${n}, self._top = -1`);
  };

  const push = () => {
    const v = input.trim() || "?";
    if (top === cap - 1) {
      setFlash({ i: top, tone: "danger" });
      return record(`push(${v}) → FullStackError: top == capacity - 1 (${top})`, true);
    }
    const t = top + 1;
    const next = [...items];
    next[t] = v;
    setItems(next);
    setTop(t);
    setFlash({ i: t, tone: "found" });
    record(`push(${v}): top += 1 → ${t}; items[${t}] = ${v}`);
    setInput(String(Math.floor(Math.random() * 90) + 10));
  };

  const pop = () => {
    if (top === -1) return record("pop() → EmptyStackError: top == -1", true);
    const v = items[top];
    const next = [...items];
    next[top] = null;
    setItems(next);
    setTop(top - 1);
    setFlash(top - 1 >= 0 ? { i: top - 1, tone: "accent" } : null);
    record(`pop(): item = items[${top}] (${v}); items[${top}] = None; top -= 1 → ${top - 1}; return ${v}`);
  };

  const peek = () => {
    if (top === -1) return record("peek() → EmptyStackError: top == -1", true);
    setFlash({ i: top, tone: "active" });
    record(`peek() → items[${top}] = ${items[top]} (stack unchanged)`);
  };

  const rows = Array.from({ length: cap }, (_, k) => cap - 1 - k);

  return (
    <VizFrame
      title="Array-based stack (StackType)"
      subtitle="Fixed capacity. top is the index of the top item, and -1 means empty."
      stats={
        <>
          <StatPill label="top" value={top} tone={top === -1 ? "warn" : "default"} />
          <StatPill label="length" value={top + 1} />
          <StatPill label="capacity" value={cap} />
          <StatPill label="state" value={top === -1 ? "empty" : top === cap - 1 ? "full" : "ok"} tone={top === cap - 1 ? "bad" : top === -1 ? "warn" : "good"} />
        </>
      }
      controls={
        <>
          <VizInput value={input} onChange={setInput} onEnter={push} label="item" />
          <VizButton onClick={push} variant="primary">push</VizButton>
          <VizButton onClick={pop}>pop</VizButton>
          <VizButton onClick={peek}>peek</VizButton>
          <div className="ml-auto">
            <VizSelect
              value={capacity}
              onChange={changeCap}
              label="capacity"
              options={["4", "5", "6", "7", "8"].map((v) => ({ value: v, label: v }))}
            />
          </div>
        </>
      }
      footer={<VizLog entries={log} />}
    >
      <div className="flex flex-wrap items-start justify-center gap-10">
        <div className="flex flex-col gap-1.5">
          {rows.map((i) => {
            const filled = i <= top;
            const tone: CellTone = flash?.i === i ? flash.tone : filled ? "filled" : "empty";
            return (
              <div key={i} className="flex items-center gap-3">
                <span className="w-8 text-right font-mono text-sm text-slate-500">[{i}]</span>
                <div
                  key={`${i}-${items[i]}`}
                  className={`flex h-12 w-32 items-center justify-center rounded-lg border-2 font-mono text-xl font-semibold transition-all ${cellTone[tone]} ${filled && flash?.i === i ? "animate-pop" : ""}`}
                >
                  {filled ? items[i] : "None"}
                </div>
                <div className="w-24">
                  {i === top && (
                    <span className="inline-flex items-center gap-1 font-mono text-base font-bold text-indigo-600 dark:text-indigo-300">
                      <ArrowLeft size={18} /> top
                    </span>
                  )}
                </div>
              </div>
            );
          })}
          <div className="flex items-center gap-3">
            <span className="w-8" />
            <div className="h-1 w-32 rounded bg-slate-400 dark:bg-slate-600" />
            <div className="w-24">
              {top === -1 && <span className="font-mono text-sm font-bold text-amber-600 dark:text-amber-300">top = -1</span>}
            </div>
          </div>
        </div>
        <div className="max-w-sm space-y-3 text-sm">
          <pre className="rounded-lg bg-slate-50 p-3 font-mono text-xs leading-relaxed dark:bg-slate-950">{`def push(self, item):
    if self.is_full():
        raise FullStackError()
    self._top += 1
    self._items[self._top] = item

def pop(self):
    if self.is_empty():
        raise EmptyStackError()
    item = self._items[self._top]
    self._items[self._top] = None
    self._top -= 1
    return item`}</pre>
          <p className="text-slate-600 dark:text-slate-300">Every operation touches one slot and the <code className="font-mono">top</code> index, so each one is <strong>O(1)</strong>.</p>
        </div>
      </div>
      <VizNarration>
        <span className={msg.err ? "font-semibold text-rose-700 dark:text-rose-300" : ""}>{msg.text.replaceAll("`", "")}</span>
      </VizNarration>
    </VizFrame>
  );
}

/* ------------------------------------------------------------------ */

interface BracketFrame {
  i: number; // index of current char, -1 = before start
  stack: string[];
  narration: string;
  status: "running" | "ok" | "fail";
  pushed?: boolean;
}

const PAIRS: Record<string, string> = { ")": "(", "]": "[", "}": "{" };

function bracketFrames(s: string): BracketFrame[] {
  const frames: BracketFrame[] = [{ i: -1, stack: [], narration: `Scan "${s}" left to right with an empty stack.`, status: "running" }];
  const stack: string[] = [];
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if ("([{".includes(c)) {
      stack.push(c);
      frames.push({ i, stack: [...stack], narration: `'${c}' is an opener → push('${c}')`, status: "running", pushed: true });
    } else if (c in PAIRS) {
      if (stack.length === 0) {
        frames.push({ i, stack: [], narration: `'${c}' is a closer but the stack is empty → NOT balanced`, status: "fail" });
        return frames;
      }
      const t = stack.pop()!;
      if (t !== PAIRS[c]) {
        frames.push({ i, stack: [...stack, t], narration: `'${c}' closes '${PAIRS[c]}' but top is '${t}' → mismatch, NOT balanced`, status: "fail" });
        return frames;
      }
      frames.push({ i, stack: [...stack], narration: `'${c}' matches top '${t}' → pop()`, status: "running" });
    } else {
      frames.push({ i, stack: [...stack], narration: `'${c}' is not a bracket → skip`, status: "running" });
    }
  }
  frames.push(
    stack.length === 0
      ? { i: s.length, stack: [], narration: "End of input and the stack is empty → BALANCED ✓", status: "ok" }
      : { i: s.length, stack: [...stack], narration: `End of input but ${stack.length} opener(s) left unmatched → NOT balanced`, status: "fail" },
  );
  return frames;
}

function BracketTrace() {
  const [text, setText] = useState("{[(a+b)*c]-(d)}");
  const [expr, setExpr] = useState(text);
  const frames = useMemo(() => bracketFrames(expr), [expr]);
  const st = useStepper(frames, 800);
  const f = st.frame;

  useEffect(() => {
    // auto-play every new expression
    if (frames.length > 1) st.toggle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frames]);

  return (
    <VizFrame
      title="Balanced brackets (LeetCode #20 idea)"
      subtitle="The most recent unmatched opener must be closed first. That is LIFO."
      stats={
        <StatPill
          label="result"
          value={f.status === "running" ? "…" : f.status === "ok" ? "balanced" : "not balanced"}
          tone={f.status === "ok" ? "good" : f.status === "fail" ? "bad" : "default"}
        />
      }
      controls={
        <>
          <VizInput value={text} onChange={setText} onEnter={() => setExpr(text)} width="w-64" label="expression" />
          <VizButton onClick={() => setExpr(text)} variant="primary">Trace</VizButton>
          <div className="flex gap-1">
            {["([]{})", "([)]", "((()", "{[()()]}"].map((ex) => (
              <VizButton key={ex} variant="ghost" onClick={() => { setText(ex); setExpr(ex); }}>
                <span className="font-mono">{ex}</span>
              </VizButton>
            ))}
          </div>
          <div className="ml-auto">
            <StepControls {...st} />
          </div>
        </>
      }
    >
      <div className="flex flex-wrap justify-center gap-1">
        {expr.split("").map((c, i) => (
          <span
            key={i}
            className={`flex h-12 w-10 items-center justify-center rounded-md border-2 font-mono text-2xl font-bold transition-all ${
              i === f.i ? (f.status === "fail" ? cellTone.danger : cellTone.active) : i < f.i ? cellTone.muted : cellTone.filled
            }`}
          >
            {c}
          </span>
        ))}
      </div>
      <div className="mt-8 flex items-end justify-center gap-10">
        <div className="flex flex-col items-center">
          <div className="flex min-h-[12rem] w-28 flex-col-reverse gap-1 rounded-b-xl border-x-4 border-b-4 border-slate-400 p-2 dark:border-slate-600">
            {f.stack.map((c, i) => (
              <div
                key={`${i}-${c}`}
                className={`animate-pop rounded-md border-2 py-1.5 text-center font-mono text-xl font-bold ${
                  i === f.stack.length - 1 ? (f.status === "fail" ? cellTone.danger : cellTone.accent) : cellTone.filled
                }`}
              >
                {c}
              </div>
            ))}
          </div>
          <span className="mt-2 font-mono text-sm text-slate-500">stack (top ↑)</span>
        </div>
      </div>
      <VizNarration>
        <span className={f.status === "fail" ? "font-semibold text-rose-700 dark:text-rose-300" : f.status === "ok" ? "font-semibold text-emerald-700 dark:text-emerald-300" : ""}>
          {f.narration}
        </span>
      </VizNarration>
    </VizFrame>
  );
}
