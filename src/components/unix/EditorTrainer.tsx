// Practice Vim and Nano on small missions. Nothing can break here.
import { useMemo, useState } from "react";
import { CheckCircle2, Circle, RotateCcw } from "lucide-react";
import { Vim } from "../../lib/shell/vim";
import { useStored } from "../../lib/storage";
import { InlineMd } from "../common/Markdown";
import { Reveal } from "../common/Reveal";
import { VizButton, VizFrame } from "../ds-visualizers/VizKit";
import { NanoScreen } from "./NanoScreen";
import { VimScreen } from "./VimScreen";

interface Mission {
  id: string;
  title: string;
  goal: string;
  text: string;
  want: string;
  vim: string;
  nano: string;
}
const MISSIONS: Mission[] = [
  { id: "write", title: "Write and save", goal: "Write one line: `Backup done`. Save the file and quit.", text: "", want: "Backup done\n", vim: "`i`, type the text, `Esc`, `:wq`, `Enter`", nano: "type the text, `Ctrl + O`, `Enter`, `Ctrl + X`" },
  { id: "fix", title: "Correct a word", goal: "The port is wrong. Change `8080` to `2222`. Save and quit.", text: "host=lab.example\nport=8080\nuser=student\n", want: "host=lab.example\nport=2222\nuser=student\n", vim: "`/8080` `Enter` moves to the number, `cw2222` replaces the word, `Esc`, `:wq`", nano: "`Ctrl + W`, `8080`, `Enter` moves to the number; delete it, type `2222`, then save and exit" },
  { id: "line", title: "Delete and move lines", goal: "Delete the line `REMOVE ME` and move `Step 1` to the top. Save and quit.", text: "Step 2: unpack\nREMOVE ME\nStep 1: download\nStep 3: install\n", want: "Step 1: download\nStep 2: unpack\nStep 3: install\n", vim: "on `REMOVE ME`: `dd`; on `Step 1`: `dd`, go to the first line with `gg`, then `P` (before the line); `:wq`", nano: "`Ctrl + K` cuts a line; go to the top and press `Ctrl + U`; save and exit" },
  { id: "replace", title: "Replace everywhere", goal: "Replace every `cat` with `dog`. Save and quit.", text: "cat one\nbig cat and small cat\nno animal here\ncat two\n", want: "dog one\nbig dog and small dog\nno animal here\ndog two\n", vim: "`:%s/cat/dog/g`, `Enter`, `:wq`", nano: "`Ctrl + \\`, `cat`, `Enter`, `dog`, `Enter`, `A` for all; save and exit" },
];

const VIM_KEYS: [string, string][] = [
  ["i  a  o", "insert before / after the cursor / on a new line"],
  ["Esc", "back to Normal mode"],
  [":w  :q  :wq", "save / quit / save and quit"],
  [":q!", "quit without saving"],
  ["h j k l", "left, down, up, right (arrow keys work too)"],
  ["gg  G  3G", "first line / last line / line 3"],
  ["dd  yy  p", "delete a line / copy a line / paste"],
  ["x  cw  u", "delete a character / change a word / undo"],
  ["/text  n", "search / next match"],
  [":set nu", "show line numbers"],
];
const NANO_KEYS: [string, string][] = [
  ["Ctrl + O, Enter", "save"],
  ["Ctrl + X", "exit (asks Y or N when there are changes)"],
  ["Ctrl + W", "search (on Windows, click “Where Is”: the browser closes the tab with this key)"],
  ["Ctrl + K", "cut the line"],
  ["Ctrl + U", "paste"],
  ["Ctrl + \\", "replace"],
  ["Ctrl + C", "show the position, or cancel a question"],
  ["Alt + U", "undo"],
];

