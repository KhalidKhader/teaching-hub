// One terminal window: keeps the screen text, runs commands step by step and
// waits for the keyboard, for time and for full-screen programs.
import { jobLine } from "./builtins";
import { createMachine, isIncomplete, prompt, StopErr, type CreateOptions, type Event, type Gen, type Machine } from "./index";
import { BUILTINS } from "./shell";

export type SessionMode = "prompt" | "more" | "busy" | "input" | "secret" | "edit" | "page";
type Screen = Extract<Event, { t: "edit" | "page" }>;

const MAX_LINES = 2000;
/** Longest time the page may stay busy without repainting. */
const SLICE = 12;

export class Session {
  m!: Machine;
  mode: SessionMode = "prompt";
  /** Finished lines. The text of the line in progress is in `tail`. */
  lines: string[] = [];
  tail = "";
  screen: Screen | null = null;
  version = 0;
  /** Called after a command has ended. */
  onDone: (cmd: string) => void = () => {};
  private listeners = new Set<() => void>();
  private gen: Gen<number> | null = null;
  private typed = "";
  private current = "";
  private timer: ReturnType<typeof setTimeout> | undefined;
  private wakes = 0; // when the running `sleep` ends
  private queue: string[] = [];
  private dead = false;

  constructor(private options: CreateOptions = {}) {
    this.reset();
  }

  subscribe = (f: () => void) => {
    this.listeners.add(f);
    return () => void this.listeners.delete(f);
  };
  snapshot = () => this.version;
  private changed() {
    this.version++;
    for (const f of this.listeners) f();
  }

  /** A new machine and an empty screen. */
  reset(options = this.options) {
    this.options = options;
    clearTimeout(this.timer);
    this.gen = null;
    this.queue = [];
    this.m = createMachine({ ...options, interactive: true });
    this.m.onOutput = (s) => this.write(s);
    this.lines = [];
    this.tail = "";
    this.typed = "";
    this.screen = null;
    this.ready();
    this.changed();
  }
  dispose() {
    this.dead = true;
    clearTimeout(this.timer);
    this.gen = null;
    this.listeners.clear();
  }

  write(s: string) {
    const parts = (this.tail + s).split("\n");
    this.tail = parts.pop()!;
    for (const p of parts) this.lines.push(p.replace(/\r$/, "").replace(/^.*\r/, ""));
    this.tail = this.tail.replace(/^.*\r(?=.)/, "");
    if (this.lines.length > MAX_LINES) this.lines.splice(0, this.lines.length - MAX_LINES);
  }

  private ready() {
    this.mode = "prompt";
    this.typed = "";
    this.m.settle();
    const ended = this.m.shell.myJobs().filter((j) => j.state !== "Running" && j.state !== "Stopped");
    if (ended.length) {
      if (this.tail) this.write("\n");
      for (const j of ended) this.write(jobLine(j, this.m.shell.myJobs()));
      this.m.jobs = this.m.jobs.filter((j) => !ended.includes(j));
    }
    // As in Bash, the prompt follows output that has no newline at its end.
    this.tail += `\x1b[1;32m${prompt(this.m, this.m.shell.cwd, this.m.shell.cred).replace(/:(.*)([$#]) $/, "\x1b[0m:\x1b[1;34m$1\x1b[0m$2 ")}`;
  }

  /** The user pressed Enter. */
  enter(text: string) {
    if (this.mode === "input" || this.mode === "secret") {
      this.write(this.mode === "secret" ? "\n" : `${text}\n`);
      this.mode = "busy";
      this.pump(text);
      return;
    }
    if (this.mode !== "prompt" && this.mode !== "more") return;
    this.write(`${text}\n`);
    let cmd = this.typed ? `${this.typed}\n${text}` : text;
    if (!this.typed) {
      const e = this.expand(cmd);
      if (e === null) return this.finish();
      if (e !== cmd) this.write(`${(cmd = e)}\n`);
    }
    if (cmd.trim() && isIncomplete(cmd)) {
      this.typed = cmd;
      this.mode = "more";
      this.tail = "> ";
      this.changed();
      this.next();
      return;
    }
    this.start(cmd);
  }

  /** Types a command for the user, for example from a "Run" button. */
  type(text: string) {
    this.queue.push(...text.replace(/\n$/, "").split("\n"));
    if (!this.gen) this.next();
  }
  private next() {
    if (!this.queue.length || this.dead) return;
    if (["prompt", "more", "input", "secret"].includes(this.mode)) this.enter(this.queue.shift()!);
  }

