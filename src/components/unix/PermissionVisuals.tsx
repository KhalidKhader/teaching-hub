// chmod: nine permissions, letters and number. umask: what new files get.
import { useState } from "react";
import { modeString } from "../../lib/shell";
import { CopyButton } from "../common/CodeBlock";
import { VizButton, VizFrame, cellTone } from "../ds-visualizers/VizKit";

const WHO = ["User (owner)", "Group", "Others"] as const;
const BITS = [
  { l: "r", name: "read", v: 4 },
  { l: "w", name: "write", v: 2 },
  { l: "x", name: "execute", v: 1 },
];
const oct = (m: number) => m.toString(8).padStart(3, "0");
const letters = (m: number) => modeString(m);

const MEANING = {
  file: { r: "read the content (cat, less, cp)", w: "change the content", x: "run it as a program (./name)" },
  dir: { r: "list the names (ls)", w: "create, rename and delete entries (needs x too)", x: "enter it (cd) and reach the files inside" },
};
const PRESETS = [
  { m: 0o644, note: "normal file" },
  { m: 0o600, note: "private file" },
  { m: 0o640, note: "group may read" },
  { m: 0o755, note: "script or directory" },
  { m: 0o750, note: "directory for the group" },
  { m: 0o700, note: "private directory" },
];

