// Lesson 1: ADT vs. Implementation toggle + Java/C++/Python snippet switcher.
import { Fragment, useState, type ReactNode } from "react";
import { ArrowDown, ArrowRight, Layers, Cpu } from "lucide-react";
import { snippetSets } from "../../data/ds/pythonBridge";
import { VizFrame, VizButton, VizInput, VizSelect, StatPill, VizLog, VizNarration, cellTone } from "./VizKit";

const CAP = 5;
type View = "logical" | "implementation";
type Lang = "java" | "cpp" | "python";
const LANG_LABEL: Record<Lang, string> = { java: "Java", cpp: "C++", python: "Python" };

const contracts = [
  { op: "push(item)", cat: "Transformer", pre: "Stack is not full.", post: "item is now the top; length grows by 1.", err: "FullStackError when full" },
  { op: "pop()", cat: "Transformer", pre: "Stack is not empty.", post: "Top item removed (and returned in our Python version).", err: "EmptyStackError when empty" },
  { op: "top()", cat: "Observer", pre: "Stack is not empty.", post: "Returns the top item; stack unchanged.", err: "EmptyStackError when empty" },
  { op: "is_empty()", cat: "Observer", pre: "None.", post: "True when the stack has no items.", err: "—" },
  { op: "is_full()", cat: "Observer", pre: "None.", post: "True when length == capacity.", err: "—" },
];

