// Draws the Vim engine and sends it the keys.
import { useEffect, useRef, useState } from "react";
import { Vim, vimRegex } from "../../lib/shell/vim";
import { isTouch, keyName } from "./keys";

const TOUCH = ["Esc", ":", "/", "Up", "Down", "Left", "Right"];

export function VimScreen({ vim, onChange, onExit, rows = 18, autoFocus = true }: { vim: Vim; onChange?: () => void; onExit?: () => void; rows?: number; autoFocus?: boolean }) {
  const [, draw] = useState(0);
  const [focused, setFocused] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const body = useRef<HTMLDivElement>(null);
  vim.page = rows;

  useEffect(() => {
    if (autoFocus) input.current?.focus({ preventScroll: true });
  }, [vim, autoFocus]);
  useEffect(() => {
    // Scroll only inside the editor, never the page.
    const [b, c] = [body.current, cursor.current];
    if (!b || !c) return;
    const [r, q] = [b.getBoundingClientRect(), c.getBoundingClientRect()];
    if (q.top < r.top) b.scrollTop -= r.top - q.top;
    else if (q.bottom > r.bottom) b.scrollTop += q.bottom - r.bottom;
  });

  const press = (keys: string[]) => {
    for (const k of keys) vim.key(k);
    draw((n) => n + 1);
    onChange?.();
    if (vim.done) onExit?.();
  };
  const line = vim.mode === "cmd" || vim.mode === "search";
  const width = String(vim.lines.length).length + 1;
  const marks = (l: string): Set<number> => {
    const s = new Set<number>();
    if (!vim.highlight || !vim.lastSearch) return s;
    try {
      for (const m of l.matchAll(vimRegex(vim.lastSearch, "g", vim.ignoreCase))) for (let i = 0; i < m[0].length; i++) s.add(m.index + i);
    } catch {
      /* unfinished pattern */
    }
    return s;
  };
  const caret = (insert: boolean) => (!focused ? "outline outline-slate-400" : insert ? "border-l-2 border-emerald-300 -ml-0.5 animate-pulse" : "bg-emerald-300 text-slate-950");

  return (
    <div className="relative flex min-h-0 flex-1 flex-col bg-slate-950 font-mono text-[0.9rem] leading-relaxed text-slate-100" onClick={() => input.current?.focus({ preventScroll: true })}>
      <textarea
        ref={input}
        aria-label="Vim editor: type here"
        value=""
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => press([...e.target.value.replace(/\r/g, "")].map((c) => (c === "\n" ? "Enter" : c === "\t" ? "Tab" : c)))}
        onKeyDown={(e) => {
          e.stopPropagation();
          const k = keyName(e);
          if (!k || k === "C-v") return;
          e.preventDefault();
          press([k]);
        }}
        className="pointer-events-none absolute bottom-0 left-0 h-8 w-8 resize-none text-base opacity-0"
      />
      <div ref={body} className="min-h-0 flex-1 overflow-y-auto px-2 pt-1" style={{ height: `${rows * 1.625}em` }}>
        {vim.lines.map((l, r) => {
          const here = r === vim.row && !line;
          const hit = marks(l);
          const plain = !here && !hit.size && !(vim.mode === "visual" || vim.mode === "vline");
          return (
            <div key={r} className="flex">
              {(vim.number || vim.relative) && (
                <span className="mr-2 shrink-0 text-right text-amber-500/80 select-none" style={{ width: `${width}ch` }}>
                  {vim.relative && r !== vim.row ? Math.abs(r - vim.row) : vim.number || r !== vim.row ? r + 1 : 0}
                </span>
              )}
              <span className="min-w-0 flex-1 break-all whitespace-pre-wrap [tab-size:8]">
                {plain
                  ? l || " "
                  : [...l.split(""), ""].map((c, i) => {
                      const at = here && i === vim.col;
                      if (!c && !at) return i === 0 ? <span key={i} className={vim.selected(r, 0) ? "bg-slate-600" : ""}> </span> : null;
                      return (
                        <span key={i} ref={at ? cursor : undefined} className={at ? caret(vim.mode === "insert") : vim.selected(r, i) ? "bg-slate-600" : hit.has(i) ? "bg-amber-600 text-white" : undefined}>
                          {c === "\t" && at ? " \t" : c || " "}
                        </span>
                      );
                    })}
              </span>
            </div>
          );
        })}
        {Array.from({ length: Math.max(0, rows - vim.lines.length) }, (_, i) => (
          <div key={`t${i}`} className="text-sky-500 select-none">
            ~
          </div>
        ))}
      </div>
      <div className="flex justify-between gap-4 px-2 py-1">
        <span role="status" className={`min-w-0 break-words ${vim.error && !line && vim.mode === "normal" ? "bg-rose-700 px-1 text-white" : /insert|replace|visual/.test(vim.mode) || vim.mode === "vline" ? "font-bold" : ""}`}>
          {vim.status || " "}
          {line && <span ref={cursor} className={focused ? "bg-emerald-300 text-slate-950" : "outline outline-slate-400"}>&nbsp;</span>}
        </span>
        <span className="shrink-0 text-slate-400">
          <span className="mr-4 text-amber-300">{vim.pending}</span>
          {vim.row + 1},{vim.lines[vim.row].length ? vim.col + 1 : "0-1"}
        </span>
      </div>
      {isTouch && (
        <div className="flex gap-1 border-t border-slate-800 p-1">
          {TOUCH.map((k) => (
            <button key={k} type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => press([k])} className="flex-1 rounded bg-slate-800 px-1 py-2 text-xs">
              {{ Up: "↑", Down: "↓", Left: "←", Right: "→" }[k] ?? k}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
