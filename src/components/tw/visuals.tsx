// Interactive visuals for the Technical Writing modules, one per TwVisual kind.
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ImageIcon, Pause, Play, RotateCcw, Undo2 } from "lucide-react";
import type { TwVisual } from "../../types/content";
import { countWords, splitRanges } from "../../lib/writing";
import { InlineMd } from "../common/Markdown";
import { Reveal } from "../common/Reveal";
import { StatPill, VizButton, VizFrame, VizNarration, VizSelect } from "../ds-visualizers/VizKit";
import { DocText } from "./DocText";
import { IeeeBuilder } from "./IeeeBuilder";

type Of<K extends TwVisual["kind"]> = Extract<TwVisual, { kind: K }>;

/* ---------------- Sentence surgery ---------------- */

function Trim({ samples }: Of<"trim">) {
  const [n, setN] = useState(0);
  const [gone, setGone] = useState<number[]>([]);
  const [message, setMessage] = useState("Click the words that add nothing.");
  const s = samples[n];
  // Words and spaces, each with the number of the cut it belongs to (-1 = needed).
  const words = useMemo(() => {
    const cuts = s.cut.map((c, id) => ({ id, start: s.text.indexOf(c), end: s.text.indexOf(c) + c.length }));
    return splitRanges(0, s.text.length, cuts).flatMap((r) => s.text.slice(r.start, r.end).match(/\S+|\s+/g)!.map((text) => ({ text, cut: r.marks[0]?.id ?? -1 })));
  }, [s]);
  const start = (i: number) => {
    setN(i);
    setGone([]);
    setMessage("Click the words that add nothing.");
  };
  const done = gone.length === s.cut.length;
  const left = countWords(words.filter((w) => !gone.includes(w.cut)).map((w) => w.text).join(""));
  function click(cut: number, word: string) {
    if (cut < 0) return setMessage(`Keep “${word}”. The sentence needs it.`);
    setGone([...gone, cut]);
    setMessage(gone.length + 1 === s.cut.length ? "All extra words are out." : `Good cut. ${s.cut.length - gone.length - 1} more to find.`);
  }
  return (
    <VizFrame
      title="Sentence surgery"
      subtitle="Cut the words that carry no information. The meaning must stay the same."
      controls={
        <>
          <VizSelect label="Sentence" value={String(n)} onChange={(v) => start(Number(v))} options={samples.map((_, i) => ({ value: String(i), label: String(i + 1) }))} />
          <VizButton variant="ghost" onClick={() => start(n)}>
            <Undo2 size={15} /> Start again
          </VizButton>
          <VizButton onClick={() => { setGone(s.cut.map((_, i) => i)); setMessage("All extra words are out."); }}>Show the cuts</VizButton>
        </>
      }
      stats={
        <>
          <StatPill label="Before" value={countWords(s.text)} />
          <StatPill label="Now" value={left} tone={done ? "good" : "warn"} />
        </>
      }
    >
      <p className="text-xl leading-loose">
        {words.map((w, i) => {
          const cut = gone.includes(w.cut);
          if (!w.text.trim()) return " ";
          return (
            <button
              key={i}
              type="button"
              disabled={cut}
              onClick={() => click(w.cut, w.text.replace(/[.,;:]$/, ""))}
              className={`rounded text-left transition ${cut ? "bg-rose-100 text-rose-500 line-through dark:bg-rose-950/60 dark:text-rose-400" : "hover:bg-indigo-100 dark:hover:bg-indigo-900/60"}`}
            >
              {w.text}
            </button>
          );
        })}
      </p>
      <VizNarration>
        <span role="status">{message}</span>
      </VizNarration>
      {done && (
        <div className="animate-fade-in mt-4 rounded-xl border border-emerald-400 bg-emerald-50 px-4 py-3 dark:border-emerald-800 dark:bg-emerald-950/30">
          <p className="text-xl">{s.result}</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {countWords(s.result)} words instead of {countWords(s.text)}.
          </p>
        </div>
      )}
    </VizFrame>
  );
}

/* ---------------- Document map ---------------- */

