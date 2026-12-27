// Lesson 9: call-stack push/unwind visualizer + Dale's Three-Question
// Verification checklist (Base-Case, Smaller-Caller, General-Case).

import { useMemo, useState } from "react";
import { CheckCircle2, XCircle, Layers } from "lucide-react";
import { StatPill, StepControls, VizButton, VizFrame, VizInput, VizNarration, VizSelect, useStepper } from "./VizKit";

type FnKey = "factorial" | "sum_list" | "fibonacci" | "power";
type Kind = "call" | "base" | "compute" | "return";

interface StackFrame {
  label: string; // factorial(3)
  state: string; // local state / pending expression
}

interface RFrame {
  stack: StackFrame[];
  kind: Kind;
  text: string;
  calls: number;
  returned?: { label: string; value: number };
  counts: Record<number, number>; // fib(k) evaluation counts
  depth: number;
  maxDepth: number;
}

/* ---------------- tracers ---------------- */

function trace(fn: FnKey, input: { n: number; list: number[]; b: number; e: number }): RFrame[] {
  const frames: RFrame[] = [];
  const stack: StackFrame[] = [];
  const counts: Record<number, number> = {};
  let calls = 0;
  let maxDepth = 0;
  const snap = (kind: Kind, text: string, returned?: RFrame["returned"]) =>
    frames.push({ stack: stack.map((s) => ({ ...s })), kind, text, calls, returned, counts: { ...counts }, depth: stack.length, maxDepth });
  const push = (label: string, state: string) => {
    calls++;
    stack.push({ label, state });
    maxDepth = Math.max(maxDepth, stack.length);
    snap("call", `CALL ${label}: push a new frame (depth ${stack.length}).`);
  };
  const top = () => stack[stack.length - 1];
  const pop = (label: string, value: number) => {
    stack.pop();
    snap("return", stack.length ? `${label} returns ${value} to ${top().label}. Pop its frame.` : `${label} returns ${value}: the final answer. The stack is empty.`, { label, value });
  };

  const factorial = (n: number): number => {
    const label = `factorial(${n})`;
    push(label, n <= 1 ? "n <= 1 ?" : `waiting: ${n} * factorial(${n - 1})`);
    if (n <= 1) {
      top().state = "base case → return 1";
      snap("base", `Base case: n = ${n} ≤ 1, so return 1 without recursing.`);
      pop(label, 1);
      return 1;
    }
    const sub = factorial(n - 1);
    const r = n * sub;
    top().state = `${n} * ${sub} = ${r}`;
    snap("compute", `Back in ${label}: finish the pending work: ${n} * ${sub} = ${r}.`);
    pop(label, r);
    return r;
  };

  const sumList = (lst: number[]): number => {
    const label = `sum_list([${lst.join(", ")}])`;
    push(label, lst.length === 0 ? "empty ?" : `waiting: ${lst[0]} + sum_list([${lst.slice(1).join(", ")}])`);
    if (lst.length === 0) {
      top().state = "base case → return 0";
      snap("base", "Base case: the list is empty, so return 0.");
      pop(label, 0);
      return 0;
    }
    const sub = sumList(lst.slice(1));
    const r = lst[0] + sub;
    top().state = `${lst[0]} + ${sub} = ${r}`;
    snap("compute", `Back in ${label}: ${lst[0]} + ${sub} = ${r}.`);
    pop(label, r);
    return r;
  };

  const fib = (n: number): number => {
    const label = `fib(${n})`;
    counts[n] = (counts[n] ?? 0) + 1;
    push(label, n <= 1 ? "n <= 1 ?" : `waiting: fib(${n - 1}) + fib(${n - 2})`);
    if (counts[n] > 1) frames[frames.length - 1].text += ` ⚠ fib(${n}) is being computed for the ${ordinal(counts[n])} time!`;
    if (n <= 1) {
      top().state = `base case → return ${n}`;
      snap("base", `Base case: fib(${n}) = ${n}.`);
      pop(label, n);
      return n;
    }
    const a = fib(n - 1);
    top().state = `fib(${n - 1}) = ${a}, waiting: fib(${n - 2})`;
    snap("compute", `${label} has fib(${n - 1}) = ${a}; now it calls fib(${n - 2}).`);
    const b = fib(n - 2);
    const r = a + b;
    top().state = `${a} + ${b} = ${r}`;
    snap("compute", `Back in ${label}: ${a} + ${b} = ${r}.`);
    pop(label, r);
    return r;
  };

  const power = (b: number, e: number): number => {
    const label = `power(${b}, ${e})`;
    push(label, e === 0 ? "e == 0 ?" : `waiting: ${b} * power(${b}, ${e - 1})`);
    if (e === 0) {
      top().state = "base case → return 1";
      snap("base", "Base case: e = 0, so return 1.");
      pop(label, 1);
      return 1;
    }
    const sub = power(b, e - 1);
    const r = b * sub;
    top().state = `${b} * ${sub} = ${r}`;
    snap("compute", `Back in ${label}: ${b} * ${sub} = ${r}.`);
    pop(label, r);
    return r;
  };

  if (fn === "factorial") factorial(input.n);
  else if (fn === "sum_list") sumList(input.list);
  else if (fn === "fibonacci") fib(input.n);
  else power(input.b, input.e);
  return frames;
}

