// less and man: scroll with the keys that students know from the real ones.
import { useEffect, useRef, useState } from "react";
import { Ansi } from "./Ansi";
import { keyName } from "./keys";

export function PagerScreen({ name, text, onExit, rows = 18 }: { name: string; text: string; onExit: () => void; rows?: number }) {
  const lines = text.replace(/\n$/, "").split("\n");
  const max = Math.max(0, lines.length - rows);
  const [top, setTop] = useState(0);
  const [typing, setTyping] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [msg, setMsg] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus({ preventScroll: true }), []);
  const live = name === "top";

  const go = (n: number) => {
    setMsg("");
    setTop(Math.max(0, Math.min(max, n)));
  };
  const seek = (q: string, from: number, dir: 1 | -1) => {
    let re: RegExp;
    try {
      re = new RegExp(q);
    } catch {
      return setMsg("Invalid pattern");
    }
    for (let i = from; i >= 0 && i < lines.length; i += dir) if (re.test(lines[i])) return setTop(Math.min(i, max)), setMsg("");
    setMsg("Pattern not found  (press RETURN)");
  };
  const press = (k: string) => {
    if (typing !== null) {
      if (k === "Esc" || (k === "Backspace" && !typing)) setTyping(null);
      else if (k === "Backspace") setTyping(typing.slice(0, -1));
      else if (k === "Enter") {
        setTyping(null);
        const q = typing || query;
        setQuery(q);
        if (q) seek(q, top, 1);
      } else if (k.length === 1) setTyping(typing + k);
      return;
    }
    if (k === "q" || k === "Q" || k === "C-c") return onExit();
    if (live) return;
    const page = rows - 1;
    const map: Record<string, () => void> = {
      " ": () => go(top + page), f: () => go(top + page), PageDown: () => go(top + page), "C-f": () => go(top + page),
      b: () => go(top - page), PageUp: () => go(top - page), "C-b": () => go(top - page),
      d: () => go(top + page / 2), u: () => go(top - page / 2),
      j: () => go(top + 1), Down: () => go(top + 1), Enter: () => go(top + 1), e: () => go(top + 1),
      k: () => go(top - 1), Up: () => go(top - 1), y: () => go(top - 1),
      g: () => go(0), Home: () => go(0), G: () => go(max), End: () => go(max),
      "/": () => setTyping(""),
      n: () => query && seek(query, top + 1, 1),
      N: () => query && seek(query, top - 1, -1),
    };
    map[k]?.();
  };
  const at = Math.floor(top);
  let hit: RegExp | null = null;
  try {
    hit = query ? new RegExp(query) : null;
  } catch {
    /* ignored */
  }
  const status = live ? "Practice view of top. Press q to quit" : msg || (typing !== null ? `/${typing}` : name.startsWith("Manual") ? `${name} line ${at + 1}${at >= max ? "/" + lines.length + " (END)" : ""} (press q to quit)` : at >= max ? "(END)" : at === 0 && name ? name : ":");
  return (
    <div
      className="relative flex min-h-0 flex-1 flex-col bg-slate-950 font-mono text-[0.85rem] leading-relaxed text-slate-100"
      onClick={() => window.getSelection()?.isCollapsed && input.current?.focus({ preventScroll: true })}
      onWheel={(e) => !live && max > 0 && Math.abs(e.deltaY) > 2 && go(top + Math.sign(e.deltaY) * 2)}
    >
      <input
        ref={input}
        aria-label="Pager: Space next page, b back, slash search, q quit"
        value=""
        autoCapitalize="off"
        onChange={(e) => [...e.target.value].forEach(press)}
        onKeyDown={(e) => {
          e.stopPropagation();
          const k = keyName(e);
          if (!k) return;
          e.preventDefault();
          press(k);
        }}
        className="pointer-events-none absolute bottom-0 left-0 h-8 w-8 text-base opacity-0"
      />
      <pre className="flex-1 overflow-x-auto overflow-y-hidden px-2 pt-1 whitespace-pre [tab-size:8]" style={{ height: `${rows * 1.625}em` }}>
        {lines.slice(at, at + rows).map((l, i) => (
          <div key={i} className={hit?.test(l) ? "bg-slate-700" : ""}>
            {l ? <Ansi text={l} /> : " "}
          </div>
        ))}
      </pre>
      <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-1">
        <span role="status" className="bg-slate-200 px-1 text-slate-900">
          {status}
        </span>
        <span className="flex gap-1">
          {!live &&
            [
              ["b", "Back"],
              [" ", "Next page"],
            ].map(([k, l]) => (
              <button key={l} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => press(k)} className="rounded bg-slate-800 px-2 py-0.5 text-xs hover:bg-slate-700">
                {l} ({k === " " ? "Space" : k})
              </button>
            ))}
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => press("q")} className="rounded bg-slate-800 px-2 py-0.5 text-xs hover:bg-slate-700">
            Quit (q)
          </button>
        </span>
      </div>
    </div>
  );
}
