// Writing assignment: the task on the left; the studio, self-check and sample on the right.
import { useEffect } from "react";
import { CheckCircle2, Circle, ClipboardCheck, Target } from "lucide-react";
import type { TwTask } from "../../types/content";
import { countWords, placeholders } from "../../lib/writing";
import { useProgress } from "../../lib/progress";
import { useStored } from "../../lib/storage";
import { InlineMd, Markdown } from "../common/Markdown";
import { CopyButton } from "../common/CodeBlock";
import { Reveal } from "../common/Reveal";
import { Card } from "../common/ui";
import { DocText, plainText } from "./DocText";
import { draftKey, Studio } from "./Studio";

const READY = 16;

/** Checklist worth 20 points, saved under `id`. */
export function Rubric({ id, items }: { id: string; items: TwTask["rubric"] }) {
  const { checked, score, toggle } = useRubric(id, items);
  return (
    <div>
      <ul className="space-y-1">
        {items.map((r, i) => (
          <li key={i}>
            <label className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-600" checked={!!checked[i]} onChange={() => toggle(i)} />
              <span className="min-w-0 flex-1">
                <InlineMd text={r.text} />
              </span>
              <span className="shrink-0 text-xs text-slate-500">
                {r.clo} · <b className="font-mono">{r.points}</b>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <p className="mt-2 border-t border-slate-200 px-2 pt-2 text-sm font-semibold dark:border-slate-800">
        Readiness: <span className={score >= READY ? "text-emerald-700 dark:text-emerald-400" : ""}>{score}/20</span>
      </p>
    </div>
  );
}

function useRubric(id: string, items: TwTask["rubric"]) {
  const [checked, setChecked] = useStored<Record<number, boolean>>(`tw-rubric:${id}`, {});
  return {
    checked,
    score: items.reduce((s, r, i) => s + (checked[i] ? r.points : 0), 0),
    toggle: (i: number) => setChecked((c) => ({ ...c, [i]: !c[i] })),
  };
}

export function TaskBench({ task, index }: { task: TwTask; index: number }) {
  const [text] = useStored<string>(draftKey(task.id), "");
  const { score } = useRubric(task.id, task.rubric);
  const { state, setLabPassed } = useProgress();
  const words = countWords(text);
  const left = placeholders(text).length;
  const goals: [boolean, string][] = [
    [words >= task.minWords && words <= task.maxWords, `${task.minWords} to ${task.maxWords} words (now ${words})`],
    [words > 0 && left === 0, left ? `Fill in the [placeholders] (${left} left)` : "No [placeholders] left"],
    [score >= READY, `Self-check of ${READY}/20 or more (now ${score})`],
  ];
  const done = goals.every(([ok]) => ok);
  const passed = !!state.labsPassed[task.id];
  useEffect(() => {
    if (done && !passed) setLabPassed(task.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, passed, task.id]);

  return (
    <section className="@container space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-lg bg-emerald-700 px-2 py-0.5 text-sm font-bold text-white">Task {index + 1}</span>
        <h3 className="text-xl font-semibold">{task.title}</h3>
        {passed && (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 size={16} /> Completed
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 items-start gap-4 @4xl:grid-cols-[2fr_3fr]">
        <div className="min-w-0 space-y-4">
          <Card>
            <Markdown text={task.scenario} />
            <h4 className="mt-4 mb-2 flex items-center gap-2 font-semibold">
              <Target size={16} /> Requirements
            </h4>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm">
              {task.requirements.map((r, i) => (
                <li key={i}>
                  <InlineMd text={r} />
                </li>
              ))}
            </ol>
          </Card>
          <Card>
            <h4 className="mb-2 font-semibold">To complete the task</h4>
            <ul className="space-y-1.5 text-sm">
              {goals.map(([ok, label]) => (
                <li key={label} className="flex items-start gap-2">
                  {ok ? <CheckCircle2 size={16} aria-label="Done" className="mt-0.5 shrink-0 text-emerald-600" /> : <Circle size={16} aria-label="Not yet" className="mt-0.5 shrink-0 text-slate-400" />}
                  {label}
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <div className="min-w-0 space-y-4">
          <Studio id={task.id} template={task.template} range={[task.minWords, task.maxWords]} hint="Write your text here, or load the template and fill it in." />
          <Card>
            <h4 className="mb-1 flex items-center gap-2 font-semibold">
              <ClipboardCheck size={16} /> Self-check
            </h4>
            <p className="mb-2 text-sm text-slate-500">Tick only what is true in your text. A classmate can check it for you.</p>
            <Rubric id={task.id} items={task.rubric} />
          </Card>
          <Reveal label="Reveal sample answer">
            <DocText text={task.model} />
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
              {countWords(task.model)} words. One good answer, not the only one.
              <CopyButton text={plainText(task.model)} />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
