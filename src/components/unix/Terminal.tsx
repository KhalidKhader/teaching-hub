// The terminal window. All logic is in lib/shell/session.ts; this file draws
// the screen and handles the keyboard, including phone keyboards.
import { memo, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type Ref } from "react";
import { Maximize2, Minimize2, Minus, Plus, RotateCcw } from "lucide-react";
import { Session } from "../../lib/shell/session";
import { Vim } from "../../lib/shell/vim";
import { useStored } from "../../lib/storage";
import { Ansi, SCREEN } from "./Ansi";
import { isTouch } from "./keys";
import { NanoScreen } from "./NanoScreen";
import { PagerScreen } from "./PagerScreen";
import { VimScreen } from "./VimScreen";

const Line = memo(({ text }: { text: string }) => <div className="min-h-[1.625em]">{text ? <Ansi text={text} /> : null}</div>);

/** A session that lives as long as the component. `reset` starts it again. */
export function useSession(options: ConstructorParameters<typeof Session>[0], key: string): Session {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const s = useMemo(() => new Session(options), [key]);
  return s;
}

export interface TerminalHandle {
  focus: () => void;
}

export function Terminal(props: { session: Session; title?: string; height?: string; actions?: ReactNode; onReset?: () => void; autoFocus?: boolean; ref?: Ref<TerminalHandle> }) {
  const s = props.session;
  useSyncExternalStore(s.subscribe, s.snapshot);
  const [value, setValue] = useState("");
  const [caret, setCaret] = useState(0);
  const [focused, setFocused] = useState(false);
  const [big, setBig] = useState(false);
  const [font, setFont] = useStored("terminalFont", 14);
  const at = useRef(-1); // place in the history; -1 = the new line
  const draft = useRef("");
  const tabs = useRef(0);
  const input = useRef<HTMLTextAreaElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const place = useRef<number | null>(null);

  const focus = () => input.current?.focus({ preventScroll: true });
  useImperativeHandle(props.ref, () => ({ focus }));
  useEffect(() => {
    if (props.autoFocus) focus();
  }, [props.autoFocus, s]);
  // Back from nano or less: continue typing.
  const screen = s.screen;
  const had = useRef(false);
  useEffect(() => {
    if (had.current && !screen) focus();
    had.current = !!screen;
  }, [screen]);
  useLayoutEffect(() => {
    const b = body.current;
    if (b) b.scrollTop = b.scrollHeight;
  }, [s.version, value, big]);
  useLayoutEffect(() => {
    if (place.current === null) return;
    input.current?.setSelectionRange(place.current, place.current);
    setCaret(place.current);
    place.current = null;
  });
  useEffect(() => {
    if (!big) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !s.screen && setBig(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [big, s]);

  const vim = useMemo(() => (screen?.t === "edit" && screen.app === "vim" ? new Vim({ name: screen.name, text: screen.text, isNew: screen.isNew, save: screen.save }) : null), [screen]);

  const set = (v: string, c = v.length) => {
    place.current = c;
    setValue(v);
  };
  const enter = (text = value) => {
    at.current = -1;
    draft.current = "";
    set("");
    const [first, ...rest] = text.split("\n");
    if (s.mode === "busy") return; // the shell is still working
    s.enter(first);
    if (rest.length) s.type(rest.join("\n"));
  };
  const history = (d: -1 | 1) => {
    const h = s.m.history;
    if (s.mode !== "prompt" && s.mode !== "more") return;
    if (at.current < 0) {
      if (d > 0) return;
      draft.current = value;
      at.current = h.length;
    }
    const n = at.current + d;
    if (n < 0) return;
    if (n >= h.length) {
      at.current = -1;
      return set(draft.current);
    }
    at.current = n;
    set(h[n]);
  };
  const tab = () => {
    if (s.mode !== "prompt" && s.mode !== "more") return;
    const r = s.complete(value, caret);
    if (r.line !== value) set(r.line, r.caret);
    else if (r.list.length && ++tabs.current > 1) {
      s.showList(value, r.list);
      tabs.current = 0;
    }
  };
  const control = (k: string): boolean => {
    switch (k) {
      case "c":
        // On Windows and Linux, Ctrl+C with selected text copies it.
        if (!window.getSelection()?.isCollapsed) return false;
        s.interrupt(s.mode === "busy" ? "" : value);
        set("");
        at.current = -1;
        return true;
      case "d":
        if (value) set(value.slice(0, caret) + value.slice(caret + 1), caret);
        else s.endOfFile();
        return true;
      case "z":
        s.suspend();
        return true;
      case "l":
        s.clear();
        return true;
      case "a":
        set(value, 0);
        return true;
      case "e":
        set(value);
        return true;
      case "u":
        set(value.slice(caret), 0);
        return true;
      case "k":
        set(value.slice(0, caret), caret);
        return true;
      case "w": {
        const head = value.slice(0, caret).replace(/\S+\s*$/, "");
        set(head + value.slice(caret), head.length);
        return true;
      }
      case "p":
        history(-1);
        return true;
      case "n":
        history(1);
        return true;
      case "r":
        return true; // do not reload the page
    }
    return false;
  };

  const exit = () => s.close();
  const rows = big ? 26 : 16;
  const typing = !screen && s.mode !== "busy";
  const shown = s.mode === "secret" ? "" : value;
  const c = Math.min(caret, shown.length);
  const btn = "rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100";
  return (
    <div className={`flex flex-col overflow-hidden border border-slate-700 ${SCREEN} ${big ? "fixed inset-0 z-50" : "rounded-2xl shadow-sm"}`} role="region" aria-label={props.title ?? "Terminal"}>
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 bg-slate-900 px-3 py-1">
        <span className="flex gap-1.5" aria-hidden>
          <i className="h-2.5 w-2.5 rounded-full bg-rose-500" />
          <i className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <i className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
        </span>
        <span className="min-w-0 flex-1 truncate font-mono text-xs text-slate-400">{props.title ?? "student@ubuntu"}</span>
        {props.actions}
        <button type="button" title="Smaller text" onClick={() => setFont(Math.max(11, font - 1))} className={btn}>
          <Minus size={14} />
        </button>
        <button type="button" title="Larger text" onClick={() => setFont(Math.min(30, font + 1))} className={btn}>
          <Plus size={14} />
        </button>
        {props.onReset && (
          <button type="button" title="Start again with the original files" onClick={props.onReset} className={`${btn} inline-flex items-center gap-1 text-xs`}>
            <RotateCcw size={14} /> Reset
          </button>
        )}
        <button type="button" title={big ? "Leave full screen (Esc)" : "Full screen"} onClick={() => setBig(!big)} className={btn}>
          {big ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
      </div>
      <div className={`flex min-h-0 flex-col ${big ? "flex-1" : ""}`} style={{ fontSize: `${font / 14}rem`, height: big ? undefined : (props.height ?? "26rem") }}>
        {screen?.t === "edit" && screen.app === "nano" && <NanoScreen isNew={screen.isNew} name={screen.name} text={screen.text} save={screen.save} onExit={exit} rows={rows - 2} />}
        {vim && <VimScreen vim={vim} onExit={exit} rows={rows} />}
        {screen?.t === "page" && <PagerScreen name={screen.name} text={screen.text} onExit={exit} rows={rows} />}
        {!screen && (
          <div
            ref={body}
            className="min-h-0 flex-1 cursor-text overflow-y-auto px-3 py-2 font-mono text-[0.9em] [color-scheme:dark] leading-relaxed break-all whitespace-pre-wrap [overflow-wrap:anywhere] [tab-size:8]"
            onClick={() => window.getSelection()?.isCollapsed && focus()}
          >
            {s.lines.map((l, i) => (
              <Line key={i} text={l} />
            ))}
            <div className="relative min-h-[1.625em]" aria-live="off">
              <Ansi text={s.tail} />
              {typing && (
                <>
                  <span>{shown.slice(0, c)}</span>
                  <span className={focused ? "bg-emerald-300 text-slate-950" : "outline outline-slate-500"}>{shown[c] && shown[c] !== "\n" ? shown[c] : " "}</span>
                  <span>{shown.slice(c + (shown[c] === "\n" ? 0 : 1))}</span>
                </>
              )}
              <textarea
                ref={input}
                value={value}
                rows={1}
                aria-label="Terminal input. Type a command and press Enter."
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
                onChange={(e) => {
                  const v = e.target.value;
                  tabs.current = 0;
                  // Phone keyboards and pasted text send the newline here.
                  if (v.endsWith("\n")) return enter(v.replace(/\n+$/, ""));
                  setValue(v);
                  setCaret(e.target.selectionStart);
                }}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.metaKey || e.nativeEvent.isComposing) return;
                  const k = e.key;
                  if (e.ctrlKey && !e.altKey) {
                    if (control(k.toLowerCase())) e.preventDefault();
                    return;
                  }
                  if (k !== "Tab") tabs.current = 0;
                  if (k === "Enter") {
                    e.preventDefault();
                    enter();
                  } else if (k === "Tab" && !e.shiftKey && value) {
                    // With an empty line, Tab moves on as everywhere on the page.
                    e.preventDefault();
                    tab();
                  } else if (k === "ArrowUp" || k === "ArrowDown") {
                    e.preventDefault();
                    history(k === "ArrowUp" ? -1 : 1);
                  } else if (k === "Escape") big ? setBig(false) : e.currentTarget.blur();
                }}
                className="absolute bottom-0 left-0 h-[1.625em] w-full resize-none overflow-hidden border-0 bg-transparent p-0 text-base text-transparent caret-transparent opacity-0 outline-none"
              />
            </div>
          </div>
        )}
      </div>
      {isTouch && !screen && (
        <div className="flex gap-1 border-t border-slate-800 p-1">
          {(
            [
              ["Tab", tab],
              ["↑", () => history(-1)],
              ["↓", () => history(1)],
              ["Ctrl+C", () => control("c")],
              ["Ctrl+D", () => control("d")],
            ] as [string, () => void][]
          ).map(([l, f]) => (
            <button key={l} type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => (f(), focus())} className="flex-1 rounded bg-slate-800 px-1 py-2 font-mono text-xs">
              {l}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