/** Render `code` spans inside a plain sentence. */
function inline(text: string): ReactNode {
  return text.split("`").map((part, i) =>
    i % 2 === 1 ? (
      <code key={i} className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.9em] dark:bg-slate-800">
        {part}
      </code>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

export default function AdtToggle() {
  const [items, setItems] = useState<string[]>(["10", "25", "7"]);
  const [view, setView] = useState<View>("logical");
  const [input, setInput] = useState("42");
  const [log, setLog] = useState<string[]>([]);
  const [message, setMessage] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [flash, setFlash] = useState<number>(-1);

  const top = items.length - 1;
  const note = (text: string, tone: "ok" | "err" = "ok") => {
    setMessage({ tone, text });
    setLog((l) => [text, ...l].slice(0, 30));
  };

  const push = () => {
    const v = input.trim() || "?";
    if (items.length === CAP) return note(`push(${v}) → FullStackError: stack is full`, "err");
    setItems([...items, v]);
    setFlash(items.length);
    note(`push(${v}) → top = ${items.length}`);
    setInput(String(Math.floor(Math.random() * 90) + 10));
  };
  const pop = () => {
    if (!items.length) return note("pop() → EmptyStackError: stack is empty", "err");
    const v = items[top];
    setItems(items.slice(0, -1));
    setFlash(-1);
    note(`pop() → returned ${v}, top = ${top - 1}`);
  };
  const peek = () => {
    if (!items.length) return note("top() → EmptyStackError: stack is empty", "err");
    setFlash(top);
    note(`top() → ${items[top]} (stack unchanged)`);
  };
  const reset = () => {
    setItems([]);
    setFlash(-1);
    setLog([]);
    setMessage(null);
  };

  return (
    <div className="space-y-6">
      <VizFrame
        title="One ADT, two implementations"
        subtitle="The client calls the same operations. Only the implementation level changes."
        stats={
          <>
            <StatPill label="length" value={items.length} />
            <StatPill label="capacity" value={CAP} />
            <StatPill label="top" value={top} tone={items.length === CAP ? "warn" : "default"} />
          </>
        }
        controls={
          <>
            <div className="mr-2 inline-flex overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700">
              {(["logical", "implementation"] as View[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setView(v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium transition ${
                    view === v
                      ? "bg-indigo-600 text-white"
                      : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {v === "logical" ? <Layers size={15} /> : <Cpu size={15} />}
                  {v === "logical" ? "Logical (ADT)" : "Implementation"}
                </button>
              ))}
            </div>
            <VizInput value={input} onChange={setInput} onEnter={push} label="item" />
            <VizButton onClick={push} variant="primary">push</VizButton>
            <VizButton onClick={pop}>pop</VizButton>
            <VizButton onClick={peek}>top</VizButton>
            <VizButton onClick={reset} variant="ghost">make_empty</VizButton>
          </>
        }
        footer={<VizLog entries={log} />}
      >
        {view === "logical" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[14rem_1fr]">
            <div className="flex flex-col items-center">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">What the client sees</div>
              <div className="flex w-40 flex-col-reverse gap-1.5 rounded-b-xl border-x-4 border-b-4 border-slate-400 p-2 dark:border-slate-600" style={{ minHeight: `${CAP * 3.1 + 1}rem` }}>
                {items.map((v, i) => (
                  <div
                    key={`${i}-${v}`}
                    className={`relative animate-pop rounded-lg border-2 py-2 text-center font-mono text-xl font-semibold transition-all ${i === flash ? cellTone.active : cellTone.filled}`}
                  >
                    {v}
                    {i === top && (
                      <span className="absolute -right-16 top-1/2 -translate-y-1/2 text-sm font-semibold text-indigo-600 dark:text-indigo-300">← top</span>
                    )}
                  </div>
                ))}
              </div>
              <p className="mt-3 text-center text-sm text-slate-500 dark:text-slate-400">
                LIFO: last in, first out. No indices, no pointers: just behaviour.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {contracts.map((c) => (
                <div key={c.op} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                  <div className="flex items-center justify-between">
                    <code className="font-mono text-base font-semibold">{c.op}</code>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        c.cat === "Transformer"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200"
                          : "bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200"
                      }`}
                    >
                      {c.cat}
                    </span>
                  </div>
                  <dl className="mt-2 space-y-1 text-sm">
                    <div><dt className="inline font-semibold">Pre: </dt><dd className="inline text-slate-600 dark:text-slate-300">{c.pre}</dd></div>
                    <div><dt className="inline font-semibold">Post: </dt><dd className="inline text-slate-600 dark:text-slate-300">{c.post}</dd></div>
                    <div><dt className="inline font-semibold">Error: </dt><dd className="inline text-slate-600 dark:text-slate-300">{c.err}</dd></div>
                  </dl>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Array implementation */}
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <div className="mb-1 font-semibold">Implementation A: array + top index</div>
              <code className="text-xs text-slate-500">self._items = [None] * {CAP}; self._top = {top}</code>
              <div className="mt-5 flex gap-1.5">
                {Array.from({ length: CAP }, (_, i) => (
                  <div key={i} className="flex flex-col items-center">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-lg border-2 font-mono text-lg font-semibold transition-all ${
                        i > top ? cellTone.empty : i === flash ? cellTone.active : cellTone.filled
                      }`}
                    >
                      {i <= top ? items[i] : "None"}
                    </div>
                    <span className="mt-1 font-mono text-xs text-slate-500">[{i}]</span>
                    <div className="h-8">
                      {i === top && (
                        <div className="flex flex-col items-center text-indigo-600 dark:text-indigo-300">
                          <ArrowDown size={16} className="rotate-180" />
                          <span className="font-mono text-xs font-semibold">top</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {top === -1 && <p className="text-sm text-slate-500">top = -1 means the stack is empty.</p>}
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                push: <code className="font-mono">top += 1; items[top] = item</code>. Pop: <code className="font-mono">top -= 1</code>. Both are O(1).
              </p>
            </div>
            {/* Linked implementation */}
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <div className="mb-1 font-semibold">Implementation B: linked nodes</div>
              <code className="text-xs text-slate-500">self._top_ptr → NodeType(info, next)</code>
              <div className="mt-5 flex flex-wrap items-center gap-1.5">
                <span className="rounded-md bg-indigo-100 px-2 py-1 font-mono text-sm font-semibold text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">top_ptr</span>
                <ArrowRight size={18} className="text-slate-400" />
                {[...items].reverse().map((v, k) => {
                  const i = top - k;
                  return (
                    <Fragment key={`${i}-${v}`}>
                      <div className={`flex animate-pop overflow-hidden rounded-lg border-2 font-mono transition-all ${i === flash ? cellTone.active : cellTone.filled}`}>
                        <span className="px-3 py-2 text-lg font-semibold">{v}</span>
                        <span className="border-l-2 border-inherit px-2 py-2 text-xs text-slate-500">next</span>
                      </div>
                      <ArrowRight size={18} className="text-slate-400" />
                    </Fragment>
                  );
                })}
                <span className="font-mono text-sm text-slate-500">None</span>
              </div>
              <p className="mt-6 text-sm text-slate-600 dark:text-slate-300">
                push: a new node points at the old top, then <code className="font-mono">top_ptr</code> moves to it. No capacity limit except memory.
              </p>
            </div>
          </div>
        )}
        {message && (
          <VizNarration>
            <span className={message.tone === "err" ? "font-semibold text-rose-700 dark:text-rose-300" : ""}>{message.text}</span>
          </VizNarration>
        )}
      </VizFrame>

      <SnippetSwitcher />
    </div>
  );
}

function SnippetSwitcher() {
  const [setId, setSetId] = useState(snippetSets[0].id);
  const [left, setLeft] = useState<Lang>("java");
  const [right, setRight] = useState<Lang>("python");
  const current = snippetSets.find((s) => s.id === setId) ?? snippetSets[0];
  const langOptions = (Object.keys(LANG_LABEL) as Lang[]).map((l) => ({ value: l, label: LANG_LABEL[l] }));

  return (
    <VizFrame
      title="Java ↔ C++ ↔ Python, side by side"
      subtitle="The same idea in each language. Pick a topic and the two languages to compare."
      controls={
        <>
          <div className="flex flex-wrap gap-1">
            {snippetSets.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSetId(s.id)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  s.id === setId
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>
          <div className="ml-auto flex gap-2">
            <VizSelect value={left} onChange={setLeft} options={langOptions} label="left" />
            <VizSelect value={right} onChange={setRight} options={langOptions} label="right" />
          </div>
        </>
      }
      footer={<p className="text-sm"><span className="font-semibold">Takeaway: </span>{inline(current.takeaway)}</p>}
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {[left, right].map((lang, i) => (
          <div key={`${i}-${lang}`} className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
            <div
              className={`px-4 py-1.5 text-xs font-semibold uppercase tracking-wide ${
                lang === "python"
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200"
                  : lang === "java"
                    ? "bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-200"
                    : "bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200"
              }`}
            >
              {LANG_LABEL[lang]}
            </div>
            <pre className="overflow-x-auto bg-slate-50 p-4 font-mono text-sm leading-relaxed dark:bg-slate-950">
              <code>{current[lang]}</code>
            </pre>
          </div>
        ))}
      </div>
    </VizFrame>
  );
}
