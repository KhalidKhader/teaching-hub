// Terminal text: colors from escape sequences, and read-only transcripts.
import { memo } from "react";
import { parseTranscript } from "../../lib/shell/transcript";
import { CopyButton } from "../common/CodeBlock";

const FG: Record<string, string> = { 30: "text-slate-500", 31: "text-rose-400", 32: "text-emerald-400", 33: "text-amber-300", 34: "text-sky-400", 35: "text-fuchsia-400", 36: "text-cyan-300", 37: "text-slate-100" };
const BG: Record<string, string> = { 40: "bg-slate-800", 41: "bg-rose-800", 42: "bg-emerald-700", 43: "bg-amber-700", 44: "bg-sky-800" };

export const Ansi = memo(function Ansi({ text }: { text: string }) {
  if (!text.includes("\x1b")) return text;
  let cls = "";
  return text.split(/(\x1b\[[0-9;]*[A-Za-z])/).map((p, i) => {
    if (p.startsWith("\x1b")) {
      if (!p.endsWith("m")) return null;
      const codes = p.slice(2, -1).split(";");
      if (codes.includes("0") || codes[0] === "") cls = "";
      for (const c of codes) cls += ` ${c === "1" || c === "01" ? "font-bold" : c === "7" ? "bg-slate-200 text-slate-900" : (FG[c] ?? BG[c] ?? "")}`;
      return null;
    }
    return p && (cls.trim() ? <span key={i} className={cls}>{p}</span> : p);
  });
});

export const SCREEN = "bg-slate-950 text-slate-100";

/** Output of a command, on the dark terminal background. */
export function Output({ text, className = "" }: { text: string; className?: string }) {
  return (
    <pre className={`font-mono text-[0.85rem] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere] [tab-size:8] ${className}`}>
      <Ansi text={text.replace(/\n$/, "")} />
    </pre>
  );
}

/** "$ command" text from a lecture card, drawn as a terminal. */
export function Transcript({ code, title = "terminal" }: { code: string; title?: string }) {
  const list = parseTranscript(code);
  if (!list) return null;
  return (
    <div className={`overflow-hidden rounded-xl border border-slate-800 ${SCREEN}`}>
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1">
        <span className="font-mono text-xs text-slate-400">{title}</span>
        <CopyButton text={list.map((x) => x.cmd).join("\n")} label={list.length > 1 ? "Copy commands" : "Copy command"} />
      </div>
      <div className="space-y-2 px-3 py-3 font-mono text-[0.85rem] leading-relaxed">
        {list.map((x, i) => (
          <div key={i}>
            {x.cmd.split("\n").map((l, j) => (
              <div key={j} className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                <span className="text-emerald-400 select-none">{j ? "> " : "$ "}</span>
                <span className="font-semibold text-sky-200">{l}</span>
              </div>
            ))}
            {x.out && <div className="whitespace-pre-wrap [overflow-wrap:anywhere] text-slate-300 [tab-size:8]">{x.out.replace(/\n$/, "")}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
