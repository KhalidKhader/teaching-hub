// Main-thread manager for the Pyodide worker (public/pyodide-worker.js).
// One shared worker for the whole app; it is created on first use.

import { TEST_HARNESS, LEETCODE_PRELUDE } from "./pyHarness";

export type RuntimeStatus = "idle" | "loading" | "ready" | "running" | "error";

export interface TestResult {
  name: string;
  ok: boolean;
  detail: string;
}

export interface RunResult {
  stdout: string;
  stderr: string;
  error: string | null;
  tests: TestResult[];
  ms: number;
  timedOut: boolean;
}

export interface RunOptions {
  code: string;
  tests?: string;
  leetcode?: boolean; // preload ListNode/TreeNode helpers
  timeoutMs?: number;
}

type Listener = (status: RuntimeStatus, note: string) => void;

let worker: Worker | null = null;
let status: RuntimeStatus = "idle";
let note = "";
let nextId = 1;
const listeners = new Set<Listener>();

interface RawResult {
  stdout: string;
  stderr: string;
  error: string | null;
  failedStage: number;
  loadFailed: boolean;
  ms: number;
}
type Outcome = RawResult | "timeout" | "cancelled";
const pending = new Map<number, { resolve: (r: Outcome) => void; onStarted: () => void }>();

function setStatus(s: RuntimeStatus, n = "") {
  status = s;
  note = n;
  listeners.forEach((l) => l(status, note));
}

function ensureWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(import.meta.env.BASE_URL + "pyodide-worker.js", { type: "module" });
  if (status === "idle" || status === "error") setStatus("loading", "Starting Python…");
  worker.onmessage = (e: MessageEvent) => {
    const m = e.data;
    if (m.type === "status") setStatus(status === "running" ? "running" : "loading", m.text);
    else if (m.type === "ready") setStatus(pending.size ? "running" : "ready");
    else if (m.type === "started") pending.get(m.id)?.onStarted();
    else if (m.type === "loadFailed") {
      // Background preload failed (offline?). Drop the worker so the next run retries.
      if (!pending.size) {
        killWorker();
        setStatus("error", "Python could not be downloaded. The next run will retry.");
      }
    } else if (m.type === "result") {
      const entry = pending.get(m.id);
      pending.delete(m.id);
      if (m.loadFailed) {
        entry?.resolve(m);
        killWorker();
        setStatus("error", "Python could not be downloaded. The next run will retry.");
        return;
      }
      if (!pending.size) setStatus("ready");
      entry?.resolve(m);
    }
  };
  worker.onerror = () => {
    killWorker();
    setStatus("error", "Python worker crashed. It will restart on the next run.");
  };
  return worker;
}

export function getStatus() {
  return { status, note };
}

export function subscribe(l: Listener): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Start downloading Pyodide in the background (e.g. when a coding view opens). */
export function preloadPython() {
  if (worker) return;
  ensureWorker().postMessage({ type: "preload" });
}

function killWorker() {
  worker?.terminate();
  worker = null;
  const waiting = [...pending.values()];
  pending.clear();
  waiting.forEach((p) => p.resolve("cancelled"));
}

export async function runPython(opts: RunOptions): Promise<RunResult> {
  const w = ensureWorker();
  const id = nextId++;
  const stages: { code: string; filename: string }[] = [];
  if (opts.tests) stages.push({ code: TEST_HARNESS, filename: "<harness>" });
  if (opts.leetcode) stages.push({ code: LEETCODE_PRELUDE, filename: "<helpers>" });
  const userStage = stages.length;
  stages.push({ code: opts.code, filename: "main.py" });
  if (opts.tests) stages.push({ code: opts.tests, filename: "tests.py" });

  setStatus("running", note);
  const limit = opts.timeoutMs ?? 8000;
  const DOWNLOAD_LIMIT = 90000; // first run includes the ~13 MB runtime download

  const raw = await new Promise<Outcome>((resolve) => {
    const expire = () => {
      pending.delete(id);
      resolve("timeout");
    };
    let timer = window.setTimeout(expire, DOWNLOAD_LIMIT);
    let started = false;
    pending.set(id, {
      resolve: (r) => {
        window.clearTimeout(timer);
        resolve(r);
      },
      // The student's time limit only starts once Python itself has loaded.
      onStarted: () => {
        if (started) return;
        started = true;
        setStatus("running");
        window.clearTimeout(timer);
        timer = window.setTimeout(expire, limit);
      },
    });
    w.postMessage({ id, stages });
  });

  const stopped = (error: string, timedOut: boolean): RunResult => ({ stdout: "", stderr: "", error, tests: [], ms: 0, timedOut });
  if (raw === "timeout") {
    killWorker();
    setStatus("idle", "Run stopped. Python will restart on the next run.");
    return stopped(
      `Time limit exceeded (${Math.round(limit / 1000)} s). Check for an infinite loop, e.g. a pointer that never advances or a missing base case.`,
      true,
    );
  }
  if (raw === "cancelled") return stopped("The Python runtime was restarted. Please run your code again.", false);

  const tests: TestResult[] = [];
  const lines: string[] = [];
  for (const line of raw.stdout.split("\n")) {
    if (line.startsWith("__TEST__")) {
      try {
        tests.push(JSON.parse(line.slice(8)));
      } catch {
        lines.push(line);
      }
    } else lines.push(line);
  }
  let error = raw.error;
  if (error && raw.failedStage > userStage) {
    error = "Error while running the tests (your code ran, but a test crashed):\n" + error;
  }
  return {
    stdout: lines.join("\n").replace(/\n+$/, ""),
    stderr: raw.stderr.replace(/\n+$/, ""),
    error,
    tests,
    ms: raw.ms,
    timedOut: false,
  };
}