  private start(cmd: string) {
    if (cmd.trim() && this.m.history[this.m.history.length - 1] !== cmd && !/^\s/.test(cmd)) this.m.history.push(cmd);
    this.current = cmd;
    this.typed = "";
    if (!cmd.trim()) return this.finish();
    if (/^\s*(exit|logout)\b/.test(cmd)) {
      this.write("(This practice terminal stays open. In a real terminal this command closes the window.)\n");
      return this.finish();
    }
    this.m.steps = 0;
    this.mode = "busy";
    this.gen = this.m.shell.run(cmd);
    this.pump(null);
  }
  private finish() {
    this.gen = null;
    this.screen = null;
    const cmd = this.current;
    this.current = "";
    this.ready();
    this.changed();
    if (cmd.trim()) this.onDone(cmd);
    this.next();
  }

  private pump(answer: string | null) {
    const { gen } = this;
    if (!gen) return;
    const until = performance.now() + SLICE;
    try {
      for (;;) {
        const s = gen.next(answer);
        answer = null;
        if (s.done) return this.finish();
        const e = s.value;
        if (e.t === "clear") {
          this.lines = [];
          this.tail = "";
        } else if (e.t === "tick") {
          if (performance.now() > until) return this.later(0);
        } else if (e.t === "sleep") {
          this.wakes = performance.now() + e.ms;
          return this.later(Math.min(e.ms, 2 ** 31 - 1));
        } else if (e.t === "line") {
          this.mode = e.silent ? "secret" : "input";
          this.changed();
          this.next();
          return;
        } else if (e.t === "edit" || e.t === "page") {
          this.mode = e.t;
          this.screen = e;
          this.changed();
          return;
        }
      }
    } catch (e) {
      this.write(e instanceof RangeError ? "\nStopped: the script calls itself without end.\n" : e instanceof StopErr ? `\nStopped: ${e.message}.\n` : `\nThe practice terminal could not run this: ${(e as Error).message}\n`);
      this.m.shell.status = 130;
      this.finish();
    }
  }
  private later(ms: number) {
    this.mode = "busy";
    this.changed();
    this.timer = setTimeout(() => this.pump(null), ms);
  }

  /** Leaves nano, vim or less. */
  close() {
    if (!this.screen) return;
    this.screen = null;
    this.mode = "busy";
    this.pump(null);
  }

  /* Control keys */

  private abort() {
    clearTimeout(this.timer);
    const g = this.gen;
    this.gen = null;
    this.queue = [];
    try {
      g?.throw(new StopErr("^C"));
    } catch {
      /* the command ends here */
    }
    this.m.silent = false;
  }
  /** Ctrl+C. `typing` is the unfinished line. */
  interrupt(typing = "") {
    this.write(`${typing}^C\n`);
    this.abort();
    this.m.shell.status = 130;
    this.current = "";
    this.typed = "";
    this.finish();
  }
  /** Ctrl+D: end of input. */
  endOfFile() {
    if (this.mode === "input" || this.mode === "secret") {
      this.mode = "busy";
      this.pump(null);
    } else if (this.mode === "prompt") {
      this.write("exit\n(This practice terminal stays open. In a real terminal Ctrl+D closes the window.)\n");
      this.finish();
    } else if (this.mode === "more") {
      this.write(`\nbash: syntax error: unexpected end of file\n`);
      this.finish();
    }
  }
  /** Ctrl+Z stops a running `sleep` and makes it a job. */
  suspend() {
    if (this.mode !== "busy") return;
    const cmd = this.current.trim();
    const fg = /^fg\b/.test(cmd) ? this.m.jobs.find((j) => j.state === "Running") : undefined;
    if (!/^sleep\s/.test(cmd) && !fg) return;
    const left = Math.max(0, this.wakes - performance.now());
    this.write("^Z\n");
    this.abort();
    const job = fg ?? { id: Math.max(0, ...this.m.shell.myJobs().map((j) => j.id)) + 1, pid: this.m.pid++, owner: this.m.shell.owner, text: cmd, ends: 0, state: "Stopped" as const, status: 0 };
    job.state = "Stopped";
    job.left = left;
    if (!fg) this.m.jobs.push(job);
    this.write(jobLine(job, this.m.shell.myJobs()));
    this.m.shell.status = 148;
    this.finish();
  }
  /** Ctrl+L */
  clear() {
    this.lines = [];
    this.changed();
  }

