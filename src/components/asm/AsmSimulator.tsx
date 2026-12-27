// The hub's TASM-style simulator: editor, run controls, machine panels and
// (for labs) automatic checks. Drafts are saved in the browser.
import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, FlaskConical, Hammer, Minus, Pause, Play, Plus, RotateCcw, SkipBack, StepForward, Turtle, XCircle } from "lucide-react";
import type { AsmLab } from "../../types/content";
import { assemble, toOnline } from "../../lib/emu8086";
import { runLabTest, type TestResult } from "../../lib/emu8086/tests";
import { useStored } from "../../lib/storage";
import { CopyButton } from "../common/CodeBlock";
import { AsmEditor } from "./AsmEditor";
import { MemoryPanel, Panel, RegisterPanel, ScreenPanel, StackPanel } from "./MachineView";
import { useMachine } from "./useMachine";

function Tool(props: { onClick: () => void; title: string; children: React.ReactNode; disabled?: boolean; primary?: boolean }) {
  return (
    <button
      type="button"
      title={props.title}
      disabled={props.disabled}
      onClick={props.onClick}
      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium transition disabled:opacity-40 ${
        props.primary ? "bg-indigo-600 text-white hover:bg-indigo-500" : "border border-slate-300 bg-white hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
      }`}
    >
      {props.children}
    </button>
  );
}

const noComments = (s: string) =>
  s
    .split("\n")
    .map((l) => l.replace(/;.*$/, ""))
    .join("\n")
    .toUpperCase()
    .replace(/[ \t]+/g, " ");

export function AsmSimulator(props: {
  storageKey: string;
  starterCode: string;
  filename: string;
  input?: string;
  lab?: AsmLab;
  onPassed?: () => void;
  editorHeight?: string;
}) {
  const [draft, setDraft] = useStored<string>(`code:${props.storageKey}`, props.starterCode);
  const [fontSize, setFontSize] = useStored<number>("editorFont", 15);
  const [stops, setStops] = useState<Set<number>>(new Set());
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [ruleNotes, setRuleNotes] = useState<string[]>([]);
  const ctl = useMachine(draft, stops);
  const { m, before, running } = ctl;
  const errors = m?.program.errors ?? [];
  const warnings = m?.program.warnings ?? [];
  const online = useMemo(() => toOnline(draft), [draft]);

  const change = (v: string) => {
    setDraft(v);
    setResults(null);
    setRuleNotes([]);
  };
  const toggle = (n: number) =>
    setStops((s) => {
      const t = new Set(s);
      if (!t.delete(n)) t.add(n);
      return t;
    });

  const check = () => {
    if (!props.lab) return;
    ctl.pause();
    const text = noComments(draft);
    const notes = [
      ...(props.lab.mustUse ?? []).filter((x) => !text.includes(x.pattern.toUpperCase())).map((x) => x.message),
      ...(props.lab.forbidden ?? []).filter((x) => text.includes(x.pattern.toUpperCase())).map((x) => x.message),
    ];
    const errs = assemble(draft).errors;
    if (errs.length) ctl.build();
    const r = props.lab.tests.map((t) => runLabTest(draft, t, 1_000_000));
    setRuleNotes(notes);
    setResults(r);
    if (!notes.length && r.every((x) => x.passed)) props.onPassed?.();
  };

  const status = !m
    ? ctl.stale
      ? "Code changed: press Run or Step"
      : "Ready"
    : m.state === "error"
      ? errors.length
        ? `${errors.length} assembly error${errors.length > 1 ? "s" : ""}`
        : "Stopped by an error"
      : m.state === "done"
        ? `Finished${m.exitCode !== null ? ` (exit code ${m.exitCode})` : ""}`
        : m.state === "input"
          ? "Waiting for a key"
          : running
            ? "Running…"
            : m.state === "break"
              ? "Stopped at INT 3"
              : m.steps
                ? `Paused before line ${m.current?.line ?? "?"}`
                : "Assembled";
  const passed = results?.filter((r) => r.passed).length ?? 0;
  const showLine = m && !errors.length && m.state !== "done" && !(running && m.state !== "input") ? (m.current?.line ?? null) : null;

  return (
    <div className="@container min-w-0 space-y-3">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-2 py-2 dark:border-slate-800 dark:bg-slate-900/60">
          {running ? (
            <Tool onClick={ctl.pause} title="Pause the program" primary>
              <Pause size={15} /> Stop
            </Tool>
          ) : (
            <Tool onClick={() => ctl.run("full")} title="Assemble and run at full speed (TD: F9)" primary>
              <Play size={15} /> Run
            </Tool>
          )}
          <Tool onClick={ctl.step} title="Run one instruction (TD: F7)">
            <StepForward size={15} /> Step
          </Tool>
          <Tool onClick={ctl.back} title="Undo the last instruction" disabled={!m || !m.history.length}>
            <SkipBack size={15} /> Back
          </Tool>
          <Tool onClick={() => ctl.run("slow")} title="Run two instructions per second">
            <Turtle size={15} /> Slow
          </Tool>
          <Tool onClick={ctl.build} title="Assemble again and go back to the first instruction (TD: Ctrl+F2)">
            <Hammer size={15} /> Restart
          </Tool>
          {props.lab && (
            <button type="button" onClick={check} className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-sm font-medium text-white hover:bg-emerald-600">
              <FlaskConical size={15} /> Check my program
            </button>
          )}
          <span className="ml-auto text-xs font-medium text-slate-600 dark:text-slate-300" aria-live="polite">
            {status}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 px-2 py-0.5 text-xs text-slate-500 dark:border-slate-800">
          <span className="font-mono">{props.filename}</span>
          <span className="hidden @xl:inline">· click left of a line number for a breakpoint</span>
          <span className="ml-auto flex items-center">
            <button type="button" title="Smaller font" onClick={() => setFontSize(Math.max(11, fontSize - 1))} className="p-1.5 hover:text-slate-900 dark:hover:text-white">
              <Minus size={13} />
            </button>
            {fontSize}
            <button type="button" title="Larger font" onClick={() => setFontSize(Math.min(30, fontSize + 1))} className="p-1.5 hover:text-slate-900 dark:hover:text-white">
              <Plus size={13} />
            </button>
          </span>
          <CopyButton text={draft} label="Copy" />
          {online.ok && <CopyButton text={online.code} label="Copy for online editor" />}
          <button
            type="button"
            title={`Download ${props.filename} for real TASM`}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium hover:bg-slate-200 dark:hover:bg-slate-700"
            onClick={() => {
              const a = document.createElement("a");
              a.href = URL.createObjectURL(new Blob([draft.replace(/\r?\n/g, "\r\n")], { type: "text/plain" }));
              a.download = props.filename;
              a.click();
              setTimeout(() => URL.revokeObjectURL(a.href), 1000);
            }}
          >
            <Download size={14} /> .ASM
          </button>
          <button
            type="button"
            title="Replace your code with the starter code"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium hover:bg-slate-200 disabled:opacity-40 dark:hover:bg-slate-700"
            disabled={draft === props.starterCode}
            onClick={() => window.confirm("Replace your code with the starter code?") && change(props.starterCode)}
          >
            <RotateCcw size={14} /> Reset to Starter Code
          </button>
        </div>
        <AsmEditor
          value={draft}
          onChange={change}
          current={showLine}
          error={m?.state === "error" ? (errors[0]?.line ?? m.errorLine) : null}
          breakpoints={stops}
          onToggleBreakpoint={toggle}
          fontSize={fontSize}
          height={props.editorHeight ?? "22rem"}
        />
      </div>

      {m?.state === "error" && (
        <div role="alert" className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-950 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-100">
          <div className="flex items-center gap-2 font-semibold">
            <XCircle size={16} /> {errors.length ? "The assembler found errors" : "The program stopped"}
          </div>
          <ul className="mt-1 space-y-0.5">
            {(errors.length ? errors.slice(0, 8) : [{ line: m.errorLine ?? 0, message: m.error ?? "" }]).map((e, i) => (
              <li key={i}>
                {e.line > 0 && <span className="font-mono font-semibold">Line {e.line}: </span>}
                {e.message}
              </li>
            ))}
            {errors.length > 8 && <li>…and {errors.length - 8} more</li>}
          </ul>
        </div>
      )}
      {!errors.length && warnings.length > 0 && m?.state !== "error" && (
        <p className="flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-300">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" /> {warnings[0].message}
        </p>
      )}

      {results && (
        <Panel title={`Checks: ${passed} / ${results.length} passed`}>
          <ul className="space-y-1 p-1 text-sm" aria-live="polite">
            {ruleNotes.map((n) => (
              <li key={n} className="flex items-start gap-2 text-amber-700 dark:text-amber-300">
                <AlertTriangle size={16} className="mt-0.5 shrink-0" /> Requirement: {n}
              </li>
            ))}
            {results.map((r) => (
              <li key={r.name} className="flex items-start gap-2">
                {r.passed ? <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" /> : <XCircle size={16} className="mt-0.5 shrink-0 text-rose-600" />}
                <span>
                  {r.name}
                  {r.problems.map((p) => (
                    <span key={p} className="block text-xs text-slate-600 dark:text-slate-400">
                      {p}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <div className="grid grid-cols-1 gap-3 @xl:grid-cols-[minmax(0,1fr)_17.5rem]">
        <ScreenPanel ctl={ctl} hint={props.input} />
        <div className="min-w-0">{m && !errors.length ? <RegisterPanel m={m} before={before} /> : <Panel title="Registers"><p className="p-2 text-sm text-slate-500">Press Run or Step to assemble the program and see the registers.</p></Panel>}</div>
      </div>
      {m && !errors.length && (
        <div className="grid grid-cols-1 gap-3 @xl:grid-cols-[minmax(0,1fr)_17.5rem]">
          <MemoryPanel m={m} />
          <StackPanel m={m} />
        </div>
      )}
    </div>
  );
}
