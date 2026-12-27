// Short practice: find the fault, rewrite, match, put in order.
import { useState } from "react";
import { CheckCircle2, Circle, XCircle } from "lucide-react";
import type { TwDrill } from "../../types/content";
import { countWords, hasPhrase } from "../../lib/writing";
import { isInOrder, shuffledOrder } from "../../lib/order";
import { InlineMd, Markdown } from "../common/Markdown";
import { OrderList } from "../common/OrderList";
import { Reveal } from "../common/Reveal";
import { Badge, Card } from "../common/ui";
import { VizButton } from "../ds-visualizers/VizKit";
import { DocText } from "./DocText";

type Of<K extends TwDrill["kind"]> = Extract<TwDrill, { kind: K }>;

const NAME: Record<TwDrill["kind"], string> = { spot: "Find the fault", rewrite: "Rewrite", match: "Match", order: "Put in order" };

function Verdict({ ok, children }: { ok: boolean; children: string }) {
  return (
    <p role="status" className={`flex items-center gap-1.5 text-sm font-medium ${ok ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}>
      {ok ? <CheckCircle2 size={16} className="shrink-0" /> : <XCircle size={16} className="shrink-0" />} {children}
    </p>
  );
}

function Spot({ drill: d }: { drill: Of<"spot"> }) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-500">Click the part that has the problem.</p>
      <div className="flex flex-wrap gap-1.5">
        {d.parts.map((p, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={pick === i}
            onClick={() => setPick(i)}
            className={`max-w-full rounded-lg border px-2.5 py-1.5 text-left break-words whitespace-pre-line ${
              pick !== i ? "border-slate-300 hover:border-indigo-400 dark:border-slate-700" : i === d.wrong ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40" : "border-rose-500 bg-rose-50 dark:bg-rose-950/40"
            }`}
          >
            {p}
          </button>
        ))}
      </div>
      {pick !== null && <Verdict ok={pick === d.wrong}>{pick === d.wrong ? "Yes, this part needs a fix. How would you write it?" : "This part is fine. Try another one."}</Verdict>}
      <Reveal label="Reveal the fix">
        <DocText text={d.fixed} />
        <p className="mt-2 text-sm">
          <b>{d.parts[d.wrong].trim()}</b>: <InlineMd text={d.why} />
        </p>
      </Reveal>
    </div>
  );
}

function RewriteDrill({ drill: d }: { drill: Of<"rewrite"> }) {
  const [text, setText] = useState("");
  const words = countWords(text);
  const limits: [boolean, string][] = [
    ...(d.maxWords ? [[words > 0 && words <= d.maxWords, `At most ${d.maxWords} words (now ${words})`] as [boolean, string]] : []),
    ...(d.include ?? []).map((w): [boolean, string] => [hasPhrase(text, w), `Uses “${w.trim()}”`]),
    ...(d.avoid ?? []).map((w): [boolean, string] => [words > 0 && !hasPhrase(text, w), `Avoids “${w.trim()}”`]),
  ];
  return (
    <div className="space-y-3">
      <DocText text={d.weak} className="rounded-xl border border-rose-300 px-4 py-3 dark:border-rose-900" />
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.stopPropagation()}
        rows={4}
        aria-label="Your version"
        placeholder="Write your version…"
        className="block w-full rounded-xl border border-slate-300 bg-white p-3 dark:border-slate-700 dark:bg-slate-950"
      />
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {(limits.length ? limits : [[words > 0, `${words} words`] as [boolean, string]]).map(([ok, label]) => (
          <li key={label} className="flex items-center gap-1.5">
            {ok ? <CheckCircle2 size={15} aria-label="Done" className="shrink-0 text-emerald-600" /> : <Circle size={15} aria-label="Not yet" className="shrink-0 text-slate-400" />}
            {label}
          </li>
        ))}
      </ul>
      <Reveal label="Reveal a good version">
        <DocText text={d.model} />
        <p className="mt-1 text-xs text-slate-500">{countWords(d.model)} words</p>
        <div className="mt-3 text-sm font-semibold">Check your version</div>
        <ul className="mt-1 list-disc pl-5 text-sm">
          {d.points.map((p) => (
            <li key={p}>
              <InlineMd text={p} />
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  );
}

function Match({ drill: d }: { drill: Of<"match"> }) {
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const right = d.items.filter((it, i) => picks[i] === it.answer).length;
  return (
    <div className="space-y-3">
      <ul className="space-y-2">
        {d.items.map((it, i) => (
          <li key={i} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <div className="flex items-start gap-2">
              <DocText text={it.text} className="min-w-0 flex-1" />
              {checked && (picks[i] === it.answer ? <CheckCircle2 size={18} aria-label="Right" className="mt-1 shrink-0 text-emerald-600" /> : <XCircle size={18} aria-label="Not right" className="mt-1 shrink-0 text-rose-600" />)}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={`Choices for item ${i + 1}`}>
              {d.choices.map((c, k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={picks[i] === k}
                  onClick={() => {
                    setPicks({ ...picks, [i]: k });
                    setChecked(false);
                  }}
                  className={`rounded-full border px-3 py-1 text-left text-sm ${picks[i] === k ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 hover:border-indigo-400 dark:border-slate-700"}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        <VizButton variant="primary" disabled={Object.keys(picks).length < d.items.length} onClick={() => setChecked(true)}>
          Check
        </VizButton>
        {checked && <Verdict ok={right === d.items.length}>{`${right} of ${d.items.length} right`}</Verdict>}
      </div>
      <Reveal label="Reveal answers">
        <ul className="space-y-2 text-sm">
          {d.items.map((it, i) => (
            <li key={i}>
              <InlineMd text={it.text} /> <b>→ {d.choices[it.answer]}.</b> <InlineMd text={it.why} />
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  );
}

function Order({ drill: d }: { drill: Of<"order"> }) {
  const [order, setOrder] = useState(() => shuffledOrder(d.items));
  const [checked, setChecked] = useState(false);
  return (
    <div className="space-y-3">
      <OrderList
        items={d.items}
        order={order}
        showResult={checked}
        onChange={(o) => {
          setOrder(o);
          setChecked(false);
        }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <VizButton variant="primary" onClick={() => setChecked(true)}>
          Check
        </VizButton>
        {checked && <Verdict ok={isInOrder(order)}>{isInOrder(order) ? "Right order!" : "Not yet. Move the red items."}</Verdict>}
      </div>
      <Reveal label="Reveal the order">
        <ol className="list-decimal space-y-1 pl-6">
          {d.items.map((it) => (
            <li key={it}>
              <InlineMd text={it} />
            </li>
          ))}
        </ol>
        <p className="mt-2 text-sm">
          <InlineMd text={d.why} />
        </p>
      </Reveal>
    </div>
  );
}

export function DrillCard({ drill, index }: { drill: TwDrill; index: number }) {
  return (
    <Card>
      <div className="mb-3 flex items-start gap-3">
        <span className="font-mono text-sm leading-7 text-slate-400">{index + 1}</span>
        <div className="min-w-0 flex-1 space-y-1">
          <Badge>{NAME[drill.kind]}</Badge>
          <Markdown text={drill.prompt} className="font-medium" />
        </div>
      </div>
      {drill.kind === "spot" && <Spot drill={drill} />}
      {drill.kind === "rewrite" && <RewriteDrill drill={drill} />}
      {drill.kind === "match" && <Match drill={drill} />}
      {drill.kind === "order" && <Order drill={drill} />}
    </Card>
  );
}
