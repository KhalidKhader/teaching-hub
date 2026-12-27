import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { tokenize } from "../../lib/highlight";
import type { CodeLang } from "../../types/content";
import { InlineMd } from "./Markdown";

/** `html` keeps italics when the text is pasted into a word processor. */
export function CopyButton({ text, html, label = "Copy" }: { text: string; html?: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          if (html && window.ClipboardItem) await navigator.clipboard.write([new ClipboardItem({ "text/plain": new Blob([text], { type: "text/plain" }), "text/html": new Blob([html], { type: "text/html" }) })]);
          else await navigator.clipboard.writeText(text);
        } catch {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 1400);
      }}
      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-200 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-100"
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? "Copied" : label}
    </button>
  );
}

export function CodeBlock(props: {
  code: string;
  lang?: CodeLang;
  title?: string;
  lineNumbers?: boolean;
  highlightLines?: number[];
  className?: string;
}) {
  const code = props.code.replace(/\n+$/, "");
  const prose = props.lang === "prose";
  const lines = tokenize(code, props.lang ?? "python");
  const hl = new Set(props.highlightLines ?? []);
  return (
    <div className={`overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 ${props.className ?? ""}`}>
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-1 dark:border-slate-800">
        <span className="font-mono text-xs text-slate-500">{props.title ?? (prose ? "sample text" : (props.lang ?? "python"))}</span>
        <CopyButton text={prose ? code.replace(/\*\*/g, "") : props.code} />
      </div>
      {prose ? (
        <div className="px-4 py-3 leading-relaxed break-words whitespace-pre-wrap">
          <InlineMd text={code} />
        </div>
      ) : (
        <pre className="overflow-x-auto py-3 font-mono text-[0.85rem] leading-relaxed">
          {lines.map((toks, i) => (
            <div key={i} className={`flex px-3 ${hl.has(i + 1) ? "bg-amber-100/80 dark:bg-amber-900/30" : ""}`}>
              {props.lineNumbers !== false && (
                <span className="mr-4 inline-block w-6 shrink-0 select-none text-right text-slate-400 dark:text-slate-600">{i + 1}</span>
              )}
              <span className="whitespace-pre">
                {toks.length === 0 ? " " : toks.map((t, j) => (t.cls ? <span key={j} className={t.cls}>{t.text}</span> : <span key={j}>{t.text}</span>))}
              </span>
            </div>
          ))}
        </pre>
      )}
    </div>
  );
}