function ordinal(k: number) {
  return k === 2 ? "2nd" : k === 3 ? "3rd" : `${k}th`;
}

/* ---------------- Three-Question data ---------------- */

interface QInfo {
  code: string;
  broken: string;
  brokenNote: string;
  fails: 0 | 1 | 2;
  answers: [string, string, string];
}

const QUESTIONS = [
  { name: "Base-Case Question", ask: "Is there a nonrecursive way out of the function, and does it work correctly for that case?" },
  { name: "Smaller-Caller Question", ask: "Does each recursive call involve a smaller case of the original problem, leading inevitably to the base case?" },
  { name: "General-Case Question", ask: "Assuming the recursive call(s) work correctly, does the whole function work correctly?" },
];

const INFO: Record<FnKey, QInfo> = {
  factorial: {
    code: `def factorial(n):
    if n <= 1:                 # base case
        return 1
    return n * factorial(n - 1)`,
    broken: `def factorial(n):
    return n * factorial(n - 1)   # no way out!`,
    brokenNote: "There is no nonrecursive way out, so the calls go on (n = 0, -1, -2, …) until RecursionError.",
    fails: 0,
    answers: [
      "Yes: when n <= 1 it returns 1 without recursing, and 0! = 1! = 1 is correct.",
      "Yes: each call uses n - 1, so n decreases by 1 until it reaches 1.",
      "Yes: if factorial(n - 1) = (n-1)!, then n * (n-1)! = n!, which is correct.",
    ],
  },
  sum_list: {
    code: `def sum_list(lst):
    if len(lst) == 0:          # base case
        return 0
    return lst[0] + sum_list(lst[1:])`,
    broken: `def sum_list(lst):
    if len(lst) == 0:
        return 0
    return lst[0] + sum_list(lst)   # same size!`,
    brokenNote: "The recursive call passes the SAME list, so the problem never shrinks and the base case is never reached.",
    fails: 1,
    answers: [
      "Yes: the empty list returns 0, the correct sum of no numbers.",
      "Yes: lst[1:] is one element shorter on every call, so it reaches [].",
      "Yes: if sum_list(lst[1:]) is correct, adding lst[0] gives the sum of the whole list.",
    ],
  },
  fibonacci: {
    code: `def fibonacci(n):
    if n <= 1:                 # base cases: 0 and 1
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)`,
    broken: `def fibonacci(n):
    if n == 0:                 # only ONE base case
        return 0
    return fibonacci(n - 1) + fibonacci(n - 2)`,
    brokenNote: "fibonacci(1) calls fibonacci(-1). The calls get smaller but skip past the only base case, so they never reach it.",
    fails: 1,
    answers: [
      "Yes: fib(0) = 0 and fib(1) = 1 return without recursion.",
      "Yes: n - 1 and n - 2 both decrease and land on 1 or 0 (two base cases are needed because we step by 2).",
      "Yes: fib(n) = fib(n-1) + fib(n-2) is the definition. (Correct, but exponential: see the recomputation counts!)",
    ],
  },
  power: {
    code: `def power(b, e):
    if e == 0:                 # base case
        return 1
    return b * power(b, e - 1)`,
    broken: `def power(b, e):
    if e == 0:
        return 1
    return b + power(b, e - 1)   # + instead of *`,
    brokenNote: "The base case and shrinking are fine, but combining with + computes b·e + 1, not bᵉ. The general case is wrong.",
    fails: 2,
    answers: [
      "Yes: e == 0 returns 1, and b⁰ = 1.",
      "Yes: e decreases by 1 each call until it reaches 0.",
      "Yes: if power(b, e-1) = bᵉ⁻¹, then b * bᵉ⁻¹ = bᵉ.",
    ],
  },
};

