// Writing pad with live metrics and advice. The highlights are drawn on a
// copy of the text behind a transparent textarea.
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Download, FileText, Trash2 } from "lucide-react";
import { analyze, applyFix, LONG_SENTENCE, splitRanges, type Flag, type FlagKind } from "../../lib/writing";
import { useStored } from "../../lib/storage";
import { twTemplates } from "../../data/tw";
import { CopyButton } from "../common/CodeBlock";
import { StatPill, VizButton } from "../ds-visualizers/VizKit";
import { plainText } from "./DocText";

export const draftKey = (id: string) => `tw-draft:${id}`;

const KINDS: Record<FlagKind, { label: string; mark: string; dot: string }> = {
  placeholder: { label: "To fill in", mark: "bg-rose-200 dark:bg-rose-800/70", dot: "bg-rose-400" },
  wordy: { label: "Wordy", mark: "bg-amber-200 dark:bg-amber-700/70", dot: "bg-amber-400" },
  informal: { label: "Informal", mark: "bg-sky-200 dark:bg-sky-800/80", dot: "bg-sky-400" },
  vague: { label: "Vague", mark: "bg-violet-200 dark:bg-violet-800/80", dot: "bg-violet-400" },
  passive: { label: "Possible passive", mark: "bg-emerald-200 dark:bg-emerald-800/80", dot: "bg-emerald-400" },
  long: { label: "Long sentence", mark: "border-b-2 border-dashed border-orange-400", dot: "bg-orange-400" },
};
// Both layers need exactly the same text box, or the highlights drift.
const LAYER = "col-start-1 row-start-1 m-0 w-full min-w-0 border-0 p-4 text-base leading-7 tracking-normal break-words whitespace-pre-wrap";