export function ChmodVisual() {
  const [mode, setMode] = useState(0o644);
  const [dir, setDir] = useState(false);
  const [typed, setTyped] = useState("");
  const digits = [(mode >> 6) & 7, (mode >> 3) & 7, mode & 7];
  const name = dir ? "project" : "report.txt";
  const symbolic = `u=${"rwx".split("").filter((_, i) => digits[0] & (4 >> i)).join("")},g=${"rwx".split("").filter((_, i) => digits[1] & (4 >> i)).join("")},o=${"rwx".split("").filter((_, i) => digits[2] & (4 >> i)).join("")}`;
  const warn = mode & 0o002 ? "Every user of the computer can change this. Avoid w for others." : dir && [0, 1, 2].some((i) => digits[i] & 2 && !(digits[i] & 1)) ? "w without x is useless on a directory: nobody can create or delete anything in it." : dir && [0, 1, 2].some((i) => digits[i] & 4 && !(digits[i] & 1)) ? "r without x on a directory: the names are visible, but the files cannot be opened." : "";
  return (
    <VizFrame
      title="Permission calculator"
      subtitle="Click a permission. The number and the letters change together."
      controls={
        <>
          <VizButton variant={dir ? "secondary" : "primary"} onClick={() => setDir(false)}>
            File
          </VizButton>
          <VizButton variant={dir ? "primary" : "secondary"} onClick={() => setDir(true)}>
            Directory
          </VizButton>
          <label className="ml-auto inline-flex items-center gap-2 text-sm">
            Type a number
            <input
              value={typed}
              inputMode="numeric"
              placeholder="750"
              onKeyDown={(e) => e.stopPropagation()}
              onChange={(e) => {
                const v = e.target.value.replace(/[^0-7]/g, "").slice(0, 3);
                setTyped(v);
                if (v.length === 3) setMode(parseInt(v, 8));
              }}
              className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {WHO.map((w, i) => (
          <div key={w} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <div className="mb-2 font-semibold">{w}</div>
            <div className="grid grid-cols-3 gap-2">
              {BITS.map((b) => {
                const bit = b.v << (6 - 3 * i);
                const on = !!(mode & bit);
                return (
                  <button
                    key={b.l}
                    type="button"
                    aria-pressed={on}
                    aria-label={`${w}: ${b.name}`}
                    onClick={() => {
                      setMode(mode ^ bit);
                      setTyped("");
                    }}
                    className={`rounded-lg border-2 py-2 text-center transition ${on ? cellTone.found : cellTone.empty}`}
                  >
                    <span className="block font-mono text-2xl font-bold">{on ? b.l : "-"}</span>
                    <span className="block text-xs">
                      {b.name} = {b.v}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 text-center font-mono text-sm">
              {BITS.map((b) => (digits[i] & b.v ? b.v : 0)).join(" + ")} = <b className="text-2xl text-indigo-600 dark:text-indigo-300">{digits[i]}</b>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        <div className="rounded-xl bg-slate-950 p-4 font-mono text-slate-100">
          <div className="text-sm text-slate-400">ls -l{dir ? "d" : ""} shows</div>
          <div className="overflow-x-auto text-lg whitespace-nowrap">
            <span className="text-sky-300">{dir ? "d" : "-"}</span>
            <b className="text-emerald-300">{letters(mode)}</b> student student {name}
          </div>
          <div className="mt-3 text-sm text-slate-400">two ways to set it</div>
          {[`chmod ${oct(mode)} ${name}`, `chmod ${symbolic} ${name}`].map((c) => (
            <div key={c} className="flex items-center justify-between gap-2">
              <span className="min-w-0 break-words">
                <span className="text-emerald-400">$ </span>
                {c}
              </span>
              <CopyButton text={c} />
            </div>
          ))}
        </div>
        <div className="text-sm">
          <table className="w-full">
            <tbody>
              {WHO.map((w, i) => (
                <tr key={w} className="border-b border-slate-200 align-top dark:border-slate-700">
                  <th className="py-1.5 pr-3 text-left whitespace-nowrap">{w}</th>
                  <td className="py-1.5">{digits[i] ? BITS.filter((b) => digits[i] & b.v).map((b) => MEANING[dir ? "dir" : "file"][b.l as "r"]).join("; ") : "nothing"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {warn && <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">{warn}</p>}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button key={p.m} type="button" onClick={() => (setMode(p.m), setTyped(""))} className={`rounded-lg border px-2.5 py-1 text-sm ${mode === p.m ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40" : "border-slate-300 dark:border-slate-700"}`}>
            <b className="font-mono">{oct(p.m)}</b> {p.note}
          </button>
        ))}
      </div>
    </VizFrame>
  );
}

const MASKS = ["0022", "0027", "0077", "0002", "0000"];

function UmaskRow({ base, mask, what }: { base: number; mask: number; what: string }) {
  const got = base & ~mask;
  return (
    <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
      <div className="mb-3 font-semibold">New {what}</div>
      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-2 font-mono">
        <span className="font-sans text-sm text-slate-500">starts with</span>
        <span className="tracking-[0.35em]">{letters(base)}</span>
        <b>{oct(base)}</b>
        <span className="font-sans text-sm text-slate-500">umask removes</span>
        <span className="tracking-[0.35em]">
          {[...letters(mask)].map((c, i) => (
            <span key={i} className={c === "-" ? "text-slate-300 dark:text-slate-600" : letters(base)[i] === "-" ? "text-slate-400 line-through" : "font-bold text-rose-600 dark:text-rose-400"}>
              {c}
            </span>
          ))}
        </span>
        <b className="text-rose-600 dark:text-rose-400">{oct(mask)}</b>
        <span className="font-sans text-sm text-slate-500">result</span>
        <span className="font-bold tracking-[0.35em] text-emerald-700 dark:text-emerald-400">{letters(got)}</span>
        <b className="text-2xl text-emerald-700 dark:text-emerald-400">{oct(got)}</b>
      </div>
    </div>
  );
}

export function UmaskVisual() {
  const [text, setText] = useState("0022");
  const [show, setShow] = useState(true);
  const valid = /^[0-7]{1,4}$/.test(text);
  const mask = valid ? parseInt(text, 8) & 0o777 : 0o022;
  return (
    <VizFrame
      title="umask calculator"
      subtitle="The umask is the list of permissions that new files and directories do not get."
      controls={
        <>
          <label className="inline-flex items-center gap-2 font-mono text-sm">
            umask
            <input
              value={text}
              inputMode="numeric"
              onKeyDown={(e) => e.stopPropagation()}
              onChange={(e) => {
                setText(e.target.value.replace(/[^0-7]/g, "").slice(0, 4));
                setShow(false);
              }}
              className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          {MASKS.map((m) => (
            <VizButton
              key={m}
              variant={text === m ? "primary" : "secondary"}
              onClick={() => {
                if (m !== text) setShow(false);
                setText(m);
              }}
            >
              <span className="font-mono">{m}</span>
            </VizButton>
          ))}
        </>
      }
    >
      {show ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <UmaskRow base={0o666} mask={mask} what="file (touch, >)" />
          <UmaskRow base={0o777} mask={mask} what="directory (mkdir)" />
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-4 py-6">
          <p className="text-lg">
            Predict first: with umask <b className="font-mono">{text || "…"}</b>, which mode does a new file get, and which mode a new directory?
          </p>
          <VizButton variant="primary" onClick={() => setShow(true)} disabled={!valid}>
            Show the result
          </VizButton>
        </div>
      )}
      <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
        A new file starts with 666, never with x: that is why a new script needs <code className="font-mono">chmod +x</code>. The umask only takes permissions away. It does not change files that exist already.
      </p>
    </VizFrame>
  );
}
