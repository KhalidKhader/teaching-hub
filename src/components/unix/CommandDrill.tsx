// "Write one command": the answer is run on a small machine and compared with
// the result of the model answer. Used by the drills and by the exams.
import { useState } from "react";
import { CheckCircle2, FolderOpen, Play, XCircle } from "lucide-react";
import type { UnixDrill } from "../../types/content";
import { gradeCommand, type Verdict } from "../../lib/shell/grade";
import { createMachine, flatten } from "../../lib/shell";
import { useStored } from "../../lib/storage";
import { CodeBlock } from "../common/CodeBlock";
import { InlineMd, Markdown } from "../common/Markdown";
import { Reveal } from "../common/Reveal";
import { Badge, Card } from "../common/ui";
import { Output } from "./Ansi";

type Command = Omit<UnixDrill, "task">;

export function safeGrade(d: Command, cmd: string): Verdict {
  try {
    return gradeCommand(d, cmd);
  } catch (e) {
    return { ok: false, message: `The practice terminal could not run this command (${(e as Error).message}).`, got: { out: "", err: "", all: "", status: 1 } };
  }
}

/** Files that the setup made, so that students can see what they work with. */
export function StartFiles({ setup }: { setup?: string }) {
  const [list, setList] = useState<{ path: string; type: string; mode: string; text: string }[] | null>(null);
  if (!setup) return null;
  const load = () => {
    if (list) return;
    const [a, b] = [flatten(createMachine()), flatten(createMachine({ setup }))];
    setList([...b].filter(([p, x]) => a.get(p)?.text !== x.text || a.get(p)?.mode !== x.mode || !a.has(p)).map(([p, x]) => ({ path: p.replace("/home/student", "~"), type: x.type, mode: x.mode.toString(8), text: x.text })));
  };
  return (
    <details onToggle={(e) => e.currentTarget.open && load()} className="rounded-xl border border-slate-200 text-sm dark:border-slate-700">
      <summary className="cursor-pointer px-3 py-1.5 font-medium">
        <FolderOpen size={15} className="mr-1 inline" /> Files for this task
      </summary>
      <div className="space-y-2 border-t border-slate-200 p-3 dark:border-slate-700">
        {list?.map((f) => (
          <div key={f.path}>
            <div className="font-mono text-xs break-all">
              <b>{f.path}</b>
              {f.type === "dir" ? "/" : f.type === "link" ? ` -> ${f.text}` : ""} <span className="text-slate-500">mode {f.mode}</span>
            </div>
            {f.type === "file" && f.text && (
              <div className="mt-1 max-h-48 overflow-auto rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-950">
                <Output text={f.text.split("\n").slice(0, 60).join("\n")} />
              </div>
            )}
          </div>
        ))}
      </div>
    </details>
  );
}

export function CommandInput({ value, onChange, onRun, label, disabled }: { value: string; onChange: (v: string) => void; onRun?: () => void; label: string; disabled?: boolean }) {
  return (
    <div className="flex items-start gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-400/40">
      <span className="py-0.5 text-emerald-400 select-none">$</span>
      <textarea
        value={value}
        disabled={disabled}
        aria-label={label}
        rows={Math.max(1, value.split("\n").length)}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        placeholder="type your command"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Enter" && !e.shiftKey && onRun) {
            e.preventDefault();
            onRun();
          }
        }}
        className="min-w-0 flex-1 resize-none bg-transparent py-0.5 break-all outline-none placeholder:text-slate-600 disabled:opacity-80 [field-sizing:content] max-sm:text-base"
      />
    </div>
  );
}

