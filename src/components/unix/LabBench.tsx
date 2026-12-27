// One UNIX lab: tasks on the left, terminal (and script editor) on the right.
import { useMemo, useState } from "react";
import { CheckCircle2, Circle, ClipboardCheck, Play, RotateCcw, Target } from "lucide-react";
import type { UnixLab } from "../../types/content";
import { manualPage } from "../../data/unix/manual";
import { runChecks, saveFile } from "../../lib/shell/grade";
import { useProgress } from "../../lib/progress";
import { readStore, removeStore, writeStore } from "../../lib/storage";
import { CodeBlock } from "../common/CodeBlock";
import { InlineMd, Markdown } from "../common/Markdown";
import { Reveal } from "../common/Reveal";
import { Card } from "../common/ui";
import { BashEditor } from "./BashEditor";
import { StartFiles } from "./CommandDrill";
import { Terminal, useSession } from "./Terminal";

export function LabBench({ lab, index }: { lab: UnixLab; index: number }) {
  const { state, setLabPassed } = useProgress();
  const key = `code:${lab.id}`;
  const { script } = lab;
  const [round, setRound] = useState(0);
  const [code, setCode] = useState(() => readStore<string | null>(key, null) ?? script?.starter ?? "");
  const [done, setDone] = useState<boolean[] | null>(null);
  const [note, setNote] = useState("");
  const options = useMemo(() => ({ setup: lab.setup, manual: manualPage }), [lab]);
  const s = useSession(options, lab.id);

  const check = (text = code) => {
    if (script) {
      const err = saveFile(s.m, script.file, text);
      if (err) setNote(err);
    }
    const r = runChecks(s.m, lab.tasks);
    setDone(r);
    if (r.every(Boolean)) setLabPassed(lab.id);
    return r;
  };
  s.onDone = () => done && setDone(runChecks(s.m, lab.tasks)); // live after the first check
  const save = (): boolean => {
    if (!script) return true;
    const err = saveFile(s.m, script.file, code);
    setNote(err ? `${err} Create it in the terminal first.` : `Saved as ~/${script.file}`);
    return !err;
  };
  const passed = done?.filter(Boolean).length ?? 0;
  const btn = "inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800";
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-lg bg-emerald-700 px-2 py-0.5 text-sm font-bold text-white">Lab task {index + 1}</span>
        <h3 className="text-xl font-semibold">{lab.title}</h3>
        {state.labsPassed[lab.id] && (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 size={16} /> All checks passed
          </span>
        )}
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="min-w-0 space-y-4">
          <Card>
            <Markdown text={lab.scenario} />
          </Card>
          <Card>
            <h4 className="mb-2 flex items-center gap-2 font-semibold">
              <Target size={16} /> Tasks
            </h4>
            <ol className="space-y-2">
              {lab.tasks.map((t, i) => (
                <li key={i} className="flex gap-2">
                  {done?.[i] ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-500" aria-label="Done" /> : <Circle size={18} className={`mt-0.5 shrink-0 ${done ? "text-rose-400" : "text-slate-400"}`} aria-label="Not done yet" />}
                  <span className="min-w-0">
                    <InlineMd text={t.text} />
                  </span>
                </li>
              ))}
            </ol>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => check()} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500">
                <ClipboardCheck size={15} /> Check my work
              </button>
              {done && (
                <span role="status" className={`text-sm font-medium ${passed === done.length ? "text-emerald-700 dark:text-emerald-400" : ""}`}>
                  {passed === done.length ? "All tasks are done." : `${passed} of ${done.length} tasks done`}
                </span>
              )}
            </div>
          </Card>
          <StartFiles key={round} setup={lab.setup} />
          <div className="flex flex-wrap gap-2">
            {lab.hints.map((h, i) => (
              <Reveal key={i} label={`Reveal hint ${i + 1}`} tone="hint">
                <InlineMd text={h} />
              </Reveal>
            ))}
          </div>
          <Reveal label="Reveal one solution">
            <div className="space-y-2">
              {script && <CodeBlock code={script.solution} lang="bash" title={script.file} />}
              <CodeBlock code={lab.solution} lang="bash" title="commands" lineNumbers={false} />
            </div>
          </Reveal>
        </div>
        <div className="min-w-0 space-y-4">
          {script && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-3 py-2 dark:border-slate-800">
                <span className="font-mono text-sm font-medium break-all">~/{script.file}</span>
                <span className="ml-auto flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={btn}
                    onClick={() => {
                      if (!window.confirm("Replace your script with the starter text?")) return;
                      removeStore(key);
                      setCode(script.starter);
                      setRound(round + 1);
                    }}
                  >
                    <RotateCcw size={14} /> Starter
                  </button>
                  <button type="button" className={btn} onClick={save}>
                    Save
                  </button>
                  <button
                    type="button"
                    title="Ctrl/⌘ + Enter"
                    onClick={() => save() && s.mode === "prompt" && s.type(`bash ${script.file.includes(" ") ? `'${script.file}'` : `~/${script.file}`}`)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700 dark:bg-slate-200 dark:text-slate-900"
                  >
                    <Play size={14} /> Save &amp; run
                  </button>
                </span>
              </div>
              <BashEditor
                id={`${lab.id}${round}`}
                label={`Script ${script.file}`}
                value={code}
                onChange={(v) => {
                  setCode(v);
                  setNote("");
                  if (v === script.starter) removeStore(key);
                  else writeStore(key, v);
                }}
                onRun={() => save() && s.mode === "prompt" && s.type(`bash ~/${script.file}`)}
              />
              <p role="status" className="min-h-7 border-t border-slate-200 px-3 py-1 text-sm text-slate-500 dark:border-slate-800">
                {note || "The script is written to the practice machine when you save, run or check."}
              </p>
            </div>
          )}
          <Terminal
            session={s}
            height={script ? "20rem" : "30rem"}
            title={`${lab.title}: practice machine`}
            onReset={() => {
              s.reset();
              setDone(null);
              setNote("");
            }}
          />
        </div>
      </div>
    </section>
  );
}
