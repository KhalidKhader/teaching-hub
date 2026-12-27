// Guided terminal session: the class predicts, then runs one command after the other.
import { useMemo, useState } from "react";
import { Check, Play, SkipForward, Users } from "lucide-react";
import type { UnixSession } from "../../types/content";
import { manualPage } from "../../data/unix/manual";
import { InlineMd, Markdown } from "../common/Markdown";
import { Card } from "../common/ui";
import { VizButton } from "../ds-visualizers/VizKit";
import { Terminal, useSession } from "./Terminal";

export function SessionPlayer({ session: x, id }: { session: UnixSession; id: string }) {
  const options = useMemo(() => ({ setup: x.setup, manual: manualPage }), [x]);
  const s = useSession(options, id);
  const [done, setDone] = useState(0);
  const step = x.steps[done];
  const run = (n: number) => {
    let k = done;
    if (s.screen) s.close(); // the step after an editor or pager
    for (; k < n; k++) {
      if (s.mode !== "prompt") break;
      const c = x.steps[k];
      s.type(c.cmd + (c.input !== undefined ? `\n${c.input.replace(/\n$/, "")}` : ""));
      if (s.screen) {
        k++;
        break;
      }
    }
    setDone(k);
  };
  return (
    <div className="space-y-5">
      <Card>
        <h3 className="mb-1 text-lg font-semibold">{x.title}</h3>
        <Markdown text={x.intro} />
      </Card>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            <VizButton variant="primary" onClick={() => run(done + 1)} disabled={!step}>
              <Play size={15} /> {step ? `Run step ${done + 1}` : "All steps are done"}
            </VizButton>
            <VizButton variant="ghost" onClick={() => run(x.steps.length)} disabled={!step}>
              <SkipForward size={15} /> Run the rest
            </VizButton>
          </div>
          <ol className="max-h-[34rem] space-y-1.5 overflow-y-auto pr-1">
            {x.steps.map((c, i) => (
              <li key={i} className={`rounded-xl border px-3 py-2 ${i === done ? "border-indigo-400 bg-indigo-50 dark:border-indigo-700 dark:bg-indigo-950/40" : "border-slate-200 dark:border-slate-800"} ${i > done ? "opacity-60" : ""}`}>
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 w-5 shrink-0 text-right font-mono text-xs text-slate-400">{i < done ? <Check size={14} className="ml-auto text-emerald-500" aria-label="Done" /> : i + 1}</span>
                  <code className="min-w-0 font-mono text-sm break-words whitespace-pre-wrap">{c.cmd}</code>
                </div>
                {c.input !== undefined && i <= done && <div className="ml-7 text-xs text-slate-500">then type: {c.input.replace(/\n$/, "").split("\n").join(", ")}</div>}
                {i < done && (
                  <p className="mt-1 ml-7 text-sm text-slate-600 dark:text-slate-300">
                    <InlineMd text={c.note} />
                  </p>
                )}
              </li>
            ))}
          </ol>
        </div>
        <div className="min-w-0">
          <Terminal
            session={s}
            height="34rem"
            title="practice terminal: you can also type your own commands"
            onReset={() => {
              s.reset();
              setDone(0);
            }}
          />
        </div>
      </div>
      <Card>
        <h3 className="mb-2 flex items-center gap-2 font-semibold">
          <Users size={17} /> In-class activity
        </h3>
        <ol className="list-decimal space-y-1.5 pl-5">
          {x.activity.map((a, i) => (
            <li key={i}>
              <InlineMd text={a} />
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