export function VerdictView({ verdict: v, hideWant }: { verdict: Verdict; hideWant?: boolean }) {
  return (
    <div className="space-y-2">
      <p role="status" className={`flex items-start gap-1.5 font-medium ${v.ok ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}>
        {v.ok ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> : <XCircle size={18} className="mt-0.5 shrink-0" />} {v.message}
      </p>
      <div className={`grid gap-2 ${!v.ok && v.want && !hideWant ? "md:grid-cols-2" : ""}`}>
        <div className="min-w-0 rounded-xl bg-slate-950 px-3 py-2 text-slate-100">
          <div className="mb-1 text-xs text-slate-500">your command prints</div>
          {v.got.all ? <Output text={v.got.all} /> : <span className="text-sm text-slate-500">nothing</span>}
        </div>
        {!v.ok && v.want && !hideWant && (
          <div className="min-w-0 rounded-xl bg-slate-950 px-3 py-2 text-slate-100">
            <div className="mb-1 text-xs text-slate-500">expected on the screen</div>
            {v.want.all ? <Output text={v.want.all} /> : <span className="text-sm text-slate-500">nothing</span>}
          </div>
        )}
      </div>
    </div>
  );
}

export function CommandAnswer({ drill: d }: { drill: Command }) {
  return (
    <>
      <CodeBlock code={d.answer} lang="bash" title="model answer" lineNumbers={false} />
      {!!d.also?.length && (
        <div className="mt-2">
          <div className="mb-1 text-sm font-medium">Also correct</div>
          <CodeBlock code={d.also.join("\n")} lang="bash" title="other ways" lineNumbers={false} />
        </div>
      )}
      <Markdown text={d.why} className="mt-2 text-sm" />
    </>
  );
}

export function DrillCard({ drill: d, id, index }: { drill: UnixDrill; id: string; index: number }) {
  const [cmd, setCmd] = useState("");
  const [v, setV] = useState<Verdict | null>(null);
  const [solved, setSolved] = useStored<Record<string, boolean>>("unixDrills", {});
  const run = () => {
    const r = safeGrade(d, cmd);
    setV(r);
    if (r.ok) setSolved((s) => ({ ...s, [id]: true }));
  };
  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="indigo">Drill {index + 1}</Badge>
        {solved[id] && <Badge tone="green">solved</Badge>}
      </div>
      <div className="text-[1.05rem]">
        <Markdown text={d.task} />
      </div>
      <StartFiles setup={d.setup} />
      {d.input !== undefined && <p className="text-sm text-slate-500">When the command asks, the site types: {d.input.replace(/\n$/, "").split("\n").join(", ")}</p>}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <CommandInput value={cmd} onChange={(c) => (setCmd(c), setV(null))} onRun={run} label={`Your command for drill ${index + 1}`} />
        </div>
        <button type="button" onClick={run} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500">
          <Play size={15} /> Run &amp; check
        </button>
      </div>
      {v && <VerdictView verdict={v} />}
      <Reveal label="Reveal the answer">
        <CommandAnswer drill={d} />
      </Reveal>
    </Card>
  );
}

export function DrillList({ drills, lessonId }: { drills: UnixDrill[]; lessonId: string }) {
  const [solved] = useStored<Record<string, boolean>>("unixDrills", {});
  const n = drills.filter((_, i) => solved[`${lessonId}:${i}`]).length;
  return (
    <div className="space-y-4">
      <p className="text-slate-600 dark:text-slate-400">
        Write one command for each task, as in the exam. The site runs your command and compares the result, so every correct way is accepted.{" "}
        <b>
          {n}/{drills.length} solved.
        </b>
      </p>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {drills.map((d, i) => (
          <DrillCard key={i} drill={d} id={`${lessonId}:${i}`} index={i} />
        ))}
      </div>
    </div>
  );
}
/** One line for a mistake: what appears, why, and what to do. */
export function Mistakes({ list }: { list: { problem: string; reason: string; fix: string }[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {list.map((m, i) => (
        <Card key={i} className="p-4">
          <p className="font-semibold">
            <InlineMd text={m.problem} />
          </p>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            <b>Why:</b> <InlineMd text={m.reason} />
          </p>
          <p className="mt-1 text-sm">
            <b className="text-emerald-700 dark:text-emerald-400">Fix:</b> <InlineMd text={m.fix} />
          </p>
        </Card>
      ))}
    </div>
  );
}
