// Layers of the system, the directory tree with paths, and links with inodes.
import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Cpu, FileText, Folder, FolderOpen, HardDrive, Link2, RotateCcw, SquareTerminal, Terminal as TerminalIcon, User, XCircle } from "lucide-react";
import { createMachine, run, type Inode } from "../../lib/shell";
import { normalize } from "../../lib/shell/vfs";
import { InlineMd } from "../common/Markdown";
import { Reveal } from "../common/Reveal";
import { StepControls, VizButton, VizFrame, VizNarration, cellTone, useStepper } from "../ds-visualizers/VizKit";
import { Output } from "./Ansi";

/* Layers */

const LAYERS = [
  { id: "user", name: "User", note: "you, at the keyboard", icon: User, space: "" },
  { id: "terminal", name: "Terminal", note: "the window: shows text, sends keys", icon: SquareTerminal, space: "User space" },
  { id: "shell", name: "Shell (Bash)", note: "reads the command, starts programs", icon: TerminalIcon, space: "User space" },
  { id: "program", name: "Programs", note: "ls, cat, grep, your scripts", icon: FileText, space: "User space" },
  { id: "kernel", name: "Kernel (Linux)", note: "processes, memory, files, devices, permissions", icon: Cpu, space: "Kernel space" },
  { id: "hardware", name: "Hardware", note: "processor, memory, disk, screen, network", icon: HardDrive, space: "Hardware" },
] as const;
type LayerId = (typeof LAYERS)[number]["id"];
const FLOWS: { label: string; steps: [LayerId, string][] }[] = [
  {
    label: "List a directory: ls",
    steps: [
      ["user", "You type `ls` and press Enter."],
      ["terminal", "The terminal sends the characters to the shell. It does not understand the command."],
      ["shell", "Bash splits the line into words, finds the program `/usr/bin/ls` with `PATH`, and asks the kernel for a new process."],
      ["kernel", "**System call**: the kernel creates the process and loads `ls` into memory."],
      ["program", "`ls` runs. It needs the names in the current directory, but it may not read the disk by itself."],
      ["kernel", "**System call**: the kernel checks your permissions and asks the disk driver for the directory."],
      ["hardware", "The disk delivers the data."],
      ["program", "`ls` sorts the names and writes them to its standard output."],
      ["terminal", "The terminal shows the text. `ls` ends, Bash prints a new prompt."],
    ],
  },
  {
    label: "Read a protected file: cat /etc/shadow",
    steps: [
      ["user", "You type `cat /etc/shadow`."],
      ["shell", "Bash starts the program `cat` with one argument."],
      ["program", "`cat` asks to open the file."],
      ["kernel", "**System call**: the kernel compares the owner and the mode of the file with your user. You have no read permission, so it refuses. The disk is not read."],
      ["program", "`cat` gets the error and writes `Permission denied` to standard error."],
      ["terminal", "You see the message. The kernel made the decision, not `cat` and not Bash."],
    ],
  },
  {
    label: "Change directory: cd /etc",
    steps: [
      ["user", "You type `cd /etc`."],
      ["shell", "`cd` is a **builtin**: Bash does it itself. No new program starts, because a child process could change only its own directory."],
      ["kernel", "**System call**: the kernel checks the directory and remembers the new current directory of the Bash process."],
      ["shell", "Bash prints the new prompt with `/etc` in it."],
    ],
  },
  {
    label: "Save output: date > today.txt",
    steps: [
      ["user", "You type `date > today.txt`."],
      ["shell", "Bash sees `>`. **Before** it starts the program, it opens `today.txt` and connects standard output to the file."],
      ["program", "`date` writes one line to its standard output. It does not know that this is a file."],
      ["kernel", "**System call**: the kernel receives the text and stores it in the file."],
      ["hardware", "The data goes to the disk."],
      ["terminal", "Nothing appears except a new prompt: the text went to the file."],
    ],
  },
];

