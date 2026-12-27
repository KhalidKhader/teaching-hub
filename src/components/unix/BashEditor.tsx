// Script editor: highlighting, saved draft, font size like the other editors.
import { useEffect, useRef } from "react";
import { EditorView, basicSetup } from "codemirror";
import { Compartment, EditorState } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";
import { HighlightStyle, StreamLanguage, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { oneDark } from "@codemirror/theme-one-dark";
import { tags } from "@lezer/highlight";
import { useSettings } from "../../context/SettingsContext";
import { useStored } from "../../lib/storage";

const KW = new Set("if then elif else fi for while until do done case esac in select function time return break continue exit local export readonly declare".split(" "));

interface State {
  quote: "" | '"' | "'";
}
const bash = StreamLanguage.define<State>({
  startState: () => ({ quote: "" }),
  token(s, st) {
    if (st.quote === "'") {
      while (!s.eol()) if (s.next() === "'") return (st.quote = ""), "string";
      return "string";
    }
    if (s.match(/^\$(\{[^}]*\}|\w+|[@*#?$!-])/)) return "typeName";
    if (st.quote === '"') {
      if (s.eat('"')) return (st.quote = ""), "string";
      if (s.match(/^\\./)) return "string";
      s.next();
      s.match(/^[^"$\\]+/);
      return "string";
    }
    if (s.eatSpace()) return null;
    if (s.peek() === "#" && (s.sol() || /\s/.test(s.string[s.pos - 1]))) {
      s.skipToEnd();
      return "comment";
    }
    const q = s.peek();
    if (q === '"' || q === "'") {
      s.next();
      st.quote = q;
      return "string";
    }
    if (s.match(/^\d+\b/)) return "number";
    const w = s.match(/^[A-Za-z_][\w-]*/) as RegExpMatchArray | null;
    if (w) return KW.has(w[0]) ? "keyword" : s.peek() === "=" ? "labelName" : null;
    s.next();
    return null;
  },
  languageData: { commentTokens: { line: "#" } },
});
const colors = (dark: boolean) =>
  syntaxHighlighting(
    HighlightStyle.define([
      { tag: tags.keyword, color: dark ? "#c4b5fd" : "#7c3aed", fontWeight: "600" },
      { tag: tags.typeName, color: dark ? "#fda4af" : "#be123c", fontWeight: "600" },
      { tag: tags.number, color: dark ? "#fcd34d" : "#b45309" },
      { tag: tags.string, color: dark ? "#86efac" : "#047857" },
      { tag: tags.comment, color: dark ? "#94a3b8" : "#64748b", fontStyle: "italic" },
      { tag: tags.labelName, color: dark ? "#93c5fd" : "#2563eb" },
    ]),
  );

/** Uncontrolled: `value` is read when `id` changes. */
export function BashEditor({ id, value, onChange, onRun, height = "20rem", label }: { id: string; value: string; onChange: (v: string) => void; onRun?: () => void; height?: string; label: string }) {
  const { theme } = useSettings();
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const look = useRef(new Compartment());
  const size = useRef(new Compartment());
  const [font] = useStored<number>("editorFont", 15);
  const cb = useRef({ onChange, onRun });
  cb.current = { onChange, onRun };
  const lookOf = (dark: boolean) => (dark ? [oneDark, colors(true)] : colors(false));

  useEffect(() => {
    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: value,
        extensions: [
          keymap.of([{ key: "Mod-Enter", run: () => (cb.current.onRun?.(), true) }]),
          basicSetup,
          bash,
          indentUnit.of("  "),
          keymap.of([indentWithTab]),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({ "aria-label": label }),
          look.current.of(lookOf(theme === "dark")),
          size.current.of(EditorView.theme({ "&": { fontSize: `${font / 16}rem` } })),
          EditorView.updateListener.of((u) => u.docChanged && cb.current.onChange(u.state.doc.toString())),
        ],
      }),
    });
    view.current = v;
    return () => v.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  useEffect(() => {
    view.current?.dispatch({ effects: look.current.reconfigure(lookOf(theme === "dark")) });
  }, [theme]);
  useEffect(() => {
    view.current?.dispatch({ effects: size.current.reconfigure(EditorView.theme({ "&": { fontSize: `${font / 16}rem` } })) });
  }, [font]);
  return <div ref={host} style={{ height }} className="overflow-hidden" />;
}