  /** !!, !$, !5, !ls outside single quotes. Null when the event does not exist. */
  private expand(cmd: string): string | null {
    const h = this.m.history;
    let bad = "";
    const out = cmd.replace(/'[^']*'|\\.|(^|[^$[{\w])!(!|\$|-?\d+|[A-Za-z]\w*)/g, (all, pre: string | undefined, e: string | undefined) => {
      if (e === undefined) return all;
      const hit = e === "!" || e === "$" ? h[h.length - 1] : /^-/.test(e) ? h[h.length + Number(e)] : /^\d/.test(e) ? h[Number(e) - 1] : [...h].reverse().find((x) => x.startsWith(e));
      if (hit === undefined) bad ||= `!${e}`;
      return `${pre}${e === "$" ? (hit ?? "").trim().split(/\s+/).pop() : hit}`;
    });
    if (bad) {
      this.write(`bash: ${bad}: event not found\n`);
      return null;
    }
    return out;
  }

  /** Tab: the completed line, and the candidates when there are several. */
  complete(line: string, caret: number): { line: string; caret: number; list: string[] } {
    const head = line.slice(0, caret);
    const m = head.match(/(?:^|[\s;|&(<>=])((?:\\.|"[^"]*$|'[^']*$|[^\s;|&()<>="'\\])*)$/);
    const word = m?.[1] ?? "";
    const quote = /^["']/.test(word) ? word[0] : "";
    const bare = (quote ? word.slice(1) : word).replace(/\\(.)/g, "$1");
    const before = head.slice(0, head.length - word.length);
    const { shell: sh, fs } = this.m;
    const first = /(^|[;|&(]|\b(then|do|else|sudo|time|if|while|until)\s)\s*$/.test(before);
    let found: string[];
    let stem = bare;
    if (bare.startsWith("$")) {
      found = [...sh.vars.keys()].filter((v) => v.startsWith(bare.slice(1)) && !/^(PIPESTATUS|_)$/.test(v)).map((v) => `$${v}`);
    } else if (first && !bare.includes("/")) {
      const all = new Set([...BUILTINS.keys(), ...this.m.programs.keys(), ...sh.aliases.keys(), ...sh.funcs.keys()]);
      found = [...all].filter((c) => c.startsWith(bare));
    } else {
      const cut = bare.lastIndexOf("/") + 1;
      const dir = bare.slice(0, cut).replace(/^~(?=\/)/, sh.get("HOME") ?? "~") || ".";
      stem = bare.slice(cut);
      const node = fs.peek(dir, sh.cwd, sh.cred);
      const only = /(^|[;|&]\s*)(cd|rmdir)\s+$/.test(before);
      found = [];
      if (node?.type === "dir" && fs.can(node, "r", sh.cred))
        for (const n of node.entries.keys()) {
          if (!n.startsWith(stem) || (n.startsWith(".") && !stem.startsWith("."))) continue;
          const isDir = fs.peek(`${dir}/${n}`, sh.cwd, sh.cred)?.type === "dir";
          if (!only || isDir) found.push(isDir ? `${n}/` : n);
        }
      if (word === "~") found = ["~/"];
    }
    found = [...new Set(found)].sort();
    if (!found.length) return { line, caret, list: [] };
    let common = found[0];
    for (const f of found) while (!f.startsWith(common)) common = common.slice(0, -1);
    const kept = bare.slice(0, bare.length - stem.length);
    let text = kept + common;
    if (!quote && !bare.startsWith("$")) text = text.replace(/[ ()&;|<>"'\\$*?!#]/g, "\\$&");
    if (found.length === 1 && !common.endsWith("/")) text += `${quote} `;
    const next = before + quote + text;
    return { line: next + line.slice(caret), caret: next.length, list: found.length > 1 && common === stem ? found : [] };
  }
  /** Shows the candidates and a new prompt. */
  showList(typing: string, list: string[]) {
    const { tail } = this;
    const width = Math.max(...list.map((l) => l.length)) + 2;
    const cols = Math.max(1, Math.floor(80 / width));
    const rows = Math.ceil(list.length / cols);
    this.write(`${typing}\n`);
    for (let r = 0; r < rows; r++) this.write(`${Array.from({ length: cols }, (_, c) => (list[c * rows + r] ?? "").padEnd(width)).join("").trimEnd()}\n`);
    this.tail = tail;
    this.changed();
  }
}