/* ---------------- component ---------------- */

export default function RecursionViz() {
  const [fn, setFn] = useState<FnKey>("factorial");
  const [nText, setNText] = useState("4");
  const [listText, setListText] = useState("3, 1, 4, 2");
  const [bText, setBText] = useState("2");
  const [eText, setEText] = useState("4");
  const [broken, setBroken] = useState(false);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const input = useMemo(() => {
    const maxN = fn === "fibonacci" ? 6 : 8;
    const n = Math.max(0, Math.min(maxN, Number.parseInt(nText, 10) || 0));
    const list = listText
      .split(/[\s,]+/)
      .filter(Boolean)
      .map((x) => Number.parseInt(x, 10))
      .filter((x) => Number.isFinite(x))
      .slice(0, 6);
    const b = Math.max(-9, Math.min(9, Number.parseInt(bText, 10) || 0));
    const e = Math.max(0, Math.min(8, Number.parseInt(eText, 10) || 0));
    return { n, list, b, e };
  }, [fn, nText, listText, bText, eText]);

  const frames = useMemo(() => trace(fn, input), [fn, input]);
  const stepper = useStepper(frames, 800);
  const fr = stepper.frame;
  const info = INFO[fn];

  const topIdx = fr.stack.length - 1;
  const fibKeys = Object.keys(fr.counts).map(Number).sort((a, b) => b - a);

  return (
    <div className="space-y-6">
      <VizFrame
        title="Call Stack: Push & Unwind"
        subtitle="Each call pushes a frame. Base cases return directly, and results flow back down as frames are popped."
        stats={
          <>
            <StatPill label="calls" value={fr.calls} tone={fn === "fibonacci" && fr.calls > 10 ? "warn" : "default"} />
            <StatPill label="depth" value={fr.depth} />
            <StatPill label="max depth" value={fr.maxDepth} />
          </>
        }
        controls={
          <>
            <VizSelect
              label="function"
              value={fn}
              onChange={(v) => {
                setFn(v);
                setBroken(false);
              }}
              options={[
                { value: "factorial", label: "factorial(n)" },
                { value: "sum_list", label: "sum_list(lst)" },
                { value: "fibonacci", label: "fibonacci(n) naive" },
                { value: "power", label: "power(b, e)" },
              ]}
            />
            {(fn === "factorial" || fn === "fibonacci") && <VizInput label={`n (0–${fn === "fibonacci" ? 6 : 8})`} value={nText} onChange={setNText} width="w-14" />}
            {fn === "sum_list" && <VizInput label="lst" value={listText} onChange={setListText} width="w-40" />}
            {fn === "power" && (
              <>
                <VizInput label="b" value={bText} onChange={setBText} width="w-14" />
                <VizInput label="e" value={eText} onChange={setEText} width="w-14" />
              </>
            )}
            <div className="ml-auto">
              <StepControls {...stepper} />
            </div>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Layers size={14} /> run-time stack (top first)
            </div>
            <div className="flex min-h-[12rem] flex-col gap-2">
              {fr.returned && (
                <div className="animate-pop self-start rounded-full bg-emerald-600 px-4 py-1 font-mono text-sm font-semibold text-white">
                  ↩ {fr.returned.label} returned {fr.returned.value}
                </div>
              )}
              {[...fr.stack].reverse().map((s, ri) => {
                const i = topIdx - ri;
                const isTop = i === topIdx;
                const tone = isTop
                  ? fr.kind === "base"
                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60"
                    : fr.kind === "call"
                      ? "border-amber-500 bg-amber-50 dark:bg-amber-950/60"
                      : "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60"
                  : "border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-800";
                return (
                  <div
                    key={`${i}-${s.label}`}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 px-4 py-2 transition-all duration-300 ${tone} ${isTop && fr.kind === "call" ? "animate-pop" : ""}`}
                    style={{ marginLeft: `${Math.min(i, 8) * 0.6}rem` }}
                  >
                    <span className="font-mono text-lg font-semibold">{s.label}</span>
                    <span className="font-mono text-sm text-slate-600 dark:text-slate-300">{s.state}</span>
                  </div>
                );
              })}
              {fr.stack.length === 0 && !fr.returned && <div className="text-sm text-slate-400">stack is empty</div>}
              <div className="mt-1 h-2 rounded bg-slate-300 dark:bg-slate-700" title="bottom of stack" />
            </div>
          </div>
          <div>
            {fn === "fibonacci" ? (
              <div>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">times each fib(k) was computed</div>
                <table className="w-full font-mono text-sm">
                  <tbody>
                    {fibKeys.map((k) => (
                      <tr key={k} className="border-b border-slate-200 dark:border-slate-800">
                        <td className="py-1">fib({k})</td>
                        <td className="py-1">
                          <div className="flex items-center gap-2">
                            <div className={`h-3 rounded transition-all duration-300 ${fr.counts[k] > 1 ? "bg-rose-500" : "bg-emerald-500"}`} style={{ width: `${fr.counts[k] * 0.9}rem` }} />
                            <span className={fr.counts[k] > 1 ? "font-bold text-rose-600 dark:text-rose-300" : ""}>×{fr.counts[k]}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-3 text-xs text-slate-500">
                  Naive recursion recomputes the same subproblems, so the calls grow exponentially (≈ 1.6ⁿ). An iterative loop needs only n - 1 additions.
                </p>
              </div>
            ) : (
              <div>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">code</div>
                <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 font-mono text-sm leading-relaxed text-slate-100">{info.code}</pre>
              </div>
            )}
          </div>
        </div>
        <VizNarration>{fr.text}</VizNarration>
      </VizFrame>

      <VizFrame
        title="Dale's Three-Question Verification"
        subtitle="Answer all three with 'yes' before you trust a recursive function."
        controls={
          <>
            <VizButton variant={broken ? "danger" : "secondary"} onClick={() => setBroken((b) => !b)}>
              {broken ? "Showing BROKEN variant" : "Show a broken variant"}
            </VizButton>
            <span className="text-sm text-slate-500">Tick each question as the class verifies it.</span>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <pre className={`overflow-x-auto rounded-lg p-4 font-mono text-sm leading-relaxed ${broken ? "bg-rose-950 text-rose-50" : "bg-slate-900 text-slate-100"}`}>
            {broken ? info.broken : info.code}
          </pre>
          <div className="space-y-3">
            {QUESTIONS.map((q, i) => {
              const failing = broken && info.fails === i;
              const key = `${fn}-${broken ? "b" : "ok"}-${i}`;
              return (
                <label
                  key={q.name}
                  className={`block cursor-pointer rounded-xl border-2 p-3 transition-all ${
                    failing
                      ? "border-rose-500 bg-rose-50 dark:bg-rose-950/50"
                      : checked[key]
                        ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40"
                        : "border-slate-200 dark:border-slate-700"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      className="mt-1 h-5 w-5 accent-emerald-600"
                      checked={!!checked[key]}
                      onChange={(e) => setChecked((c) => ({ ...c, [key]: e.target.checked }))}
                    />
                    <div>
                      <div className="flex items-center gap-2 font-semibold">
                        {i + 1}. {q.name}
                        {broken && (failing ? <XCircle size={18} className="text-rose-600" /> : <CheckCircle2 size={18} className="text-emerald-600" />)}
                      </div>
                      <div className="text-sm text-slate-600 dark:text-slate-300">{q.ask}</div>
                      {(checked[key] || broken) && (
                        <div className={`mt-2 text-sm ${failing ? "font-semibold text-rose-700 dark:text-rose-300" : "text-emerald-800 dark:text-emerald-200"}`}>
                          {failing ? `NO: ${info.brokenNote}` : broken ? "Still passes for this variant. The failure is elsewhere." : info.answers[i]}
                        </div>
                      )}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </VizFrame>
    </div>
  );
}
