// Free practice machine. The home directory is saved in this browser.
import { useEffect, useMemo, useRef, useState } from "react";
import { Download, FilePlus2 } from "lucide-react";
import { manualPage } from "../data/unix/manual";
import { exportHome, importHome } from "../lib/shell";
import { readStore, removeStore, writeStore } from "../lib/storage";
import { Card } from "../components/common/ui";
import { Terminal, useSession, type TerminalHandle } from "../components/unix/Terminal";

const KEY = "unixHome";
const SAMPLES: { file: string; note: string; text: string }[] = [
  { file: "students.csv", note: "id, name, program, mark", text: "101,Alice,CS,85\n102,Bilal,IT,92\n103,Noor,CS,78\n104,Omar,SE,88\n105,Huda,IT,92\n106,Lina,CS,64\n" },
  { file: "server.log", note: "log lines with INFO, WARN and ERROR", text: "2026-12-20 08:01:12 INFO service started\n2026-12-20 08:04:40 WARN disk almost full\n2026-12-20 08:05:02 ERROR cannot open backup.tar\n2026-12-20 08:09:31 INFO user sara logged in\n2026-12-20 08:15:07 ERROR connection lost\n2026-12-20 08:15:20 INFO connection restored\n" },
  { file: "cities.txt", note: "unsorted names with repetitions", text: "Jenin\nRamallah\nNablus\nJenin\nHebron\nTubas\nNablus\nJenin\n" },
  { file: "greet.sh", note: "a small script to run and change", text: '#!/usr/bin/env bash\n# Usage: ./greet.sh NAME\nname="${1:-friend}"\nprintf \'Hello, %s!\\n\' "$name"\nprintf \'Today is %s\\n\' "$(date +%A)"\n' },
];
const IDEAS = ["ls -la", "chmod +x greet.sh && ./greet.sh Alice", "cut -d, -f3 students.csv | sort | uniq -c", "grep -c ERROR server.log", "sort cities.txt | uniq -c | sort -nr", "nano notes.txt", "man grep", "history"];

export default function UnixTerminalPage() {
  const options = useMemo(() => ({ manual: manualPage }), []);
  const s = useSession(options, "free");
  const term = useRef<TerminalHandle>(null);
  const [msg, setMsg] = useState("");
  const loaded = useRef<typeof s | null>(null);
  if (loaded.current !== s) {
    loaded.current = s;
    const saved = readStore<string | null>(KEY, null);
    if (saved) importHome(s.m, saved);
  }
  useEffect(() => {
    s.onDone = () => {
      const data = exportHome(s.m);
      // Leave room for the rest of the site: localStorage holds about 5 MB.
      if (data.length < 1_500_000) writeStore(KEY, data);
      else setMsg("Your files are too large to be saved in this browser. Delete some of them.");
    };
  }, [s]);
  const add = (x: (typeof SAMPLES)[number]) => {
    if (s.mode !== "prompt") return setMsg("Finish the running command first (Ctrl+C).");
    s.m.fs.write(s.m.fs.openWrite(`/home/student/${x.file}`, "/", s.m.shell.cred, 0o022), x.text);
    s.onDone("");
    setMsg(`Created ~/${x.file}`);
    s.type(`cat ~/${x.file}`);
    term.current?.focus();
  };
  const download = () => {
    const text = s.m.history.join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([`${text}\n`], { type: "text/plain" }));
    a.download = "commands.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Practice terminal</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">A small Linux computer inside this page. Try everything: nothing can break your real computer. Your files stay in this browser.</p>
      </header>
      <Terminal
        ref={term}
        session={s}
        height="32rem"
        autoFocus
        actions={
          <button type="button" title="Save the list of your commands as a text file" onClick={download} className="inline-flex items-center gap-1 rounded p-1.5 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-100">
            <Download size={14} /> <span className="hidden sm:inline">Commands</span>
          </button>
        }
        onReset={() => {
          if (!window.confirm("Delete all files of the practice terminal and start with a new home directory?")) return;
          removeStore(KEY);
          s.reset();
          setMsg("");
        }}
      />
      <p role="status" className="min-h-5 text-sm text-slate-500">
        {msg}
      </p>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-2 font-semibold">Example files</h2>
          <div className="space-y-1.5">
            {SAMPLES.map((x) => (
              <button key={x.file} type="button" onClick={() => add(x)} className="flex w-full items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-left text-sm hover:border-indigo-300 dark:border-slate-700">
                <FilePlus2 size={15} className="shrink-0 text-indigo-500" />
                <b className="font-mono">{x.file}</b>
                <span className="text-slate-500">{x.note}</span>
              </button>
            ))}
          </div>
          <h2 className="mt-5 mb-2 font-semibold">Commands to try</h2>
          <div className="flex flex-wrap gap-1.5">
            {IDEAS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  if (s.mode !== "prompt") return;
                  s.type(c);
                  term.current?.focus();
                }}
                className="rounded-lg bg-slate-100 px-2 py-1 text-left font-mono text-sm hover:bg-indigo-100 dark:bg-slate-800 dark:hover:bg-indigo-950"
              >
                {c}
              </button>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="mb-2 font-semibold">Keys</h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            {[
              ["↑ ↓", "earlier commands"],
              ["Tab", "complete a name; twice: show all possibilities"],
              ["Ctrl + C", "stop the running command"],
              ["Ctrl + D", "end of input, for example after cat > file"],
              ["Ctrl + Z", "pause a running sleep, then bg or fg"],
              ["Ctrl + L", "clear the screen"],
              ["Ctrl + A / E", "start / end of the line"],
            ].map(([k, d]) => (
              <div key={k} className="contents">
                <dt className="font-mono font-semibold whitespace-nowrap">{k}</dt>
                <dd className="text-slate-600 dark:text-slate-400">{d}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-5 mb-2 font-semibold">What is different from a real computer</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-400">
            <li>It runs Bash and the commands of this course, not every Linux program. There is no network, no apt and no ssh.</li>
            <li>
              <code className="font-mono">sudo</code> does not ask for a password here. A real computer does.
            </li>
            <li>The other users are sara and omar. Both belong to the group developers.</li>
            <li>
              <code className="font-mono">man</code> shows the short pages of this course, not the complete manual.
            </li>
            <li>Only your home directory is saved. Changes in other places are lost when you close the page.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
