// The practice computer: creates it, runs commands without a screen, compares
// results for grading, and saves the student's files.
import "./builtins";
import { Buf, Machine, Shell, StopErr, type Event, type Gen, type Stream } from "./shell";
import { prompt, setup } from "./system";
import type { Inode } from "./vfs";

export { Machine, Shell, StopErr, prompt };
export type { Event, Gen, Stream };
export { isIncomplete } from "./parse";
export { modeString, applyMode, typeLetter, type Inode } from "./vfs";

const HOME = "/home/student";
export const ROOT = { uid: 0, gid: 0, groups: [0] };

export interface CreateOptions {
  now?: () => number;
  manual?: (name: string) => string | null;
  /** Commands that prepare the files of an exercise. */
  setup?: string;
  /** Loads ~/.bashrc, as a new terminal does. */
  interactive?: boolean;
  limit?: number;
}

export function createMachine(o: CreateOptions = {}): Machine {
  const m = new Machine({ now: o.now, limit: o.limit });
  if (o.manual) m.manual = o.manual;
  m.shell = new Shell(m);
  setup(m);
  if (o.setup) {
    const r = run(m, o.setup);
    if (r.err || r.stopped) throw new Error(`Setup failed: ${r.err || r.stopped}\n${o.setup}`);
    m.shell.cwd = m.shell.get("PWD")!;
    m.shell.status = 0;
  }
  if (o.interactive) {
    m.shell.interactive = true;
    run(m, `source ${HOME}/.bashrc`);
  }
  m.history = [];
  return m;
}

/** Collects output in the order it was written. */
class Tap implements Stream {
  constructor(
    public tty: boolean,
    private sink: (s: string) => void,
    private src?: Stream,
  ) {}
  private size = 0;
  write(s: string) {
    this.size += s.length;
    if (this.size > 1_000_000) throw new StopErr("too much output");
    this.sink(s);
  }
  line(): Gen<string | null> {
    return this.src!.line();
  }
  rest(): Gen<string> {
    return this.src!.rest();
  }
}

export interface RunOptions {
  /** Lines typed while the command runs. */
  input?: string[];
  /** Behave as on a terminal: prompts, columns and typed text appear. */
  tty?: boolean;
  onEvent?: (e: Event) => string | null | undefined;
  onOutput?: (s: string) => void;
}
export interface RunResult {
  out: string;
  err: string;
  /** Everything in order, as on the screen. */
  all: string;
  status: number;
  /** Set when the run had to be stopped, for example in an endless loop. */
  stopped?: string;
}

const BUDGET = 60_000;

/** Runs commands to the end in the machine's shell. */
export function run(m: Machine, text: string, o: RunOptions = {}): RunResult {
  const r: RunResult = { out: "", err: "", all: "", status: 0 };
  const queue = [...(o.input ?? [])];
  const keys: Stream = {
    tty: true,
    write: () => {},
    *line(): Gen<string | null> {
      const s = yield { t: "line", silent: m.silent };
      return s === null || s === undefined ? null : `${s}\n`;
    },
    *rest(): Gen<string> {
      let all = "";
      for (let l = yield* this.line(); l !== null; l = yield* this.line()) all += l;
      return all;
    },
  };
  const { shell } = m;
  const saved = { fds: shell.fds, limit: m.limit, steps: m.steps };
  const tty = !!o.tty;
  shell.fds = [
    tty ? new Tap(true, () => {}, keys) : new Buf(queue.length ? `${queue.join("\n")}\n` : ""),
    new Tap(tty, (s) => {
      r.out += s;
      r.all += s;
      o.onOutput?.(s);
    }),
    new Tap(tty, (s) => {
      r.err += s;
      r.all += s;
      o.onOutput?.(s);
    }),
  ];
  m.limit = Math.min(m.limit, BUDGET);
  m.steps = 0;
  try {
    const g = shell.run(text);
    let answer: string | null | undefined;
    let ticks = 0;
    for (let s = g.next(); !s.done; s = g.next(answer)) {
      const e = s.value;
      answer = o.onEvent?.(e);
      if (answer !== undefined) continue;
      answer = null;
      if (e.t === "line") {
        answer = queue.shift() ?? null;
        if (answer !== null) {
          const typed = e.silent ? "\n" : `${answer}\n`;
          r.all += typed;
          o.onOutput?.(typed);
        }
      } else if (e.t === "sleep") m.skew += e.ms;
      else if (e.t === "page") {
        r.out += e.text;
        r.all += e.text;
      } else if (e.t === "tick" && ++ticks > 5000) throw new StopErr("it runs without end");
    }
  } catch (e) {
    if (e instanceof RangeError) r.stopped = "it calls itself without end";
    else if (e instanceof StopErr) r.stopped = e.message;
    else throw e;
  } finally {
    shell.fds = saved.fds;
    m.limit = saved.limit;
    m.steps = saved.steps;
  }
  r.status = shell.status;
  return r;
}

