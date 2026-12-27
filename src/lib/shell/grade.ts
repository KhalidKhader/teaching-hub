// Grades commands and labs: runs the student's answer and the model answer on
// two identical machines and compares text, files and shell settings.
import type { UnixDrill, UnixTask } from "../../types/content";
import { normalize } from "./vfs";
import { compareFiles, createMachine, run, type Machine, type RunResult } from "./index";

export interface Verdict {
  ok: boolean;
  /** Why the answer is not accepted, in plain words. */
  message: string;
  got: RunResult;
  want?: RunResult;
}

type Command = Pick<UnixDrill, "setup" | "answer" | "must" | "ignoreOutput" | "input">;

export const plain = (s: string) => s.replace(/\x1b\[[0-9;]*[mK]/g, "");
const tidy = (s: string) => plain(s).split("\n").map((l) => l.trimEnd()).join("\n").trimEnd();
export const linesOf = (input?: string) => (input === undefined ? [] : input.replace(/\n$/, "").split("\n"));

const SCREEN = /^\s*(sudo\s+)?(nano|vim|vi|less|more|man|top)\b/;
/** Variables the shell changes by itself. */
const NOISE = new Set(["_", "PWD", "OLDPWD", "PIPESTATUS", "SHLVL", "REPLY"]);

function perform(m: Machine, cmd: string, input?: string) {
  const opened: string[] = [];
  const tty = SCREEN.test(cmd);
  const r = run(m, cmd, {
    input: linesOf(input),
    tty,
    onEvent: (e) => {
      if (e.t === "edit") opened.push(`${e.app} ${normalize(e.name, m.shell.cwd)}`);
      if (e.t === "page") {
        opened.push(`page ${e.name.startsWith("Manual") ? e.name : normalize(e.name, m.shell.cwd)}`);
        return null;
      }
      return undefined;
    },
  });
  return { r, opened };
}

export function gradeCommand(d: Command, cmd: string): Verdict {
  const now = Date.now();
  const make = () => {
    const m = createMachine({ now: () => now, setup: d.setup, interactive: true, manual: () => "manual" });
    m.history.push("");
    return m;
  };
  const mine = make();
  const { r: got, opened } = perform(mine, cmd, d.input);
  const no = (message: string, want?: RunResult): Verdict => ({ ok: false, message, got, want });
  if (!cmd.trim()) return no("Type a command first.");
  if (got.stopped) return no(`The command was stopped: ${got.stopped}.`);
  for (const m of d.must ?? []) if (!new RegExp(m.pattern).test(cmd)) return no(m.message);
  const model = make();
  const { r: want, opened: expected } = perform(model, d.answer, d.input);
  if (got.err && !want.err) return no("The command printed an error.", want);
  if (expected.join() !== opened.join()) return no("It should open a different program or file.", want);
  const files = compareFiles(model, mine);
  if (files) return no(files, want);
  if (model.shell.cwd !== mine.shell.cwd) return no(`You ended in ${mine.shell.cwd}, not in ${model.shell.cwd}.`, want);
  if (model.shell.umask !== mine.shell.umask) return no("The umask is not the expected one.", want);
  const jobs = (m: Machine) => m.jobs.map((j) => `${j.state} ${j.text.replace(/\s+/g, " ")}`).join("|");
  if (jobs(model) !== jobs(mine)) return no("The background jobs are not in the expected state.", want);
  // Variables matter only when the task is to set one.
  if (/^\s*(export|declare|readonly|[A-Za-z_]\w*=\S*\s*$)/.test(d.answer.split(/\n|;/)[0]) && !/\n/.test(d.answer.trim()))
    for (const [k, v] of model.shell.vars) {
      if (NOISE.has(k)) continue;
      const x = mine.shell.vars.get(k);
      if (!x) return no(`The variable ${k} is not set.`, want);
      if (x.v !== v.v) return no(`The variable ${k} contains "${x.v}".`, want);
      if (!!x.exported !== !!v.exported) return no(v.exported ? `${k} is set, but child processes cannot see it.` : `${k} should not be exported.`, want);
    }
  if (!d.ignoreOutput) {
    // find lists names in no fixed order.
    const free = /\bfind\b/.test(d.answer) && !/\bsort\b/.test(d.answer);
    const text = (r: RunResult) => (free ? tidy(r.out).split("\n").sort().join("\n") : tidy(r.out));
    if (text(got) !== text(want)) return no(got.out.trim() ? "The output is different from the expected output." : want.out.trim() ? "The command printed nothing on the screen." : "The output is different.", want);
    if (want.err && !got.err) return no("The error message should still appear on the screen.", want);
  }
  return { ok: true, message: "Correct.", got, want };
}

/** Runs the checks of a lab on copies of the student's machine. */
export function runChecks(m: Machine, tasks: UnixTask[]): boolean[] {
  return tasks.map((t) => {
    const c = m.clone();
    c.shell.interactive = false;
    c.shell.opts = { e: false, u: false, x: false, n: false, pipefail: false };
    c.shell.cwd = "/home/student";
    c.shell.set("PWD", "/home/student");
    c.shell.aliases.clear();
    try {
      const r = run(c, t.check);
      return !r.stopped && r.status === 0;
    } catch {
      return false;
    }
  });
}

/** Saves a script from the editor pane into the student's home directory. */
export function saveFile(m: Machine, path: string, text: string): string | null {
  const full = path.startsWith("/") ? path : `/home/student/${path}`;
  try {
    const cred = m.shell.cred;
    const dir = full.slice(0, full.lastIndexOf("/"));
    if (!m.fs.peek(dir, "/", cred)) return `The directory ${dir.replace("/home/student", "~")} does not exist yet.`;
    m.fs.write(m.fs.openWrite(full, "/", cred, m.shell.umask), text);
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}

/** Output of a script, for "predict the output" questions. */
export function outputOf(code: string, setup?: string, args: string[] = [], input?: string): RunResult {
  const m = createMachine({ setup });
  saveFile(m, "script.sh", code);
  return run(m, `bash script.sh ${args.map((a) => `'${a}'`).join(" ")}`, { input: linesOf(input) });
}