export function EditorTrainer() {
  const [app, setApp] = useState<"vim" | "nano">("vim");
  const [n, setN] = useState(0);
  const [round, setRound] = useState(0);
  const [saved, setSaved] = useState<string | null>(null);
  const [exited, setExited] = useState(false);
  const [mode, setMode] = useState("normal");
  const [done, setDone] = useStored<Record<string, boolean>>("editorMissions", {});
  const m = MISSIONS[n];
  const key = `${app}-${m.id}`;
  const again = (f?: () => void) => {
    f?.();
    setSaved(null);
    setExited(false);
    setMode("normal");
    setRound((r) => r + 1);
  };
  const save = (t: string) => {
    setSaved(t);
    return null;
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const vim = useMemo(() => new Vim({ name: "practice.txt", text: m.text, isNew: !m.text, save }), [m, round, app]);
  const ok = saved?.trimEnd() === m.want.trimEnd();
  const leave = () => {
    setExited(true);
    if (ok || vim.text.trimEnd() === m.want.trimEnd()) setDone((d) => ({ ...d, [key]: true }));
  };
  const MODE: Record<string, string> = { normal: "Normal mode: keys are commands", insert: "Insert mode: keys write text", visual: "Visual mode: moving selects text", vline: "Visual mode: moving selects lines", cmd: "Command line: finish with Enter", search: "Search: finish with Enter", replace: "Replace mode: keys overwrite", confirm: "Answer y or n" };
  return (
    <VizFrame
      title="Editor trainer"
      subtitle="Real key bindings on a practice file. Click into the editor first."
      controls={
        <>
          {(["vim", "nano"] as const).map((a) => (
            <VizButton key={a} variant={app === a ? "primary" : "secondary"} onClick={() => again(() => setApp(a))}>
              {a === "vim" ? "Vim" : "Nano"}
            </VizButton>
          ))}
          <VizButton variant="ghost" onClick={() => again()}>
            <RotateCcw size={15} /> Start again
          </VizButton>
        </>
      }
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_18rem]">
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap gap-2">
            {MISSIONS.map((x, i) => (
              <button key={x.id} type="button" onClick={() => again(() => setN(i))} className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-sm ${i === n ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40" : "border-slate-300 dark:border-slate-700"}`}>
                {done[`${app}-${x.id}`] ? <CheckCircle2 size={14} className="text-emerald-500" aria-label="Done" /> : <Circle size={14} className="text-slate-400" aria-label="Not done" />} {x.title}
              </button>
            ))}
          </div>
          <p className="text-lg">
            <b>Mission:</b> <InlineMd text={m.goal} />
          </p>
          {app === "vim" && !exited && (
            <p role="status" className={`rounded-lg px-3 py-1.5 font-semibold ${mode === "insert" ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100" : mode === "normal" ? "bg-sky-100 text-sky-900 dark:bg-sky-900/40 dark:text-sky-100" : "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100"}`}>
              {MODE[mode]}
            </p>
          )}
          <div className="overflow-hidden rounded-xl border border-slate-700">
            {exited ? (
              <div className="flex min-h-48 flex-col items-start justify-center gap-3 bg-slate-950 p-5 font-mono text-slate-100">
                <pre className="whitespace-pre-wrap">
                  <span className="text-emerald-400">$ </span>cat practice.txt{"\n"}
                  {saved ?? m.text}
                </pre>
                <p className={`font-sans font-medium ${ok ? "text-emerald-300" : "text-amber-300"}`}>{ok ? "Mission complete." : saved === null ? "You left without saving. The file did not change." : "Saved, but the text is not as the mission asks."}</p>
                <VizButton onClick={() => (ok && n < MISSIONS.length - 1 ? again(() => setN(n + 1)) : again())}>{ok && n < MISSIONS.length - 1 ? "Next mission" : "Try again"}</VizButton>
              </div>
            ) : app === "vim" ? (
              <VimScreen key={`${key}${round}`} vim={vim} rows={9} autoFocus={round > 0} onChange={() => setMode(vim.mode)} onExit={leave} />
            ) : (
              <NanoScreen key={`${key}${round}`} name="practice.txt" text={m.text} isNew={!m.text} rows={8} autoFocus={round > 0} save={save} onExit={leave} />
            )}
          </div>
          <Reveal label="Reveal one way to do it" tone="hint">
            <InlineMd text={m[app]} />
          </Reveal>
        </div>
        <div>
          <h4 className="mb-2 font-semibold">{app === "vim" ? "Vim" : "Nano"} keys</h4>
          <dl className="space-y-1.5 text-sm">
            {(app === "vim" ? VIM_KEYS : NANO_KEYS).map(([k, d]) => (
              <div key={k}>
                <dt className="font-mono font-semibold whitespace-pre">{k}</dt>
                <dd className="text-slate-600 dark:text-slate-400">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </VizFrame>
  );
}