export function LayersVisual() {
  const [n, setN] = useState(0);
  const s = useStepper(FLOWS[n].steps, 3500);
  const [at, text] = s.frame;
  return (
    <VizFrame
      title="From your keyboard to the hardware"
      subtitle="Programs never touch the hardware. They ask the kernel with system calls."
      controls={
        <>
          {FLOWS.map((f, i) => (
            <VizButton key={f.label} variant={i === n ? "primary" : "secondary"} onClick={() => setN(i)}>
              {f.label}
            </VizButton>
          ))}
        </>
      }
      footer={<StepControls {...s} />}
    >
      <div className="mx-auto max-w-3xl space-y-2">
        {LAYERS.map((l, i) => {
          const Icon = l.icon;
          const border = l.id === "kernel";
          return (
            <div key={l.id}>
              {border && (
                <div className="my-3 flex items-center gap-3 text-xs font-semibold tracking-wide text-rose-600 uppercase dark:text-rose-400">
                  <span className="h-px flex-1 bg-rose-400" /> system calls <span className="h-px flex-1 bg-rose-400" />
                </div>
              )}
              <div className={`flex items-center gap-3 rounded-xl border-2 px-4 py-2.5 transition ${l.id === at ? cellTone.active : cellTone.filled}`}>
                <Icon size={22} className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{l.name}</div>
                  <div className="text-sm opacity-75">{l.note}</div>
                </div>
                {l.space && LAYERS[i - 1]?.space !== l.space && <span className="hidden shrink-0 text-xs opacity-70 sm:inline">{l.space}</span>}
              </div>
            </div>
          );
        })}
      </div>
      <VizNarration>
        <span className="text-base" role="status">
          <b>{s.index + 1}.</b> <InlineMd text={text} />
        </span>
      </VizNarration>
    </VizFrame>
  );
}

/* Tree and paths */

interface Dir {
  name: string;
  path: string;
  dir: boolean;
  children: Dir[];
}
const PATHS = ["/etc/", "/etc/hosts", "/home/", "/home/sara/", "/home/sara/notes.txt", "/home/student/", "/home/student/Documents/", "/home/student/Documents/cv.txt", "/home/student/project/", "/home/student/project/docs/", "/home/student/project/docs/guide.txt", "/home/student/project/src/", "/home/student/project/src/main.sh", "/tmp/", "/usr/", "/usr/bin/", "/usr/bin/ls", "/var/", "/var/log/", "/var/log/syslog"];
const ROLES: Record<string, string> = { "/": "root: the start of every path", "/etc": "settings of the system", "/home": "home directories of the users", "/home/student": "your home directory, also written ~", "/tmp": "temporary files of everybody", "/usr/bin": "programs", "/var/log": "log files" };
const TREE: Dir = (() => {
  const root: Dir = { name: "/", path: "/", dir: true, children: [] };
  for (const p of PATHS) {
    const parts = p.split("/").filter(Boolean);
    let at = root;
    parts.forEach((name, i) => {
      let c = at.children.find((x) => x.name === name);
      if (!c) at.children.push((c = { name, path: `/${parts.slice(0, i + 1).join("/")}`, dir: i < parts.length - 1 || p.endsWith("/"), children: [] }));
      at = c;
    });
  }
  return root;
})();
const relative = (from: string, to: string) => {
  const a = from.split("/").filter(Boolean);
  const b = to.split("/").filter(Boolean);
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return [...a.slice(i).map(() => ".."), ...b.slice(i)].join("/") || ".";
};

