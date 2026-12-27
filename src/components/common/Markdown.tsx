// Light markdown renderer for course content: paragraphs, "- " bullets,
// "1. " numbered lists (one level of nesting by 2-space indent), pipe tables,
// and inline `code`, **bold**, *italic*. No HTML passthrough (safe by design).
import { Fragment, type ReactNode } from "react";

function inline(text: string, keyBase = ""): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    const key = `${keyBase}-${k++}`;
    if (t.startsWith("`"))
      out.push(
        <code key={key} className={`rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] text-rose-700 dark:bg-slate-800 dark:text-rose-300 ${t.length <= 16 ? "whitespace-nowrap" : "break-words"}`}>
          {t.slice(1, -1)}
        </code>,
      );
    else if (t.startsWith("**")) out.push(<strong key={key} className="font-semibold">{inline(t.slice(2, -2), key)}</strong>);
    else out.push(<em key={key}>{inline(t.slice(1, -1), key)}</em>);
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

type Block =
  | { type: "p"; text: string }
  | { type: "ul" | "ol"; items: { text: string; children: string[] }[] }
  | { type: "table"; rows: string[][] }
  | { type: "code"; text: string };

function parse(src: string): Block[] {
  const lines = src.replace(/\r/g, "").split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.startsWith("```")) {
      const body: string[] = [];
      for (i++; i < lines.length && !lines[i].startsWith("```"); i++) body.push(lines[i]);
      i++;
      blocks.push({ type: "code", text: body.join("\n") });
      continue;
    }
    if (line.trim().startsWith("|")) {
      // `\|` is a pipe inside a cell.
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const cells = lines[i].trim().replace(/\\\|/g, "\0").replace(/^\||\|$/g, "").split("|").map((c) => c.trim().replaceAll("\0", "|"));
        if (!cells.every((c) => /^:?-{3,}:?$/.test(c))) rows.push(cells);
        i++;
      }
      blocks.push({ type: "table", rows });
      continue;
    }
    const listMatch = line.match(/^(\s*)(- |\d+\. )/);
    if (listMatch && listMatch[1].length === 0) {
      const type = listMatch[2] === "- " ? "ul" : "ol";
      const items: { text: string; children: string[] }[] = [];
      while (i < lines.length) {
        const l = lines[i];
        const top = l.match(/^(- |\d+\. )(.*)$/);
        const nested = l.match(/^\s{2,}(- |\d+\. )(.*)$/);
        if (top && (top[1] === "- ") === (type === "ul")) items.push({ text: top[2], children: [] });
        else if (nested && items.length) items[items.length - 1].children.push(nested[2]);
        else if (l.trim() && !top && !nested && items.length && /^\s+/.test(l)) items[items.length - 1].text += " " + l.trim();
        else break;
        i++;
      }
      blocks.push({ type, items });
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !lines[i].trim().startsWith("|") && !/^(- |\d+\. )/.test(lines[i])) {
      para.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: "p", text: para.join(" ") });
  }
  return blocks;
}

export function Markdown({ text, className = "" }: { text: string; className?: string }) {
  const blocks = parse(text);
  return (
    <div className={`space-y-3 leading-relaxed ${className}`}>
      {blocks.map((b, bi) => {
        if (b.type === "p") return <p key={bi}>{inline(b.text, `p${bi}`)}</p>;
        if (b.type === "code")
          return (
            <pre key={bi} className="overflow-x-auto rounded-lg bg-slate-100 px-3 py-2 font-mono text-[0.9em] dark:bg-slate-950">
              {b.text}
            </pre>
          );
        if (b.type === "table") {
          const [head, ...body] = b.rows;
          return (
            <div key={bi} className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
              <table className="w-full text-left text-[0.92em]">
                <thead className="bg-slate-100 dark:bg-slate-800">
                  <tr>
                    {head.map((c, ci) => (
                      <th key={ci} className="px-3 py-2 font-semibold">
                        {inline(c, `h${bi}${ci}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {body.map((r, ri) => (
                    <tr key={ri} className="border-t border-slate-200 dark:border-slate-700">
                      {r.map((c, ci) => (
                        <td key={ci} className="px-3 py-2 align-top">
                          {inline(c, `c${bi}${ri}${ci}`)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        const List = b.type === "ul" ? "ul" : "ol";
        return (
          <List key={bi} className={`space-y-1 pl-6 ${b.type === "ul" ? "list-disc" : "list-decimal"}`}>
            {b.items.map((it, ii) => (
              <li key={ii}>
                {inline(it.text, `l${bi}${ii}`)}
                {it.children.length > 0 && (
                  <ul className="mt-1 list-[circle] space-y-1 pl-6">
                    {it.children.map((c, ci) => (
                      <li key={ci}>{inline(c, `n${bi}${ii}${ci}`)}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </List>
        );
      })}
    </div>
  );
}

/** Inline-only markdown (for short labels, options, table cells). */
export function InlineMd({ text }: { text: string }) {
  return <Fragment>{inline(text, "i")}</Fragment>;
}