/* Comparing two machines */

type Flat = Map<string, { type: string; mode: number; owner: string; text: string; id: Inode }>;
const SKIP = /^\/(proc|dev|usr|sys)(\/|$)|^\/home\/\w+\/\.(bash_history|viminfo|lesshst)$/;

export function flatten(m: Machine, from = "/"): Flat {
  const out: Flat = new Map();
  const go = (n: Inode, p: string) => {
    if (SKIP.test(p)) return;
    out.set(p, { type: n.type, mode: n.mode, owner: `${m.user(n.uid)?.name ?? n.uid}:${m.groupName(n.gid)}`, text: n.type === "link" ? n.target : n.content, id: n });
    for (const [k, v] of n.entries) go(v, p === "/" ? `/${k}` : `${p}/${k}`);
  };
  const start = m.fs.peek(from, "/", ROOT);
  if (start) go(start, from);
  return out;
}

const nice = (p: string) => p.replace(HOME, "~");

/** First difference between the student's files and the expected files, in plain words. */
export function compareFiles(want: Machine, got: Machine): string | null {
  const a = flatten(want);
  const b = flatten(got);
  for (const [p, x] of a) {
    const y = b.get(p);
    const what = x.type === "dir" ? "directory" : x.type === "link" ? "symbolic link" : "file";
    if (!y) return `The ${what} ${nice(p)} is missing.`;
    if (x.type !== y.type) return `${nice(p)} should be a ${what}.`;
    if (x.text !== y.text) return x.type === "link" ? `${nice(p)} points to ${y.text}, not to ${x.text}.` : `${nice(p)} does not have the expected content.`;
    if (x.mode !== y.mode && x.type !== "link") return `${nice(p)} has mode ${y.mode.toString(8)}, not ${x.mode.toString(8)}.`;
    if (x.owner !== y.owner) return `${nice(p)} belongs to ${y.owner}, not to ${x.owner}.`;
  }
  for (const [p, y] of b) if (!a.has(p)) return `${nice(p)} should not exist (${y.type === "dir" ? "directory" : "file"}).`;
  // Hard links: names that share one inode must share it in both.
  const groups = (f: Flat) => {
    const by = new Map<Inode, string[]>();
    for (const [p, x] of f) if (x.type === "file") by.set(x.id, [...(by.get(x.id) ?? []), p]);
    return [...by.values()].filter((l) => l.length > 1).map((l) => l.sort().join(" ")).sort();
  };
  const [ga, gb] = [groups(a), groups(b)];
  if (ga.join("\n") !== gb.join("\n")) {
    const g = ga.find((x) => !gb.includes(x));
    return g ? `${g.split(" ").map(nice).join(" and ")} should be hard links to the same file.` : `${gb.find((x) => !ga.includes(x))!.split(" ").map(nice).join(" and ")} should be separate files.`;
  }
  return null;
}

/* Saving */

interface Saved {
  v: 1;
  files: [path: string, type: string, mode: number, uid: number, gid: number, mtime: number, text: string, same?: string][];
}

/** The home directory as text for localStorage. */
export function exportHome(m: Machine): string {
  const seen = new Map<Inode, string>();
  const files: Saved["files"] = [];
  for (const [p, x] of flatten(m, HOME)) {
    if (p === HOME) continue;
    const same = seen.get(x.id);
    seen.set(x.id, p);
    files.push([p.slice(HOME.length + 1), x.type, x.mode, x.id.uid, x.id.gid, x.id.mtime, same ? "" : x.text, same?.slice(HOME.length + 1)]);
  }
  return JSON.stringify({ v: 1, files } satisfies Saved);
}

export function importHome(m: Machine, json: string): boolean {
  let s: Saved;
  try {
    s = JSON.parse(json);
    if (s.v !== 1 || !Array.isArray(s.files)) return false;
  } catch {
    return false;
  }
  const home = m.fs.get(HOME, "/", ROOT);
  const backup = new Map(home.entries);
  home.entries.clear();
  try {
    for (const [p, type, mode, uid, gid, mtime, text, same] of s.files) {
      const f = m.fs.find(`${HOME}/${p}`, "/", ROOT, false);
      const n = same ? m.fs.get(`${HOME}/${same}`, "/", ROOT, false) : m.fs.make(type as Inode["type"], mode, { uid, gid, groups: [] });
      if (same) n.nlink++;
      else if (type === "link") n.target = text;
      else n.content = text;
      m.fs.link(f.parent, f.name, n, ROOT);
      n.mtime = mtime;
    }
    // Adding entries touched the directories: put their times back.
    for (const [p, type, , , , mtime] of s.files) if (type === "dir") m.fs.get(`${HOME}/${p}`, "/", ROOT).mtime = mtime;
    return true;
  } catch {
    home.entries.clear();
    for (const [k, v] of backup) home.entries.set(k, v);
    return false;
  }
}
