// A complete model document. Every part has a note about its job; notes open
// one by one, so the class can guess first, or all together.
import { useState } from "react";
import { MessageSquareText } from "lucide-react";
import type { ModelDocument } from "../../types/content";
import { useSettings } from "../../context/SettingsContext";
import { InlineMd } from "../common/Markdown";
import { CopyButton } from "../common/CodeBlock";
import { Card } from "../common/ui";
import { DocText, plainText } from "./DocText";

export function ModelDoc({ model }: { model: ModelDocument }) {
  const { answersOpen } = useSettings();
  const all = model.parts.map((_, i) => i);
  const [open, setOpen] = useState<number[]>(answersOpen ? all : []);
  const allOpen = open.length === all.length;
  return (
    <Card className="@container">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-64">
          <h3 className="text-lg font-semibold">{model.title}</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            <InlineMd text={model.intro} /> Say what each part does, then click its label to check.
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-indigo-600" checked={allOpen} onChange={() => setOpen(allOpen ? [] : all)} />
          Show all notes
        </label>
        <CopyButton text={plainText(model.parts.map((p) => p.text).join("\n\n"))} label="Copy document" />
      </div>
      <div className="divide-y divide-slate-200 rounded-xl border border-slate-300 dark:divide-slate-800 dark:border-slate-700">
        {model.parts.map((p, i) => {
          const shown = open.includes(i);
          return (
            <div key={i} className="grid grid-cols-1 gap-3 p-4 @3xl:grid-cols-[1fr_18rem] @3xl:gap-6">
              <DocText text={p.text} className="min-w-0" />
              <div className="min-w-0 text-sm">
                <button
                  type="button"
                  aria-expanded={shown}
                  onClick={() => setOpen(shown ? open.filter((x) => x !== i) : [...open, i])}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-left text-xs font-medium ${shown ? "bg-indigo-600 text-white" : "bg-indigo-100 text-indigo-800 hover:bg-indigo-200 dark:bg-indigo-900/50 dark:text-indigo-200 dark:hover:bg-indigo-900"}`}
                >
                  <MessageSquareText size={13} className="shrink-0" /> {p.label}
                </button>
                {shown && (
                  <p className="animate-fade-in mt-2 border-l-2 border-indigo-400 pl-3 text-slate-700 dark:text-slate-300">
                    <InlineMd text={p.note} />
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
