// Where text goes: redirection, pipelines, and scripts line by line.
import { useMemo, useState } from "react";
import { ArrowDown, FileText, Keyboard, Monitor } from "lucide-react";
import type { UnixVisual } from "../../types/content";
import { createMachine, run } from "../../lib/shell";
import { splitPipeline, traceScript } from "../../lib/shell/trace";
import { useSettings } from "../../context/SettingsContext";
import { CodeBlock } from "../common/CodeBlock";
import { InlineMd } from "../common/Markdown";
import { StepControls, VizButton, VizFrame, cellTone, useStepper } from "../ds-visualizers/VizKit";
import { Output } from "./Ansi";

/* Streams */

const SETUP = "mkdir demo; cd demo; printf 'pears\\napples\\nfigs\\n' > fruit.txt; echo 'old text' > out.txt";
interface Case {
  cmd: string;
  in: string;
  out: string;
  err: string;
  note: string;
}
const CASES: Case[] = [
  { cmd: "ls fruit.txt none.txt", in: "keyboard", out: "screen", err: "screen", note: "Without redirection both streams go to the screen. They look the same, but they are two streams." },
  { cmd: "ls fruit.txt none.txt > out.txt", in: "keyboard", out: "out.txt", err: "screen", note: "`>` sends only stream 1 to the file. The error stays on the screen. The old text of `out.txt` is gone." },
  { cmd: "ls fruit.txt none.txt >> out.txt", in: "keyboard", out: "out.txt", err: "screen", note: "`>>` appends: the old text stays." },
  { cmd: "ls fruit.txt none.txt 2> err.txt", in: "keyboard", out: "screen", err: "err.txt", note: "`2>` sends only stream 2, the errors, to the file." },
  { cmd: "ls fruit.txt none.txt > out.txt 2> err.txt", in: "keyboard", out: "out.txt", err: "err.txt", note: "Results and errors in separate files. The screen stays empty." },
  { cmd: "ls fruit.txt none.txt > out.txt 2>&1", in: "keyboard", out: "out.txt", err: "out.txt", note: "First stream 1 goes to the file, then `2>&1` sends stream 2 to the same place. Both are in the file." },
  { cmd: "ls fruit.txt none.txt 2>&1 > out.txt", in: "keyboard", out: "out.txt", err: "screen", note: "The wrong order. Bash reads from left to right: stream 2 goes where stream 1 is **now** (the screen), and only then stream 1 moves to the file." },
  { cmd: "ls fruit.txt none.txt 2> /dev/null", in: "keyboard", out: "screen", err: "/dev/null", note: "`/dev/null` throws everything away. Use it only for errors that you expect." },
  { cmd: "ls fruit.txt none.txt | wc -l", in: "keyboard", out: "wc -l", err: "screen", note: "A pipe connects stream 1 to the next command. `wc` counts one line. The error does not enter the pipe." },
  { cmd: "ls fruit.txt none.txt 2>&1 | wc -l", in: "keyboard", out: "wc -l", err: "wc -l", note: "Now stream 2 goes where stream 1 goes, into the pipe. `wc` counts two lines." },
  { cmd: "sort < fruit.txt", in: "fruit.txt", out: "screen", err: "screen", note: "`<` connects the file to stream 0. `sort` does not know the name of the file." },
  { cmd: "sort < fruit.txt > out.txt", in: "fruit.txt", out: "out.txt", err: "screen", note: "Input from one file, output to another one. Never use the same file for both: `>` empties it before the command reads it." },
];

function Place({ name, text }: { name: string; text?: string | null }) {
  const Icon = name === "screen" ? Monitor : name === "keyboard" ? Keyboard : FileText;
  return (
    <div className="min-w-0 rounded-xl border border-slate-300 dark:border-slate-700">
      <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-1.5 text-sm font-semibold dark:border-slate-700">
        <Icon size={15} /> <span className={name === "screen" || name === "keyboard" ? "" : "font-mono"}>{name}</span>
      </div>
      {text !== undefined && <div className="min-h-12 rounded-b-xl bg-slate-950 px-3 py-2 text-slate-100">{text === null ? <span className="text-sm text-slate-500">the file does not exist</span> : text ? <Output text={text} /> : <span className="text-sm text-slate-500">empty</span>}</div>}
    </div>
  );
}

