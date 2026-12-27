// CodeMirror 6 Python editor + Pyodide runner + test harness + draft persistence.
import { useEffect, useRef, useState } from "react";
import { EditorView, basicSetup } from "codemirror";
import { EditorState, Compartment } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";
import { indentUnit } from "@codemirror/language";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FlaskConical,
  Loader2,
  Minus,
  Play,
  Plus,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { useSettings } from "../context/SettingsContext";
import { readStore, writeStore, removeStore, useStored } from "../lib/storage";
import { runPython, preloadPython, subscribe, getStatus, type RunResult, type RuntimeStatus } from "../lib/pyodide";
import type { ForbiddenPattern } from "../types/content";
import { CopyButton } from "./common/CodeBlock";

export interface PythonEditorProps {
  storageKey: string;
  starterCode: string;
  filename?: string;
  tests?: string;
  leetcode?: boolean;
  forbidden?: ForbiddenPattern[];
  onAllPassed?: () => void;
  height?: string;
}

function stripComments(code: string) {
  return code
    .split("\n")
    .map((l) => l.replace(/#.*$/, ""))
    .join("\n");
}

export function useRuntimeStatus() {
  const [s, setS] = useState(getStatus());
  useEffect(() => subscribe((status, note) => setS({ status, note })), []);
  return s;
}

function StatusDot({ status, note }: { status: RuntimeStatus; note: string }) {
  const map: Record<RuntimeStatus, [string, string]> = {
    idle: ["bg-slate-400", "Python loads on first run"],
    loading: ["bg-amber-400 animate-pulse", note || "Loading Python…"],
    ready: ["bg-emerald-500", "Python ready"],
    running: ["bg-indigo-500 animate-pulse", "Running…"],
    error: ["bg-rose-500", note || "Runtime error"],
  };
  const [cls, label] = map[status];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
      <span className={`h-2 w-2 rounded-full ${cls}`} />
      {status === "idle" && note ? note : label}
    </span>
  );
}

export function PythonEditor(props: PythonEditorProps) {
  const { theme } = useSettings();
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const themeComp = useRef(new Compartment());
  const fontComp = useRef(new Compartment());
  const [fontSize, setFontSize] = useStored<number>("editorFont", 15);
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState<"run" | "tests" | null>(null);
  const [warnings, setWarnings] = useState<ForbiddenPattern[]>([]);
  const runtime = useRuntimeStatus();
  const draftKey = `code:${props.storageKey}`;
  const [hasDraft, setHasDraft] = useState(() => readStore<string | null>(draftKey, null) !== null);
  const runRef = useRef<(withTests: boolean) => void>(() => {});

  // Create the editor once per storageKey.
  useEffect(() => {
    if (!host.current) return;
    const initial = readStore<string | null>(draftKey, null) ?? props.starterCode;
    let saveTimer: number | undefined;
    const v = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: initial,
        extensions: [
          basicSetup,
          python(),
          indentUnit.of("    "),
          keymap.of([
            indentWithTab,
            { key: "Mod-Enter", run: () => (runRef.current(false), true) },
            { key: "Shift-Mod-Enter", run: () => (runRef.current(true), true) },
          ]),
          EditorState.tabSize.of(4),
          themeComp.current.of(theme === "dark" ? oneDark : []),
          fontComp.current.of(EditorView.theme({ "&": { fontSize: `${fontSize}px` } })),
          EditorView.updateListener.of((u) => {
            if (!u.docChanged) return;
            window.clearTimeout(saveTimer);
            saveTimer = window.setTimeout(() => {
              const text = u.state.doc.toString();
              if (text === props.starterCode) {
                removeStore(draftKey);
                setHasDraft(false);
              } else {
                writeStore(draftKey, text);
                setHasDraft(true);
              }
            }, 400);
          }),
        ],
      }),
    });
    view.current = v;
    preloadPython();
    return () => {
      window.clearTimeout(saveTimer);
      v.destroy();
      view.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.storageKey]);

  useEffect(() => {
    view.current?.dispatch({ effects: themeComp.current.reconfigure(theme === "dark" ? oneDark : []) });
  }, [theme]);

  useEffect(() => {
    view.current?.dispatch({ effects: fontComp.current.reconfigure(EditorView.theme({ "&": { fontSize: `${fontSize}px` } })) });
  }, [fontSize]);

  const getCode = () => view.current?.state.doc.toString() ?? props.starterCode;

  async function run(withTests: boolean) {
    if (running) return;
    const code = getCode();
    const clean = stripComments(code);
    setWarnings((props.forbidden ?? []).filter((f) => clean.includes(f.pattern)));
    setRunning(withTests ? "tests" : "run");
    try {
      const r = await runPython({ code, tests: withTests ? props.tests : undefined, leetcode: props.leetcode });
      setResult(r);
      if (withTests && r.tests.length && r.tests.every((t) => t.ok) && !r.error) props.onAllPassed?.();
    } finally {
      setRunning(null);
    }
  }
  runRef.current = run;

  function reset() {
    if (!window.confirm("Replace your code with the starter code? Your saved draft for this exercise will be deleted.")) return;
    const v = view.current;
    if (!v) return;
    v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: props.starterCode } });
    removeStore(draftKey);
    setHasDraft(false);
    setResult(null);
    setWarnings([]);
  }

  function download() {
    const blob = new Blob([getCode()], { type: "text/x-python" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = props.filename ?? "main.py";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const passed = result?.tests.filter((t) => t.ok).length ?? 0;
  const total = result?.tests.length ?? 0;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-3 py-2 dark:border-slate-800">
        <span className="font-mono text-sm font-medium">{props.filename ?? "main.py"}</span>
        {hasDraft && <span className="rounded bg-amber-100 px-1.5 text-[0.7rem] text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">edited · saved</span>}
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <StatusDot status={runtime.status} note={runtime.note} />
          <div className="mx-1 inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700">
            <button type="button" title="Smaller font" onClick={() => setFontSize(Math.max(11, fontSize - 1))} className="px-1.5 py-1 hover:bg-slate-100 dark:hover:bg-slate-800">
              <Minus size={14} />
            </button>
            <span className="w-7 text-center font-mono text-xs">{fontSize}</span>
            <button type="button" title="Larger font" onClick={() => setFontSize(Math.min(28, fontSize + 1))} className="px-1.5 py-1 hover:bg-slate-100 dark:hover:bg-slate-800">
              <Plus size={14} />
            </button>
          </div>
          <CopyButton text={getCode()} />
          <button type="button" onClick={download} title="Download .py" className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <Download size={15} />
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <RotateCcw size={14} /> Reset to Starter Code
          </button>
          <button
            type="button"
            onClick={() => run(false)}
            disabled={!!running}
            title="Run (Ctrl/Cmd + Enter)"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            {running === "run" ? <Loader2 size={15} className="animate-spin" /> : <Play size={15} />} Run
          </button>
          {props.tests && (
            <button
              type="button"
              onClick={() => run(true)}
              disabled={!!running}
              title="Run tests (Shift + Ctrl/Cmd + Enter)"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60"
            >
              {running === "tests" ? <Loader2 size={15} className="animate-spin" /> : <FlaskConical size={15} />} Run tests
            </button>
          )}
        </div>
      </div>

      <div ref={host} style={{ height: props.height ?? "24rem" }} className="overflow-hidden" />

      {/* output */}
      <div className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
        {running && runtime.note && (
          <div className="flex items-center gap-2 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
            <Loader2 size={16} className="animate-spin" /> {runtime.note || "Loading the Python runtime (first run only, about 13 MB)…"}
          </div>
        )}
        {warnings.length > 0 && (
          <div className="space-y-1 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
            <div className="flex items-center gap-1.5 font-semibold">
              <AlertTriangle size={15} /> Complexity guardrail: built-in shortcuts detected
            </div>
            {warnings.map((w) => (
              <div key={w.pattern}>
                <code className="font-mono">{w.pattern}</code>: {w.message}
              </div>
            ))}
          </div>
        )}
        {!result && !running && (
          <p className="px-4 py-3 text-sm text-slate-400">
            Output appears here. <kbd className="rounded border px-1 text-xs">Ctrl/⌘ + Enter</kbd> runs the code
            {props.tests ? (
              <>
                , <kbd className="rounded border px-1 text-xs">Shift + Ctrl/⌘ + Enter</kbd> runs the tests
              </>
            ) : null}
            .
          </p>
        )}
        {result && (
          <div className="max-h-[22rem] overflow-y-auto">
            {total > 0 && (
              <div className="border-b border-slate-200 px-4 py-2 dark:border-slate-800">
                <div className={`mb-1.5 text-sm font-semibold ${passed === total && !result.error ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                  {passed}/{total} tests passed {passed === total && !result.error ? "🎉" : ""}
                </div>
                <ul className="grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
                  {result.tests.map((t, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      {t.ok ? <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-500" /> : <XCircle size={15} className="mt-0.5 shrink-0 text-rose-500" />}
                      <span>
                        {t.name}
                        {!t.ok && t.detail && <span className="block font-mono text-xs text-rose-600 dark:text-rose-400">{t.detail}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {(result.stdout || (!result.error && total === 0)) && (
              <pre className="px-4 py-3 font-mono text-[0.85rem] whitespace-pre-wrap text-slate-800 dark:text-slate-200">
                {result.stdout || <span className="text-slate-400">(no output)</span>}
              </pre>
            )}
            {result.stderr && <pre className="px-4 py-2 font-mono text-[0.85rem] whitespace-pre-wrap text-amber-700 dark:text-amber-300">{result.stderr}</pre>}
            {result.error && <pre className="px-4 py-3 font-mono text-[0.85rem] whitespace-pre-wrap text-rose-700 dark:text-rose-300">{result.error}</pre>}
            <div className="px-4 pb-2 text-right text-[0.7rem] text-slate-400">{result.ms} ms</div>
          </div>
        )}
      </div>
    </div>
  );
}
