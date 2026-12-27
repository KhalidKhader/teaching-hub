// CodeMirror editor for TASM: highlighting, breakpoints (click a line number),
// the line about to run, and assembler errors.
import { useEffect, useRef } from "react";
import { EditorView, basicSetup } from "codemirror";
import { Compartment, EditorState, RangeSet, StateEffect, StateField } from "@codemirror/state";
import { Decoration, GutterMarker, gutter, keymap } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";
import { HighlightStyle, StreamLanguage, syntaxHighlighting } from "@codemirror/language";
import { oneDark } from "@codemirror/theme-one-dark";
import { tags } from "@lezer/highlight";
import { useSettings } from "../../context/SettingsContext";
import { MNEMONICS, REG16, REG8, SREG } from "../../lib/emu8086";

const REGS = new Set([...REG16, ...REG8, ...SREG]);
const DIRECTIVES = new Set(".model .stack .data .code .startup .exit .8086 db dw dd dup equ proc endp segment ends assume end org offset ptr byte word dword small tiny medium compact large near far short label seg length size type even title".split(" "));

const tasm = StreamLanguage.define<null>({
  startState: () => null,
  token(stream) {
    if (stream.eatSpace()) return null;
    if (stream.peek() === ";") {
      stream.skipToEnd();
      return "comment";
    }
    const q = stream.peek();
    if (q === "'" || q === '"') {
      stream.next();
      while (!stream.eol() && stream.next() !== q);
      return "string";
    }
    if (stream.match(/^\d\w*/)) return "number";
    const w = stream.match(/^[.@]?[A-Za-z_$?@][\w@$?]*/) as RegExpMatchArray | null;
    if (w) {
      const k = w[0].toLowerCase();
      if (REGS.has(k)) return "typeName";
      if (DIRECTIVES.has(k) || k === "@data") return "meta";
      if (MNEMONICS.has(k)) return "keyword";
      if (stream.peek() === ":") return "labelName";
      return "variableName";
    }
    stream.next();
    return null;
  },
  languageData: { commentTokens: { line: ";" } },
});

const colors = (dark: boolean) =>
  syntaxHighlighting(
    HighlightStyle.define([
      { tag: tags.keyword, color: dark ? "#c4b5fd" : "#7c3aed", fontWeight: "600" },
      { tag: tags.typeName, color: dark ? "#fda4af" : "#be123c", fontWeight: "600" },
      { tag: tags.meta, color: dark ? "#67e8f9" : "#0e7490" },
      { tag: tags.number, color: dark ? "#fcd34d" : "#b45309" },
      { tag: tags.string, color: dark ? "#86efac" : "#047857" },
      { tag: tags.comment, color: dark ? "#94a3b8" : "#64748b", fontStyle: "italic" },
      { tag: tags.labelName, color: dark ? "#93c5fd" : "#2563eb", fontWeight: "600" },
    ]),
  );

/* Current line, error line and breakpoints live in one state field. */
interface Marks {
  current: number | null;
  error: number | null;
  stops: Set<number>;
}
const setMarks = StateEffect.define<Marks>();
const marks = StateField.define<Marks>({
  create: () => ({ current: null, error: null, stops: new Set() }),
  update: (v, tr) => {
    for (const e of tr.effects) if (e.is(setMarks)) return e.value;
    return v;
  },
  provide: (f) =>
    EditorView.decorations.compute([f, "doc"], (state) => {
      const v = state.field(f);
      const at = (n: number | null) => (n && n <= state.doc.lines ? state.doc.line(n).from : null);
      const list = [];
      const cur = at(v.current);
      const err = at(v.error);
      if (cur !== null) list.push(Decoration.line({ class: "cm-asm-current" }).range(cur));
      if (err !== null) list.push(Decoration.line({ class: "cm-asm-error" }).range(err));
      return Decoration.set(list, true);
    }),
});
class Dot extends GutterMarker {
  toDOM() {
    const d = document.createElement("span");
    d.className = "cm-asm-dot";
    return d;
  }
}
const dot = new Dot();

export function AsmEditor(props: {
  value: string;
  onChange?: (v: string) => void;
  current?: number | null;
  error?: number | null;
  breakpoints?: Set<number>;
  onToggleBreakpoint?: (line: number) => void;
  fontSize: number;
  height?: string;
  readOnly?: boolean;
}) {
  const { theme } = useSettings();
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const comp = useRef({ theme: new Compartment(), font: new Compartment() });
  const cb = useRef(props);
  cb.current = props;
  const themed = () => (theme === "dark" ? [oneDark, colors(true)] : colors(false));
  const font = () => EditorView.theme({ "&": { fontSize: `${props.fontSize}px` } });

  useEffect(() => {
    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: props.value,
        extensions: [
          gutter({
            class: "cm-asm-breaks",
            markers: (w) => {
              const doc = w.state.doc;
              const stops = [...w.state.field(marks).stops].filter((n) => n <= doc.lines).sort((a, b) => a - b);
              return RangeSet.of(stops.map((n) => dot.range(doc.line(n).from)));
            },
            initialSpacer: () => dot,
            domEventHandlers: {
              mousedown: (w, line) => {
                cb.current.onToggleBreakpoint?.(w.state.doc.lineAt(line.from).number);
                return true;
              },
            },
          }),
          basicSetup,
          keymap.of([indentWithTab]),
          tasm,
          marks,
          comp.current.theme.of(themed()),
          comp.current.font.of(font()),
          EditorState.readOnly.of(!!props.readOnly),
          EditorView.contentAttributes.of({ "aria-label": "Assembly source code" }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) cb.current.onChange?.(u.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = v;
    return () => v.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== props.value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: props.value } });
  }, [props.value]);
  useEffect(() => {
    view.current?.dispatch({ effects: comp.current.theme.reconfigure(themed()) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme]);
  useEffect(() => {
    view.current?.dispatch({ effects: comp.current.font.reconfigure(font()) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.fontSize]);
  const stopKey = [...(props.breakpoints ?? [])].join();
  useEffect(() => {
    const v = view.current;
    if (!v) return;
    v.dispatch({ effects: setMarks.of({ current: props.current ?? null, error: props.error ?? null, stops: props.breakpoints ?? new Set() }) });
    // Keep the running line visible without moving the page itself.
    const n = props.error ?? props.current;
    if (n && n <= v.state.doc.lines) {
      const box = v.lineBlockAt(v.state.doc.line(n).from);
      const s = v.scrollDOM;
      if (box.top < s.scrollTop + 8 || box.bottom > s.scrollTop + s.clientHeight - 24) s.scrollTop = Math.max(0, box.top - s.clientHeight / 2);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.current, props.error, stopKey]);

  return <div ref={host} style={{ height: props.height ?? "24rem" }} className="overflow-hidden" />;
}