export function TreeVisual() {
  const [cwd, setCwd] = useState("/home/student/project/src");
  const [target, setTarget] = useState("/home/student/Documents/cv.txt");
  const [pick, setPick] = useState<"cwd" | "target">("target");
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState<string | null>(null);
  const choose = (d: Dir) => {
    setChecked(null);
    setTyped("");
    if (pick === "cwd" && d.dir) setCwd(d.path);
    else if (pick === "target") setTarget(d.path);
  };
  const rel = relative(cwd, target);
  const ups = rel.split("/").filter((x) => x === "..").length;
  const reached = checked === null ? "" : normalize(checked.replace(/^~(?=\/|$)/, "/home/student"), cwd);
  const good = checked !== null && !!checked.trim() && reached === target;
  const row = (d: Dir, depth: number): React.ReactNode => {
    const here = d.path === cwd;
    const goal = d.path === target;
    const Icon = d.dir ? (cwd === d.path || cwd.startsWith(d.path === "/" ? "/" : `${d.path}/`) ? FolderOpen : Folder) : FileText;
    return (
      <div key={d.path}>
        <button
          type="button"
          onClick={() => choose(d)}
          disabled={pick === "cwd" && !d.dir}
          className={`flex w-full items-center gap-2 rounded-lg border px-2 py-1 text-left font-mono text-sm ${here ? cellTone.accent : goal ? cellTone.found : "border-transparent hover:bg-slate-100 disabled:opacity-50 disabled:hover:bg-transparent dark:hover:bg-slate-800"}`}
          style={{ marginLeft: `${depth * 1.25}rem`, width: `calc(100% - ${depth * 1.25}rem)` }}
        >
          <Icon size={16} className={`shrink-0 ${d.dir ? "text-amber-500" : "text-slate-400"}`} />
          <span>{d.name}</span>
          {here && <span className="font-sans text-xs font-semibold">you are here</span>}
          {goal && <span className="font-sans text-xs font-semibold">target</span>}
          {ROLES[d.path] && !here && !goal && <span className="ml-auto hidden truncate font-sans text-xs text-slate-400 sm:inline">{ROLES[d.path]}</span>}
        </button>
        {d.children.map((c) => row(c, depth + 1))}
      </div>
    );
  };
  return (
    <VizFrame
      title="One tree, two kinds of paths"
      subtitle="An absolute path starts at /. A relative path starts where you stand."
      controls={
        <>
          <span className="text-sm">A click in the tree sets</span>
          <VizButton variant={pick === "cwd" ? "primary" : "secondary"} onClick={() => setPick("cwd")}>
            where I stand
          </VizButton>
          <VizButton variant={pick === "target" ? "primary" : "secondary"} onClick={() => setPick("target")}>
            the target
          </VizButton>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="min-w-0">{row(TREE, 0)}</div>
        <div className="min-w-0 space-y-4">
          <div className="rounded-xl bg-slate-950 p-4 text-slate-100">
            <Output text={`$ pwd\n${cwd}`} />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setChecked(typed);
            }}
            className="space-y-2"
          >
            <label className="block font-medium" htmlFor="tree-path">
              Which path leads from here to <code className="font-mono">{target}</code>?
            </label>
            <div className="flex gap-2">
              <input
                id="tree-path"
                value={typed}
                onChange={(e) => (setTyped(e.target.value), setChecked(null))}
                onKeyDown={(e) => e.stopPropagation()}
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder="absolute or relative"
                className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-950"
              />
              <button type="submit" className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500">
                Check
              </button>
            </div>
            {checked !== null && (
              <p role="status" className={`flex items-start gap-1.5 text-sm font-medium ${good ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}>
                {good ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <XCircle size={16} className="mt-0.5 shrink-0" />}
                {good ? `Right. This is ${/^[/]/.test(checked) ? "an absolute path" : /^~/.test(checked) ? "a path from your home directory" : "a relative path"}.` : `This path leads to ${reached}.`}
              </p>
            )}
          </form>
          <Reveal label="Reveal both paths">
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-slate-500">Absolute path, the same from everywhere</dt>
                <dd className="font-mono text-base break-all">{target}</dd>
              </div>
              <div>
                <dt className="text-slate-500">
                  Relative path from here: {ups ? `${ups} level${ups > 1 ? "s" : ""} up, then down` : "only down"}
                </dt>
                <dd className="font-mono text-base break-all">{rel}</dd>
              </div>
            </dl>
          </Reveal>
          <table className="w-full text-sm">
            <tbody>
              {[
                [".", "the current directory", cwd],
                ["..", "one level up", normalize("..", cwd)],
                ["~", "your home directory", "/home/student"],
                ["/", "the root", "/"],
              ].map(([a, b, c]) => (
                <tr key={a} className="border-b border-slate-200 dark:border-slate-700">
                  <td className="py-1.5 pr-3 font-mono font-semibold">{a}</td>
                  <td className="py-1.5 pr-3">{b}</td>
                  <td className="py-1.5 font-mono break-all text-slate-500">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </VizFrame>
  );
}

/* Links */

const ACTIONS: { cmd: string; note: string }[] = [
  { cmd: "ln report.txt hard.txt", note: "A hard link is a second name for the same inode. The link count grows to 2." },
  { cmd: "ln -s report.txt soft.txt", note: "A symbolic link is a small file of its own. It stores only the path `report.txt`." },
  { cmd: "echo 'new line' >> report.txt", note: "The data changed once. Every name that reaches this inode shows the change." },
  { cmd: "cat hard.txt", note: "The hard link reads the inode directly." },
  { cmd: "cat soft.txt", note: "The symbolic link leads to the name `report.txt`, and that name to the inode." },
  { cmd: "rm report.txt", note: "`rm` removes a name. The data disappears only when no name and no open program needs it." },
  { cmd: "echo 'version 2' > report.txt", note: "A new file with the old name gets a new inode. Which link shows the new text now?" },
];

export function LinksVisual() {
  const [round, setRound] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const m = useMemo(() => createMachine({ setup: "mkdir links; cd links; echo 'first line' > report.txt" }), [round]);
  const [log, setLog] = useState<{ cmd: string; out: string; note: string }[]>([]);
  const dir = m.fs.peek("/home/student/links", "/", m.shell.cred)!;
  const names = [...dir.entries].sort(([a], [b]) => (a === "report.txt" ? -1 : b === "report.txt" ? 1 : a.localeCompare(b)));
  const inodes = [...new Set(names.map(([, n]) => n))].filter((n) => n.type === "file");
  const tones = [cellTone.found, cellTone.accent, cellTone.active];
  const tone = (n: Inode | undefined) => (n ? tones[inodes.indexOf(n) % 3] : cellTone.danger);
  const act = (a: (typeof ACTIONS)[number]) => {
    const r = run(m, a.cmd, { tty: true });
    setLog((l) => [{ cmd: a.cmd, out: r.all, note: r.err ? "The command failed. Read the message: which name is missing, or already there?" : a.note }, ...l]);
  };
  const usable = (cmd: string) => (cmd.startsWith("ln ") ? !dir.entries.has(cmd.split(" ").pop()!) && dir.entries.has("report.txt") : cmd.startsWith("cat") ? dir.entries.has(cmd.split(" ")[1]) : cmd.startsWith("rm") || cmd.includes(">>") ? dir.entries.has("report.txt") : !dir.entries.has("report.txt"));
  return (
    <VizFrame
      title="Names, inodes and data"
      subtitle="A directory is a list of names. Each name leads to an inode, and the inode leads to the data."
      controls={
        <>
          {ACTIONS.map((a) => (
            <VizButton key={a.cmd} onClick={() => act(a)} disabled={!usable(a.cmd)}>
              <span className="font-mono">{a.cmd}</span>
            </VizButton>
          ))}
          <VizButton
            variant="ghost"
            onClick={() => {
              setLog([]);
              setRound(round + 1);
            }}
          >
            <RotateCcw size={15} /> Reset
          </VizButton>
        </>
      }
    >
      <div className="space-y-3">
        <div className="hidden grid-cols-[1fr_auto_1fr] gap-3 text-xs font-semibold tracking-wide text-slate-400 uppercase sm:grid">
          <span>Names in the directory</span>
          <span />
          <span>What the name reaches</span>
        </div>
        {names.map(([name, n]) => {
          const goal = n.type === "link" ? m.fs.peek(n.target, "/home/student/links", m.shell.cred) : n;
          return (
            <div key={name} className="grid items-center gap-2 sm:grid-cols-[1fr_auto_1fr] sm:gap-3">
              <div className={`rounded-xl border-2 px-3 py-2 font-mono ${n.type === "link" ? "border-dashed border-sky-400 bg-sky-50 dark:bg-sky-950/40" : tone(n)}`}>
                <b>{name}</b>
                <div className="text-sm opacity-80">
                  {n.type === "link" ? (
                    <>
                      <Link2 size={13} className="mr-1 inline" />
                      symbolic link, own inode {n.ino}, stores the path “{n.target}”
                    </>
                  ) : (
                    `inode ${n.ino}`
                  )}
                </div>
              </div>
              <ArrowRight className={`rotate-90 justify-self-center sm:rotate-0 ${goal ? "text-slate-400" : "text-rose-500"}`} aria-hidden />
              {goal ? (
                <div className={`rounded-xl border-2 px-3 py-2 ${tone(goal)}`}>
                  <div className="font-mono text-sm">
                    inode {goal.ino} · link count <b>{goal.nlink}</b>
                  </div>
                  <pre className="mt-1 overflow-x-auto font-mono text-sm">{goal.content}</pre>
                </div>
              ) : (
                <div className={`rounded-xl border-2 px-3 py-2 ${cellTone.danger}`}>
                  <b>Broken link.</b> There is no name “{n.target}” any more.
                </div>
              )}
            </div>
          );
        })}
        <p className="text-sm text-slate-500">Boxes with the same color and inode number are the same file.</p>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl bg-slate-950 p-4 text-slate-100">
          <Output text={`$ ls -li\n${run(m.clone(), "ls -li").out}`} />
        </div>
        <div role="status">
          {log.length ? (
            <>
              <div className="rounded-xl bg-slate-950 p-4 text-slate-100">
                <Output text={`$ ${log[0].cmd}\n${log[0].out}`} />
              </div>
              <p className="mt-2">
                <InlineMd text={log[0].note} />
              </p>
            </>
          ) : (
            <p className="text-slate-500">Run a command above. Before each click, say what will change: the names, the link count or the data?</p>
          )}
        </div>
      </div>
    </VizFrame>
  );
}
