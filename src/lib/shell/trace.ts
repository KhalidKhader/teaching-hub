// Records a script line by line, for the script stepper.
import { linesOf, plain, saveFile } from "./grade";
import { createMachine, run, type Shell } from "./index";

export interface Frame {
  /** The line about to run; null when the script has ended. */
  line: number | null;
  /** What runs, with the values of a loop or case: "for i = 2". */
  text: string;
  vars: { name: string; value: string; changed: boolean }[];
  out: string;
  status: number;
}
const HIDE = new Set(["_", "PWD", "OLDPWD", "PIPESTATUS", "SHLVL", "OPTIND", "OPTERR", "BASH_REMATCH"]);
const MAX = 600;

export function traceScript(code: string, o: { setup?: string; args?: string[]; input?: string } = {}): { frames: Frame[]; stopped?: string } {
  const m = createMachine({ setup: o.setup });
  saveFile(m, "script.sh", code);
  const frames: Frame[] = [];
  const outside = new Map([...m.shell.vars].map(([k, v]) => [k, v.v]));
  const source = code.split("\n");
  let out = "";
  let last = new Map<string, string>();
  const vars = (sh: Shell | null) => {
    if (!sh) return frames[frames.length - 1]?.vars.map((v) => ({ ...v, changed: false })) ?? [];
    const now = new Map<string, string>();
    sh.args.forEach((a, i) => now.set(`$${i + 1}`, a));
    for (const [k, v] of sh.vars) {
      if (HIDE.has(k) || (outside.get(k) === v.v && !v.items) || (v.declared && !v.v)) continue;
      now.set(k, v.items ? `(${[...v.items].map(([i, x]) => (v.assoc ? `[${i}]=${x}` : x)).join(" ")})` : v.v);
    }
    const list = [...now].map(([name, value]) => ({ name, value, changed: last.has(name) ? last.get(name) !== value : frames.length > 0 }));
    last = now;
    return list;
  };
  m.trace = true;
  let main: Shell | null = null;
  const r = run(m, `bash script.sh ${(o.args ?? []).map((a) => `'${a.replace(/'/g, `'\\''`)}'`).join(" ")}`, {
    input: linesOf(o.input),
    tty: o.input !== undefined,
    onOutput: (s) => (out += s),
    onEvent: (e) => {
      if (e.t === "step" && e.shell.name === "script.sh" && frames.length < MAX) {
        main ??= e.shell;
        frames.push({ line: e.line, text: e.text.startsWith("[[") ? (source[e.line - 1] ?? e.text).trim() : e.text, vars: vars(e.shell), out: plain(out), status: e.shell.status });
      }
      if (e.t === "step") return null;
      return undefined;
    },
  });
  frames.push({ line: null, text: `The script has ended with exit status ${r.status}.`, vars: vars(main), out: plain(r.all), status: r.status });
  return { frames, stopped: r.stopped ?? (frames.length > MAX ? "the script is too long to step through" : undefined) };
}

/** Cuts "a | b | c" at its pipes, outside quotes and brackets. */
export function splitPipeline(cmd: string): string[] {
  const out = [""];
  let quote = "";
  let depth = 0;
  for (let i = 0; i < cmd.length; i++) {
    const c = cmd[i];
    if (quote) {
      if (c === "\\" && quote === '"') out[out.length - 1] += cmd[i++];
      else if (c === quote) quote = "";
    } else if (c === "\\") out[out.length - 1] += cmd[i++];
    else if (c === "'" || c === '"') quote = c;
    else if (c === "(" || c === "{") depth++;
    else if (c === ")" || c === "}") depth--;
    else if (c === "|" && !depth && cmd[i + 1] !== "|" && cmd[i - 1] !== "|" && cmd[i - 1] !== ">") {
      out.push("");
      continue;
    }
    out[out.length - 1] += cmd[i] ?? "";
  }
  return out.map((s) => s.trim());
}
