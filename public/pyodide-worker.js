/* Module Web Worker that hosts Pyodide (CPython compiled to WebAssembly).
 * Loaded lazily the first time a student runs Python. The main thread kills
 * and recreates this worker if a run exceeds its time limit (infinite loops).
 *
 * Message in:  { id, stages: [{ code, filename }] }
 * Message out: { type: "ready" } | { type: "status", text }
 *              { type: "started", id }  (runtime is loaded; the time limit starts now)
 *              { type: "result", id, stdout, stderr, error, failedStage, ms, loadFailed }
 */
const PYODIDE_VERSION = "314.0.8";
const INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

let pyodideReady = null;
let out = "";
let err = "";

function load() {
  if (!pyodideReady) {
    pyodideReady = (async () => {
      self.postMessage({ type: "status", text: "Downloading Python runtime…" });
      // Recent Pyodide releases ship the core as an ES module only.
      const { loadPyodide } = await import(INDEX_URL + "pyodide.mjs");
      const py = await loadPyodide({ indexURL: INDEX_URL });
      py.setStdout({ batched: (s) => { out += s + "\n"; } });
      py.setStderr({ batched: (s) => { err += s + "\n"; } });
      // No interactive stdin in the browser: input() returns an empty string.
      py.setStdin({ stdin: () => "" });
      self.postMessage({ type: "ready" });
      return py;
    })();
  }
  return pyodideReady;
}

/** Keep only the student-relevant part of a Python traceback. */
function cleanTraceback(message) {
  const lines = String(message).split("\n");
  const kept = [];
  let skipping = false;
  for (const line of lines) {
    const isFrame = line.trimStart().startsWith("File ");
    if (isFrame) {
      skipping = line.includes("/lib/python") || line.includes("_pyodide");
    }
    if (!skipping) kept.push(line);
  }
  return kept.join("\n").trim();
}

// Handle messages strictly one at a time so output from two editors never mixes.
let queue = Promise.resolve();
self.onmessage = (event) => {
  queue = queue.then(() => handle(event.data || {}));
};

async function handle(msg) {
  if (msg.type === "preload") {
    try { await load(); } catch { self.postMessage({ type: "loadFailed" }); }
    return;
  }
  const { id, stages } = msg;
  out = "";
  err = "";
  let t0 = performance.now();
  let loadFailed = false;
  let error = null;
  let failedStage = -1;
  try {
    let py;
    try { py = await load(); } catch (e) { loadFailed = true; throw e; }
    self.postMessage({ type: "started", id });
    t0 = performance.now();
    const ns = py.globals.get("dict")();
    try {
      for (let i = 0; i < stages.length; i++) {
        const st = stages[i];
        try {
          await py.runPythonAsync(st.code, { globals: ns, filename: st.filename || "main.py" });
        } catch (e) {
          failedStage = i;
          error = cleanTraceback(e && e.message ? e.message : e);
          break;
        }
      }
    } finally {
      ns.destroy();
    }
  } catch (e) {
    error = "Python runtime failed to load. Check your internet connection and try again.\n" + e;
  }
  self.postMessage({
    type: "result",
    id,
    stdout: out,
    stderr: err,
    error,
    failedStage,
    loadFailed,
    ms: Math.round(performance.now() - t0),
  });
}
