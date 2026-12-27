// The Nano editor: a text area with Nano's title, prompts and shortcuts.
import { useEffect, useLayoutEffect, useRef, useState } from "react";

interface Snap {
  text: string;
  at: number;
}
type Ask =
  | { t: "write"; quit: boolean }
  | { t: "exit" }
  | { t: "search" }
  | { t: "replace" }
  | { t: "with"; find: string }
  | { t: "each"; find: string; to: string; from: number; n: number }
  | { t: "goto" };

const HELP = `Main nano help text

 ^O  Write the file to disk (save)
 ^X  Close nano. It asks when there are unsaved changes.
 ^W  Search forward for a text        M-W  Find the next match
 ^K  Cut the current line             ^U   Paste the cut text
 M-6 Copy the current line            ^\\   Replace a text
 M-U Undo                             M-E  Redo
 ^A  Go to the start of the line      ^E   Go to its end
 ^Y  One page up                      ^V   One page down
 ^_  Go to a line number              ^C   Show the position, or cancel

 ^ means the Ctrl key, M- means the Alt key (Option on a Mac).
 Press ^X or Esc to close this help.`;

export function NanoScreen(props: { name: string; text: string; isNew: boolean; save: (text: string, name?: string) => string | null; onExit: () => void; rows?: number; autoFocus?: boolean }) {
  const [file, setFile] = useState(props.name);
  const [text, setText] = useState(props.text);
  const [saved, setSaved] = useState(props.text);
  const [msg, setMsg] = useState(props.name && props.isNew ? "[ New File ]" : props.name ? `[ Read ${count(props.text)} ]` : "");
  const [ask, setAsk] = useState<Ask | null>(null);
  const [answer, setAnswer] = useState("");
  const [help, setHelp] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const at = useRef<number | null>(0);
  const clip = useRef({ text: "", chain: false });
  const find = useRef("");
  const undo = useRef<Snap[]>([]);
  const redo = useRef<Snap[]>([]);

  const quiet = useRef(props.autoFocus === false);
  useEffect(() => {
    if (quiet.current) quiet.current = false;
    else if (ask) field.current?.focus({ preventScroll: true });
    else area.current?.focus({ preventScroll: true });
  }, [ask, help]);
  useLayoutEffect(() => {
    if (at.current === null) return;
    area.current?.setSelectionRange(at.current, at.current);
    at.current = null;
  });

  const pos = () => area.current?.selectionStart ?? 0;
  const edit = (next: string, caret: number, keep = false) => {
    undo.current.push({ text, at: pos() });
    if (undo.current.length > 300) undo.current.shift();
    redo.current = [];
    if (!keep) clip.current.chain = false;
    at.current = caret;
    setText(next);
    setMsg("");
  };
  const jump = (n: number, length = 0) => {
    at.current = n;
    const a = area.current;
    if (a) {
      a.setSelectionRange(n, n + length);
      a.scrollTop = (text.slice(0, n).split("\n").length - 5) * parseFloat(getComputedStyle(a).lineHeight);
    }
  };
  const open = (a: Ask, value = "") => {
    setAnswer(value);
    setAsk(a);
    setMsg("");
  };
  const search = (q: string, from: number): number => {
    const low = text.toLowerCase();
    const i = low.indexOf(q.toLowerCase(), from);
    if (i >= 0) return i;
    const j = low.indexOf(q.toLowerCase());
    if (j >= 0) setMsg("[ Search Wrapped ]");
    return j;
  };
  const goNext = (q: string) => {
    if (!q) return setMsg("[ Cancelled ]");
    find.current = q;
    const i = search(q, pos() + 1);
    if (i < 0) setMsg(`[ "${q}" not found ]`);
    else jump(i, 0);
  };
  const write = (name: string, quit: boolean) => {
    setAsk(null);
    if (!name) return setMsg("[ Cancelled ]");
    const body = text && !text.endsWith("\n") ? `${text}\n` : text;
    const err = props.save(body, name === file && file === props.name ? undefined : name);
    if (err) return setMsg(`[ Error writing ${name}: ${err} ]`);
    if (body !== text) {
      at.current = pos();
      setText(body);
    }
    setFile(name);
    setSaved(body);
    if (quit) props.onExit();
    else setMsg(`[ Wrote ${count(body)} ]`);
  };
  const each = (a: Extract<Ask, { t: "each" }>, src: string, from: number, n: number) => {
    const i = src.toLowerCase().indexOf(a.find.toLowerCase(), from);
    if (i < 0) {
      setAsk(null);
      setMsg(n || a.n ? `[ Replaced ${n} occurrence${n === 1 ? "" : "s"} ]` : `[ "${a.find}" not found ]`);
      return;
    }
    setAsk({ ...a, from: i, n });
  };
  const run: Record<string, () => void> = {
    G: () => setHelp(true),
    O: () => open({ t: "write", quit: false }, file),
    X: () => (text === saved ? props.onExit() : open({ t: "exit" })),
    W: () => open({ t: "search" }),
    F: () => open({ t: "search" }),
    K: () => {
      const s = text.lastIndexOf("\n", pos() - 1) + 1;
      const e = text.indexOf("\n", s);
      const cut = e < 0 ? `${text.slice(s)}` : text.slice(s, e + 1);
      if (!cut) return;
      clip.current = { text: (clip.current.chain ? clip.current.text : "") + (cut.endsWith("\n") ? cut : `${cut}\n`), chain: true };
      edit(text.slice(0, s) + text.slice(s + cut.length), s, true);
    },
    U: () => clip.current.text && edit(text.slice(0, pos()) + clip.current.text + text.slice(pos()), pos() + clip.current.text.length),
    "\\": () => open({ t: "replace" }),
    _: () => open({ t: "goto" }),
    "/": () => open({ t: "goto" }),
    A: () => jump(text.lastIndexOf("\n", pos() - 1) + 1),
    E: () => jump(text.indexOf("\n", pos()) < 0 ? text.length : text.indexOf("\n", pos())),
    Y: () => page(-1),
    V: () => page(1),
    D: () => pos() < text.length && edit(text.slice(0, pos()) + text.slice(pos() + 1), pos()),
    C: () => {
      const before = text.slice(0, pos()).split("\n");
      const all = text.split("\n").length;
      setMsg(`[ line ${before.length}/${all} (${Math.round((before.length / all) * 100)}%), col ${before[before.length - 1].length + 1}, char ${pos()}/${text.length} ]`);
    },
  };
  const page = (d: number) => {
    const lines = text.split("\n");
    const row = Math.max(0, Math.min(lines.length - 1, text.slice(0, pos()).split("\n").length - 1 + d * 14));
    jump(lines.slice(0, row).join("\n").length + (row ? 1 : 0));
  };
  const step = (from: typeof undo, to: typeof undo, what: string) => {
    const s = from.current.pop();
    if (!s) return setMsg(`[ Nothing to ${what} ]`);
    to.current.push({ text, at: pos() });
    at.current = s.at;
    setText(s.text);
    setMsg(`[ ${what === "undo" ? "Undid" : "Redid"} change ]`);
  };
  const FKEYS: Record<string, string> = { F1: "G", F2: "X", F3: "O", F6: "W", F7: "Y", F8: "V", F9: "K", F10: "U", F11: "C" };

  const onKey = (e: React.KeyboardEvent) => {
    e.stopPropagation();
    if (e.metaKey) return;
    const k = e.key.length === 1 ? e.key.toUpperCase() : e.key;
    if (help) {
      e.preventDefault();
      if (k === "Escape" || k === "X" || k === "F2") setHelp(false);
      return;
    }
    const cmd = e.ctrlKey && !e.altKey ? k : FKEYS[e.key];
    if (cmd && run[cmd]) {
      e.preventDefault();
      if (cmd !== "K") clip.current.chain = false;
      run[cmd]();
    } else if (e.altKey && !e.ctrlKey && /^(KeyU|KeyE|KeyW|Digit6)$/.test(e.code)) {
      e.preventDefault();
      if (e.code === "KeyU") step(undo, redo, "undo");
      else if (e.code === "KeyE") step(redo, undo, "redo");
      else if (e.code === "KeyW") goNext(find.current);
      else {
        const s = text.lastIndexOf("\n", pos() - 1) + 1;
        const end = text.indexOf("\n", s);
        clip.current = { text: `${text.slice(s, end < 0 ? undefined : end)}\n`, chain: false };
        setMsg("[ Copied 1 line ]");
      }
    } else if (k === "Tab") {
      e.preventDefault();
      edit(`${text.slice(0, pos())}\t${text.slice(area.current!.selectionEnd)}`, pos() + 1);
    } else if (k === "Escape") e.preventDefault();
    else if (/^Arrow|Home|End|Page/.test(k)) clip.current.chain = false;
  };

  const yes = (k: string) => {
    if (!ask) return;
    if (k === "cancel") {
      setAsk(null);
      setMsg("[ Cancelled ]");
      return;
    }
    if (ask.t === "exit") {
      if (k === "y") open({ t: "write", quit: true }, file);
      else if (k === "n") props.onExit();
    } else if (ask.t === "each") {
      if (k === "n") each(ask, text, ask.from + ask.find.length, ask.n);
      else if (k === "y") {
        const next = text.slice(0, ask.from) + ask.to + text.slice(ask.from + ask.find.length);
        edit(next, ask.from);
        each(ask, next, ask.from + ask.to.length, ask.n + 1);
      } else if (k === "a") {
        let out = text.slice(0, ask.from);
        let i = ask.from;
        let n = ask.n;
        const low = text.toLowerCase();
        for (;;) {
          const j = low.indexOf(ask.find.toLowerCase(), i);
          if (j < 0) break;
          out += text.slice(i, j) + ask.to;
          i = j + ask.find.length;
          n++;
        }
        edit(out + text.slice(i), ask.from);
        setAsk(null);
        setTimeout(() => setMsg(`[ Replaced ${n} occurrence${n === 1 ? "" : "s"} ]`));
      }
    }
  };
  const submit = () => {
    if (!ask) return;
    if (ask.t === "write") write(answer.trim(), ask.quit);
    else if (ask.t === "search") {
      setAsk(null);
      goNext(answer || find.current);
    } else if (ask.t === "replace") {
      if (answer) open({ t: "with", find: answer });
      else yes("cancel");
    } else if (ask.t === "with") each({ t: "each", find: ask.find, to: answer, from: 0, n: 0 }, text, pos(), 0);
    else if (ask.t === "goto") {
      setAsk(null);
      const lines = text.split("\n");
      const r = Math.max(1, Math.min(lines.length, parseInt(answer) || 1));
      jump(lines.slice(0, r - 1).join("\n").length + (r > 1 ? 1 : 0));
    }
  };

  const single = ask?.t === "exit" || ask?.t === "each";
  const label = !ask ? "" : { write: "File Name to Write: ", exit: "Save modified buffer? ", search: `Search${find.current ? ` [${find.current}]` : ""}: `, replace: "Search (to replace): ", with: "Replace with: ", each: "Replace this instance? ", goto: "Enter line number: " }[ask.t];
  const keys: [string, string, () => void][] = single
    ? [["Y", "Yes", () => yes("y")], ["N", "No", () => yes("n")], ...(ask?.t === "each" ? [["A", "All", () => yes("a")] as [string, string, () => void]] : []), ["^C", "Cancel", () => yes("cancel")]]
    : ask
      ? [["Enter", "OK", submit], ["^C", "Cancel", () => yes("cancel")]]
      : [["^G", "Help", run.G], ["^O", "Write Out", run.O], ["^W", "Where Is", run.W], ["^K", "Cut", run.K], ["^U", "Paste", run.U], ["^\\", "Replace", run["\\"]], ["^C", "Location", run.C], ["^X", "Exit", () => (help ? setHelp(false) : run.X())]];

  return (
    <div className="relative flex min-h-0 flex-1 flex-col bg-slate-950 font-mono text-[0.9rem] leading-relaxed text-slate-100">
      <div className="flex justify-between gap-3 bg-slate-200 px-2 text-slate-900">
        <span className="hidden sm:inline">GNU nano 7.2</span>
        <span className="truncate font-semibold">{file || "New Buffer"}</span>
        <span className="w-20 text-right">{text !== saved ? "Modified" : ""}</span>
      </div>
      {help ? (
        <pre tabIndex={0} ref={(n) => n?.focus({ preventScroll: true })} onKeyDown={onKey} className="overflow-auto px-2 py-1 whitespace-pre outline-none" style={{ height: `${(props.rows ?? 16) * 1.625}em` }}>
          {HELP}
        </pre>
      ) : (
        <textarea
          ref={area}
          aria-label={`Nano editor, file ${file || "without a name"}`}
          value={text}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          onChange={(e) => {
            const v = e.target.value;
            const p = e.target.selectionStart;
            edit(v, p);
          }}
          onKeyDown={onKey}
          onMouseDown={() => (clip.current.chain = false)}
          readOnly={!!ask}
          style={{ height: `${(props.rows ?? 16) * 1.625}em` }}
          className="w-full flex-1 resize-none bg-transparent px-2 py-1 whitespace-pre caret-emerald-300 outline-none [tab-size:8] max-sm:text-base"
        />
      )}
      <div className="min-h-[1.7em] px-2">
        {ask ? (
          <label className="flex bg-slate-200 text-slate-900">
            <span className="shrink-0 px-1 whitespace-pre">
              {ask.t === "each" ? `Line ${text.slice(0, ask.from).split("\n").length}: “${text.slice(ask.from, ask.from + ask.find.length)}”. ` : ""}
              {label}
            </span>
            <input
              ref={field}
              value={single ? "" : answer}
              aria-label={label}
              autoCapitalize="off"
              autoCorrect="off"
              onChange={(e) => (single ? yes(e.target.value.toLowerCase()) : setAnswer(e.target.value))}
              onKeyDown={(e) => {
                e.stopPropagation();
                const k = e.key.toLowerCase();
                if (k === "escape" || (e.ctrlKey && k === "c")) {
                  e.preventDefault();
                  yes("cancel");
                } else if (single && /^[yna]$/.test(k)) {
                  e.preventDefault();
                  yes(k);
                } else if (k === "enter") {
                  e.preventDefault();
                  if (!single) submit();
                }
              }}
              className="min-w-0 flex-1 bg-transparent outline-none"
            />
          </label>
        ) : (
          <p role="status" className="text-center">
            {msg && <span className="bg-slate-200 px-1 text-slate-900">{msg}</span>}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-0.5 px-2 pb-1 text-[0.8rem]">
        {keys.map(([k, name, f]) => (
          <button key={k} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => f()} className="whitespace-nowrap hover:underline max-sm:py-1">
            <span className="bg-slate-200 px-0.5 text-slate-900">{k}</span> {name}
          </button>
        ))}
      </div>
    </div>
  );
}

function count(text: string) {
  const n = text.split("\n").length - (text.endsWith("\n") ? 1 : 0);
  return `${text ? n : 0} line${n === 1 && text ? "" : "s"}`;
}