function download(name: string, text: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function Studio({ id, template, range, hint = "Write here, or load a template." }: { id: string; template?: string; range?: [number, number]; hint?: string }) {
  const [text, setText] = useStored<string>(draftKey(id), "");
  const [choice, setChoice] = useState(template ?? twTemplates[0]?.id ?? "");
  const [hidden, setHidden] = useState<FlagKind[]>([]);
  /** New text that waits for "yes", because it replaces the student's own. */
  const [pending, setPending] = useState<string | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const mirror = useRef<HTMLDivElement>(null);
  const checked = useDeferredValue(text);
  const a = useMemo(() => analyze(checked), [checked]);
  const flags = a.flags.filter((f) => !hidden.includes(f.kind));
  const longest = Math.max(0, ...a.paragraphs);
  const replace = (next: string) => (text.trim() && text !== next ? setPending(next) : setText(next));

  useEffect(() => {
    if (template) setChoice(template);
  }, [template]);

  function select(start: number, end: number) {
    area.current?.focus({ preventScroll: true });
    area.current?.setSelectionRange(start, end);
  }
  function show(f: Flag) {
    select(f.start, f.end);
    mirror.current?.querySelector(`[data-start="${f.start}"]`)?.scrollIntoView({ block: "center" });
  }
  function use(f: Flag) {
    if (text.slice(f.start, f.end) !== f.text) return; // the text changed since the last check
    const e = applyFix(text, f);
    select(e.start, e.end);
    // execCommand keeps Undo working in the textarea.
    if (!document.execCommand(e.insert ? "insertText" : "delete", false, e.insert)) setText(text.slice(0, e.start) + e.insert + text.slice(e.end));
  }

  const inRange = range && a.words >= range[0] && a.words <= range[1];
  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/60">
        <select aria-label="Template" value={choice} onChange={(e) => setChoice(e.target.value)} className="w-44 min-w-0 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950">
          {twTemplates.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <VizButton onClick={() => replace(twTemplates.find((t) => t.id === choice)!.text)} disabled={!choice}>
          <FileText size={15} /> Load template
        </VizButton>
        <span className="ml-auto flex flex-wrap items-center">
          <CopyButton text={plainText(text)} />
          <VizButton variant="ghost" title="Download as plain text" disabled={!text} onClick={() => download(`${id}.txt`, plainText(text))}>
            <Download size={14} /> .txt
          </VizButton>
          <VizButton variant="ghost" title="Download as Markdown" disabled={!text} onClick={() => download(`${id}.md`, text)}>
            <Download size={14} /> .md
          </VizButton>
          <VizButton variant="ghost" title="Delete the text" disabled={!text} onClick={() => setPending("")}>
            <Trash2 size={14} /> Clear
          </VizButton>
        </span>
      </div>
      {pending !== null && (
        <div role="alert" className="flex flex-wrap items-center gap-2 border-b border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          <span className="mr-auto">{pending ? "The template will replace your text." : "Your text will be deleted."}</span>
          <VizButton
            variant="danger"
            onClick={() => {
              setText(pending);
              setPending(null);
            }}
          >
            {pending ? "Replace my text" : "Delete my text"}
          </VizButton>
          <VizButton onClick={() => setPending(null)}>Keep it</VizButton>
        </div>
      )}
      <div className="flex flex-wrap gap-2 px-3 pt-3">
        <StatPill label={range ? `Words (${range[0]}–${range[1]})` : "Words"} value={a.words} tone={!range || !a.words ? "default" : inRange ? "good" : "warn"} />
        <StatPill label="Sentences" value={a.sentences} />
        <StatPill label="Words per sentence" value={a.average} tone={a.average > 20 ? "warn" : "default"} />
        <StatPill label="Longest paragraph" value={`${longest} words`} tone={longest > 120 ? "warn" : "default"} />
      </div>
      <div className="flex flex-wrap gap-1.5 px-3 py-3" role="group" aria-label="Highlights">
        {(Object.keys(KINDS) as FlagKind[]).map((k) => {
          const on = !hidden.includes(k);
          return (
            <button
              key={k}
              type="button"
              aria-pressed={on}
              title={on ? "Hide these highlights" : "Show these highlights"}
              onClick={() => setHidden(on ? [...hidden, k] : hidden.filter((h) => h !== k))}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${on ? "border-slate-300 dark:border-slate-600" : "border-dashed border-slate-300 text-slate-400 line-through dark:border-slate-700"}`}
            >
              <span className={`h-2.5 w-2.5 rounded-full ${KINDS[k].dot}`} />
              {KINDS[k].label} <span className="font-mono">{a.flags.filter((f) => f.kind === k).length}</span>
            </button>
          );
        })}
      </div>
      <div className="max-h-[70vh] min-h-72 overflow-y-auto border-y border-slate-200 focus-within:ring-2 focus-within:ring-indigo-400 focus-within:ring-inset dark:border-slate-800">
        <div className="grid min-h-72">
          <div ref={mirror} aria-hidden className={`${LAYER} text-transparent`}>
            {splitRanges(0, checked.length, flags).map((s) => (
              <span key={s.start} data-start={s.start} className={s.marks.map((m) => KINDS[m.kind].mark).join(" ")}>
                {checked.slice(s.start, s.end)}
              </span>
            ))}
            {"\u200b"}
          </div>
          <textarea
            ref={area}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
            aria-label="Your text"
            placeholder={hint}
            spellCheck
            lang="en"
            dir="ltr"
            className={`${LAYER} resize-none overflow-hidden bg-transparent outline-none placeholder:text-slate-400`}
          />
        </div>
      </div>
      <div className="p-3 text-sm">
        <p className="text-slate-500">
          {flags.length ? "Things to consider. These are suggestions, not errors: you decide." : a.words ? "No suggestions. Read your text aloud once before you send it." : `The pad marks wordy, informal and vague phrases, possible passives and sentences over ${LONG_SENTENCE} words.`}
        </p>
        {flags.length > 0 && (
          <ul className="mt-2 max-h-72 divide-y divide-slate-200 overflow-y-auto dark:divide-slate-800">
            {flags.map((f) => (
              <li key={`${f.kind}${f.start}`} className="flex items-start gap-2 py-1.5">
                <span title={KINDS[f.kind].label} className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${KINDS[f.kind].dot}`} />
                <button type="button" title="Show in the text" onClick={() => show(f)} className="min-w-0 flex-1 text-left break-words hover:text-indigo-700 dark:hover:text-indigo-300">
                  <b className="font-medium">{f.text.length > 60 ? `${f.text.slice(0, 57)}…` : f.text}</b>
                  {f.fix && <> → {f.fix}</>}
                  <span className="block text-slate-500">
                    {KINDS[f.kind].label}. {f.note}
                  </span>
                </button>
                {f.fix !== undefined && <VizButton onClick={() => use(f)}>{f.fix ? "Use" : "Delete"}</VizButton>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
