// IEEE reference builder with a saved, numbered reference list.
import { useMemo } from "react";
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from "lucide-react";
import { buildReference, SOURCES, toHtml, toText, type Fields, type Piece, type SourceType } from "../../lib/ieee";
import { moveItem } from "../../lib/order";
import { useStored } from "../../lib/storage";
import { CopyButton } from "../common/CodeBlock";
import { VizButton, VizFrame, VizSelect } from "../ds-visualizers/VizKit";

const TYPES = Object.keys(SOURCES) as SourceType[];
const INPUT = "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950";
const stop = (e: React.KeyboardEvent) => e.stopPropagation();

export const Reference = ({ pieces }: { pieces: Piece[] }) => (
  <span className="break-words">
    {pieces.map((p, i) => (p.i ? <em key={i}>{p.t}</em> : <span key={i}>{p.t}</span>))}
  </span>
);

export function IeeeBuilder() {
  const [type, setType] = useStored<SourceType>("tw-ieee:type", "journal");
  const [forms, setForms] = useStored<Partial<Record<SourceType, Fields>>>("tw-ieee:forms", {});
  const [list, setList] = useStored<Piece[][]>("tw-ieee:list", []);
  const source = SOURCES[type];
  const form = forms[type] ?? {};
  const setForm = (f: Fields) => setForms((all) => ({ ...all, [type]: f }));
  const set = (id: string, v: string) => setForm({ ...form, [id]: v });
  const pieces = useMemo(() => buildReference(type, form), [type, form]);
  const missing = [...(form.authors?.trim() ? [] : ["Author"]), ...source.fields.filter((f) => f.required && !f.options && !form[f.id]?.trim()).map((f) => f.label)];

  return (
    <VizFrame
      title="IEEE reference builder"
      subtitle="Fill in the form. The reference is built while you type."
      controls={
        <>
          <VizSelect label="Source" value={type} onChange={setType} options={TYPES.map((t) => ({ value: t, label: SOURCES[t].name }))} />
          <VizButton onClick={() => setForm(source.example)}>Show an example</VizButton>
          <VizButton variant="ghost" onClick={() => setForm({})}>
            <RotateCcw size={14} /> Empty the form
          </VizButton>
        </>
      }
    >
      <div className="@container">
        <div className="grid grid-cols-1 items-start gap-6 @3xl:grid-cols-2">
          <div className="grid min-w-0 grid-cols-1 gap-3 @md:grid-cols-2">
            <label className="text-sm font-medium @md:col-span-2">
              {form.org ? "Organization" : "Authors, one per line"}
              <textarea rows={form.org ? 1 : 3} value={form.authors ?? ""} onChange={(e) => set("authors", e.target.value)} onKeyDown={stop} placeholder={form.org ? "World Health Organization" : "Full names, in the order of the source"} className={INPUT} />
            </label>
            <label className="flex items-center gap-2 text-sm @md:col-span-2">
              <input type="checkbox" className="h-4 w-4 accent-indigo-600" checked={!!form.org} onChange={(e) => set("org", e.target.checked ? "1" : "")} />
              The author is an organization
            </label>
            {source.fields.map((f) => (
              <label key={f.id} className={`text-sm font-medium ${["title", "container", "url"].includes(f.id) ? "@md:col-span-2" : ""}`}>
                {f.label}
                {!f.required && <span className="font-normal text-slate-500"> (optional)</span>}
                {f.options ? (
                  <select value={form[f.id] ?? f.options[0]} onChange={(e) => set(f.id, e.target.value)} className={INPUT}>
                    {f.options.map((o) => (
                      <option key={o} value={o}>
                        {o || "Not given"}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input type={f.type ?? "text"} value={form[f.id] ?? ""} onChange={(e) => set(f.id, e.target.value)} onKeyDown={stop} placeholder={f.hint} className={INPUT} />
                )}
              </label>
            ))}
          </div>
          <div className="min-w-0 space-y-4">
            <div className="rounded-xl border border-indigo-300 bg-indigo-50 p-4 dark:border-indigo-800 dark:bg-indigo-950/40">
              <div aria-live="polite">
                [{list.length + 1}] <Reference pieces={pieces} />
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{missing.length ? `Still missing: ${missing.join(", ")}.` : `Complete. In your text, write [${list.length + 1}] before the full stop.`}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <VizButton variant="primary" disabled={missing.length > 0} onClick={() => setList((l) => [...l, pieces])}>
                  <Plus size={15} /> Add to my list
                </VizButton>
                <CopyButton text={toText(pieces)} html={toHtml(pieces)} label="Copy with italics" />
              </div>
            </div>
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-semibold">My reference list</h4>
                {list.length > 0 && <CopyButton label="Copy list" text={list.map((p, i) => `[${i + 1}] ${toText(p)}`).join("\n")} html={list.map((p, i) => `<p>[${i + 1}] ${toHtml(p)}</p>`).join("")} />}
              </div>
              {list.length === 0 && <p className="text-sm text-slate-500">Empty. Number the sources in the order you cite them.</p>}
              <ol className="space-y-2">
                {list.map((p, i) => (
                  <li key={i} className="flex items-start gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700">
                    <span className="min-w-0 flex-1">
                      [{i + 1}] <Reference pieces={p} />
                    </span>
                    <span className="flex shrink-0">
                      {([-1, 1] as const).map((step) => (
                        <button
                          key={step}
                          type="button"
                          aria-label={`Move reference ${i + 1} ${step < 0 ? "up" : "down"}`}
                          disabled={!list[i + step]}
                          onClick={() => setList((l) => moveItem(l, i, step))}
                          className="rounded p-1.5 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                        >
                          {step < 0 ? <ArrowUp size={15} /> : <ArrowDown size={15} />}
                        </button>
                      ))}
                      <button type="button" aria-label={`Remove reference ${i + 1}`} onClick={() => setList((l) => l.filter((_, k) => k !== i))} className="rounded p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40">
                        <Trash2 size={15} />
                      </button>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </VizFrame>
  );
}