function Anatomy({ document, parts }: Of<"anatomy">) {
  const [n, setN] = useState(0);
  const p = parts[n];
  return (
    <VizFrame title={`Document map: ${document}`} subtitle="Click a part to see its job.">
      <div className="@container">
        <div className="grid grid-cols-1 items-start gap-5 @2xl:grid-cols-[2fr_3fr]">
          <ol className="space-y-1.5 rounded-xl border border-slate-300 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
            {parts.map((x, i) => (
              <li key={i}>
                <button
                  type="button"
                  aria-pressed={i === n}
                  onClick={() => setN(i)}
                  className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm font-medium ${i === n ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 bg-white hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900"}`}
                >
                  <span className="font-mono text-xs opacity-70">{i + 1}</span> <InlineMd text={x.name} />
                </button>
              </li>
            ))}
          </ol>
          <div className="min-w-0 space-y-4" aria-live="polite">
            <div>
              <h4 className="text-lg font-semibold">
                <InlineMd text={p.name} />
              </h4>
              <p>
                <InlineMd text={p.job} />
              </p>
            </div>
            <div>
              <div className="mb-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">Example</div>
              <DocText text={p.example} className="rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-700" />
            </div>
            <div className="flex gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
              <AlertTriangle size={17} className="mt-0.5 shrink-0" />
              <span className="min-w-0">
                <b>Common mistake:</b> <InlineMd text={p.mistake} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </VizFrame>
  );
}

/* ---------------- One message, several readers ---------------- */

function Audience({ fact, versions }: Of<"audience">) {
  return (
    <VizFrame title="One fact, different readers" subtitle="What does each reader need? Say your version first, then reveal ours.">
      <div className="rounded-xl border-l-4 border-indigo-500 bg-indigo-50 px-4 py-3 text-lg dark:bg-indigo-950/40">
        <b>The fact:</b> <InlineMd text={fact} />
      </div>
      <div className="@container mt-4">
        <div className="grid grid-cols-1 items-start gap-4 @2xl:grid-cols-2">
          {versions.map((v, i) => (
            <div key={i} className="min-w-0 space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <h4 className="font-semibold">{v.reader}</h4>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                <b>Needs:</b> <InlineMd text={v.needs} />
              </p>
              <Reveal label="Reveal message">
                <DocText text={v.text} />
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </VizFrame>
  );
}

/* ---------------- Slides before and after ---------------- */
// The first line of `weak` and `strong` is the title of the slide.

const SLIDE = "@container flex aspect-video w-full min-w-0 flex-col rounded-lg border bg-white p-[4%] text-slate-900 shadow-md";

function Slides({ pairs }: Of<"slides">) {
  const [n, setN] = useState(0);
  const p = pairs[n];
  return (
    <VizFrame
      title="Slide makeover"
      subtitle="What makes the first slide hard to follow?"
      controls={pairs.map((x, i) => (
        <VizButton key={i} variant={i === n ? "primary" : "secondary"} onClick={() => setN(i)}>
          {x.title}
        </VizButton>
      ))}
    >
      <div className="@container">
        <div className="grid grid-cols-1 items-start gap-5 @3xl:grid-cols-2">
          <div className="min-w-0">
            <div className="mb-2 text-sm font-semibold">Before</div>
            <div className={`${SLIDE} border-rose-300`}>
              <div className="text-[clamp(0.9rem,4.5cqw,1.6rem)] font-bold">
                <InlineMd text={p.weak[0]} />
              </div>
              <ul className="mt-[2%] list-disc space-y-[1%] pl-[5%] text-[clamp(0.72rem,2.7cqw,1rem)] leading-snug">
                {p.weak.slice(1).map((l, i) => (
                  <li key={i}>
                    <InlineMd text={l} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div key={n} className="min-w-0">
            <div className="mb-2 text-sm font-semibold">After</div>
            <Reveal label="Reveal better slide">
              <div className={`${SLIDE} border-emerald-400`}>
                <div className="text-[clamp(1rem,5.4cqw,1.9rem)] leading-tight font-bold">
                  <InlineMd text={p.strong[0]} />
                </div>
                <div className="mt-[3%] grid flex-1 grid-cols-2 items-center gap-[4%]">
                  <ul className="space-y-[6%] text-[clamp(0.85rem,3.9cqw,1.35rem)] leading-snug">
                    {p.strong.slice(1).map((l, i) => (
                      <li key={i}>
                        <InlineMd text={l} />
                      </li>
                    ))}
                  </ul>
                  <div className="flex h-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-emerald-400 bg-emerald-50 p-2 text-center text-[clamp(0.7rem,2.6cqw,0.95rem)] text-emerald-950">
                    <ImageIcon size={22} className="shrink-0" />
                    <InlineMd text={p.visual} />
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm">
                <b>Why it works:</b> <InlineMd text={p.why} />
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </VizFrame>
  );
}

/* ---------------- Speaking time ---------------- */

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function Timer({ minutes, parts }: Of<"timer">) {
  const [total, setTotal] = useState(minutes);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const seconds = total * 60;
  const shares = parts.reduce((n, p) => n + p.share, 0);
  let end = 0;
  const plan = parts.map((p) => {
    const start = end;
    end += (p.share / shares) * seconds;
    return { ...p, start, end };
  });
  const over = elapsed >= seconds;
  const current = over ? -1 : plan.findIndex((p) => elapsed < p.end);

  useEffect(() => {
    if (!running) return;
    const from = Date.now() - elapsed * 1000;
    const t = window.setInterval(() => setElapsed((Date.now() - from) / 1000), 250);
    return () => window.clearInterval(t);
    // The start time is fixed when the clock starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  return (
    <VizFrame
      title="Talk timer"
      subtitle="Plan the time for every part, then rehearse with the clock."
      controls={
        <>
          <VizButton variant="primary" onClick={() => setRunning(!running)}>
            {running ? <Pause size={15} /> : <Play size={15} />} {running ? "Pause" : elapsed ? "Continue" : "Start"}
          </VizButton>
          <VizButton
            onClick={() => {
              setRunning(false);
              setElapsed(0);
            }}
          >
            <RotateCcw size={15} /> Reset
          </VizButton>
          <label className="inline-flex items-center gap-2 text-sm">
            <span className="text-slate-500 dark:text-slate-400">Length: {total} min</span>
            <input type="range" min={3} max={30} value={total} disabled={running} onChange={(e) => setTotal(Number(e.target.value))} onKeyDown={(e) => e.stopPropagation()} className="w-36 accent-indigo-600" />
          </label>
        </>
      }
    >
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className={`font-mono text-5xl font-bold ${over ? "text-rose-600 dark:text-rose-400" : ""}`}>{clock(elapsed)}</span>
        <span className="text-slate-500">of {clock(seconds)}</span>
        <span role="status" className="font-semibold">
          {over ? "Time is up. Finish your sentence and stop." : elapsed > 0 ? `Now: ${plan[current].name}` : ""}
        </span>
      </div>
      <div className="mt-4 flex h-4 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" aria-hidden>
        {plan.map((p, i) => (
          <div key={i} style={{ width: `${(p.share / shares) * 100}%` }} className="border-r-2 border-white last:border-0 dark:border-slate-900">
            <div className="h-full bg-indigo-500" style={{ width: `${Math.min(100, Math.max(0, ((elapsed - p.start) / (p.end - p.start)) * 100))}%` }} />
          </div>
        ))}
      </div>
      <ol className="mt-4 space-y-2">
        {plan.map((p, i) => (
          <li key={i} className={`flex flex-wrap items-baseline gap-x-3 rounded-xl border px-4 py-2 ${i === current && elapsed > 0 ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40" : "border-slate-200 dark:border-slate-700"}`}>
            <b>{p.name}</b>
            <span className="font-mono text-sm text-slate-500">
              {clock(p.end - p.start)} (until {clock(p.end)})
            </span>
            <span className="w-full text-sm text-slate-600 dark:text-slate-400">
              <InlineMd text={p.tip} />
            </span>
          </li>
        ))}
      </ol>
    </VizFrame>
  );
}

export function TwVisualView({ visual: v }: { visual: TwVisual }) {
  switch (v.kind) {
    case "trim":
      return <Trim {...v} />;
    case "anatomy":
      return <Anatomy {...v} />;
    case "audience":
      return <Audience {...v} />;
    case "ieee":
      return <IeeeBuilder />;
    case "slides":
      return <Slides {...v} />;
    case "timer":
      return <Timer {...v} />;
  }
}