export function StreamsVisual() {
  const [n, setN] = useState(0);
  const [show, setShow] = useState(true);
  const c = CASES[n];
  const res = useMemo(() => {
    const m = createMachine({ setup: SETUP });
    const r = run(m, c.cmd);
    const file = (f: string) => m.fs.peek(f, "/home/student/demo", m.shell.cred)?.content ?? null;
    return { screen: r.all, out: file("out.txt"), err: file("err.txt") };
  }, [c]);
  const stream = (no: number, name: string, to: string, arrow: string) => (
    <div className={`flex flex-wrap items-center gap-2 rounded-lg border-2 px-3 py-2 ${no === 2 ? cellTone.danger : no === 1 ? cellTone.found : cellTone.accent}`}>
      <b className="font-mono text-lg">{no}</b>
      <span>{name}</span>
      <span className="ml-auto font-mono">
        {arrow} {show || no === 0 ? <b>{to}</b> : "?"}
      </span>
    </div>
  );
  return (
    <VizFrame title="Three streams" subtitle="Every program starts with streams 0, 1 and 2. The shell can connect each of them to another place.">
      <div className="mb-5 grid gap-1.5 md:grid-cols-2">
        {CASES.map((x, i) => (
          <button
            key={x.cmd}
            type="button"
            onClick={() => {
              setN(i);
              setShow(false);
            }}
            className={`rounded-lg border px-3 py-1.5 text-left font-mono text-sm break-words ${i === n ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40" : "border-slate-300 hover:border-indigo-300 dark:border-slate-700"}`}
          >
            {x.cmd}
          </button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-2">
          <div className="rounded-lg bg-slate-950 px-3 py-2 font-mono text-slate-100">
            <span className="text-emerald-400">$ </span>
            {c.cmd}
          </div>
          {stream(0, "standard input", c.in, "from")}
          {stream(1, "standard output", c.out, "to")}
          {stream(2, "standard error", c.err, "to")}
          <p className="pt-2 text-sm text-slate-500">
            The directory contains <code className="font-mono">fruit.txt</code> (3 lines) and <code className="font-mono">out.txt</code> with the line “old text”. There is no <code className="font-mono">none.txt</code>.
          </p>
        </div>
        {show ? (
          <div className="space-y-3" role="status">
            <Place name="screen" text={res.screen} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Place name="out.txt" text={res.out} />
              <Place name="err.txt" text={res.err} />
            </div>
            <p>
              <InlineMd text={c.note} />
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-start justify-center gap-3">
            <p className="text-lg">Predict: what appears on the screen, and what is in the files?</p>
            <VizButton variant="primary" onClick={() => setShow(true)}>
              Run the command
            </VizButton>
          </div>
        )}
      </div>
    </VizFrame>
  );
}

/* Pipelines */

const lines = (s: string) => (s ? s.replace(/\n$/, "").split("\n").length : 0);

export function PipelineVisual({ setup, examples }: Omit<Extract<UnixVisual, { kind: "pipeline" }>, "kind">) {
  const [n, setN] = useState(0);
  const [cmd, setCmd] = useState(examples[0].cmd);
  const [draft, setDraft] = useState(examples[0].cmd);
  const [shown, setShown] = useState(1);
  const { lectureMode } = useSettings();
  const stages = useMemo(() => splitPipeline(cmd), [cmd]);
  const results = useMemo(
    () =>
      stages.map((_, i) => {
        const m = createMachine({ setup });
        const r = run(m, stages.slice(0, i + 1).join(" | "));
        return r.stopped ? `${r.all}\nStopped: ${r.stopped}` : r.all;
      }),
    [stages, setup],
  );
  const files = useMemo(() => {
    const m = createMachine({ setup });
    const dir = m.shell.cwd;
    return [...(m.fs.peek(dir, "/", m.shell.cred)?.entries ?? [])].filter(([f, x]) => x.type === "file" && !f.startsWith(".")).map(([f, x]) => ({ name: f, text: x.content }));
  }, [setup]);
  const used = files.filter((f) => cmd.includes(f.name));
  const start = (c: string, i = -1) => {
    setN(i);
    setCmd(c);
    setDraft(c);
    setShown(1);
  };
  return (
    <VizFrame
      title="Pipeline, one stage at a time"
      subtitle="Each command reads the output of the command before it."
      controls={
        <>
          {examples.map((e, i) => (
            <VizButton key={e.label} variant={i === n ? "primary" : "secondary"} onClick={() => start(e.cmd, i)}>
              {e.label}
            </VizButton>
          ))}
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.trim()) start(draft.trim(), examples.findIndex((x) => x.cmd === draft.trim()));
        }}
        className="mb-4 flex gap-2"
      >
        <input
          value={draft}
          aria-label="Pipeline. Change it and press Enter."
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.stopPropagation()}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-950"
        />
        <VizButton onClick={() => draft.trim() && start(draft.trim())} disabled={draft.trim() === cmd}>
          Use my version
        </VizButton>
      </form>
      <div className="space-y-2">
        {used.map((f) => (
          <details key={f.name} open={!lectureMode || used.length === 1} className="rounded-xl border border-slate-300 dark:border-slate-700">
            <summary className="cursor-pointer px-3 py-1.5 text-sm font-semibold">
              <FileText size={15} className="mr-1 inline" /> <span className="font-mono">{f.name}</span> <span className="font-normal text-slate-500">({lines(f.text)} lines)</span>
            </summary>
            <div className="max-h-56 overflow-auto rounded-b-xl bg-slate-100 px-3 py-2 dark:bg-slate-950">
              <Output text={f.text} />
            </div>
          </details>
        ))}
        {stages.map((s, i) => (
          <div key={`${cmd}${i}`}>
            <div className="flex items-center gap-3 py-1">
              <ArrowDown size={18} className="shrink-0 text-slate-400" />
              <code className={`rounded-lg px-3 py-1 font-mono break-words ${i < shown ? "bg-indigo-100 text-indigo-900 dark:bg-indigo-900/50 dark:text-indigo-100" : "bg-slate-100 dark:bg-slate-800"}`}>
                {i > 0 && "| "}
                {s}
              </code>
              {i < shown && <span className="ml-auto shrink-0 text-xs text-slate-500">{lines(results[i])} {lines(results[i]) === 1 ? "line" : "lines"}</span>}
            </div>
            {i < shown && <div className="animate-fade-in max-h-72 overflow-auto rounded-xl bg-slate-950 px-3 py-2 text-slate-100">{results[i] ? <Output text={results[i]} /> : <span className="text-sm text-slate-500">no output</span>}</div>}
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {shown < stages.length ? (
          <>
            <VizButton variant="primary" onClick={() => setShown(shown + 1)}>
              Show stage {shown + 1}
            </VizButton>
            <VizButton variant="ghost" onClick={() => setShown(stages.length)}>
              Show all
            </VizButton>
            <span className="text-sm text-slate-500">
              Predict what <code className="font-mono">{stages[shown].split(" ")[0]}</code> will change.
            </span>
          </>
        ) : (
          <span className="text-sm text-slate-500">This is the final result. Change the command above and run your own version.</span>
        )}
      </div>
    </VizFrame>
  );
}

/* Scripts */

type Script = Extract<UnixVisual, { kind: "script" }>["examples"][number];

function ScriptSteps({ script }: { script: Script }) {
  const { frames, stopped } = useMemo(() => traceScript(script.code, script), [script]);
  const s = useStepper(frames, 1400);
  const f = s.frame;
  const args = script.args ?? [];
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <StepControls {...s} />
        <code className="font-mono text-sm text-slate-500">$ ./script.sh{args.map((a) => ` ${/[^\w./-]/.test(a) || !a ? `'${a}'` : a}`)}</code>
        {script.input !== undefined && (
          <span className="text-sm text-slate-500">
            typed: <code className="font-mono">{script.input.replace(/\n$/, "").split("\n").join(" ⏎ ")}</code>
          </span>
        )}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <CodeBlock code={script.code} lang="bash" title="script.sh" highlightLines={f.line ? [f.line] : []} />
        <div className="min-w-0 space-y-3">
          <p role="status" className="rounded-lg border-l-4 border-indigo-500 bg-indigo-50 px-3 py-2 text-sm dark:bg-indigo-950/40">
            {f.line ? (
              <>
                Next, line {f.line}: <code className="font-mono break-words">{f.text}</code>
              </>
            ) : (
              f.text
            )}
          </p>
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full text-sm">
              <thead className="bg-slate-100 text-left dark:bg-slate-800">
                <tr>
                  <th className="px-3 py-1.5">Variable</th>
                  <th className="px-3 py-1.5">Value now</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {f.vars.map((v) => (
                  <tr key={v.name} className={`border-t border-slate-200 dark:border-slate-700 ${v.changed ? "bg-amber-100 dark:bg-amber-900/40" : ""}`}>
                    <td className="px-3 py-1">{v.name}</td>
                    <td className="px-3 py-1 break-all">{v.value === "" ? <span className="font-sans text-slate-400">empty</span> : v.value}</td>
                  </tr>
                ))}
                <tr className="border-t border-slate-200 text-slate-500 dark:border-slate-700">
                  <td className="px-3 py-1">$?</td>
                  <td className="px-3 py-1">{f.status}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="rounded-xl bg-slate-950 px-3 py-2 text-slate-100">
            <div className="mb-1 text-xs text-slate-500">screen</div>
            <div className="min-h-10">{f.out ? <Output text={f.out} /> : null}</div>
          </div>
        </div>
      </div>
      {stopped && <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">The run was cut: {stopped}.</p>}
    </>
  );
}

export function ScriptVisual({ examples }: { examples: Script[] }) {
  const [n, setN] = useState(0);
  return (
    <VizFrame
      title="Script stepper"
      subtitle="The marked line runs next. Changed variables are yellow."
      controls={examples.map((e, i) => (
        <VizButton key={e.label} variant={i === n ? "primary" : "secondary"} onClick={() => setN(i)}>
          {e.label}
        </VizButton>
      ))}
    >
      <ScriptSteps key={n} script={examples[n]} />
    </VizFrame>
  );
}
