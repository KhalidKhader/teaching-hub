// Shows a document line by line (light markdown) with optional highlights.
// Unlike Markdown, it keeps every line break, as an email or a CV needs.
import type { ReactNode } from "react";
import { splitRanges, type Range } from "../../lib/writing";

export interface Mark extends Range {
  id: number;
  className: string;
}

/** Styled pieces of text[from, to) without the markdown signs. */
function inline(text: string, from: number, to: number, cls = ""): (Range & { cls: string })[] {
  const out: (Range & { cls: string })[] = [];
  let last = from;
  for (const m of text.slice(from, to).matchAll(/`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*\*/g)) {
    const start = from + m.index;
    const end = start + m[0].length;
    if (start > last) out.push({ start: last, end: start, cls });
    if (m[0][0] === "`") out.push({ start: start + 1, end: end - 1, cls: `${cls} font-mono text-[0.92em]` });
    else if (m[0].startsWith("**")) out.push(...inline(text, start + 2, end - 2, `${cls} font-semibold`));
    else out.push(...inline(text, start + 1, end - 1, `${cls} italic`));
    last = end;
  }
  if (last < to) out.push({ start: last, end: to, cls });
  return out;
}

export function DocText({ text, marks = [], onMark, className = "" }: { text: string; marks?: Mark[]; onMark?: (id: number) => void; className?: string }) {
  const render = (from: number, to: number) =>
    inline(text, from, to).flatMap((r) =>
      splitRanges(r.start, r.end, marks).map((s) => {
        const mark = s.marks[0];
        const piece = text.slice(s.start, s.end);
        if (!mark) return r.cls ? <span key={s.start} className={r.cls}>{piece}</span> : piece;
        return (
          <mark key={s.start} onClick={() => onMark?.(mark.id)} className={`cursor-pointer rounded-sm px-0.5 text-inherit ${r.cls} ${mark.className}`}>
            {piece}
          </mark>
        );
      }),
    );

  const blocks: ReactNode[] = [];
  let rows: { start: number; line: string }[] = [];
  const endTable = () => {
    if (!rows.length) return;
    const [head, ...body] = rows.map(({ start, line }) => {
      const cells: Range[] = [];
      for (const m of line.matchAll(/\|([^|]*)(?=\|)/g)) cells.push({ start: start + m.index + 1, end: start + m.index + 1 + m[1].length });
      return cells;
    });
    blocks.push(
      <div key={`t${head[0]?.start}`} className="my-1 overflow-x-auto">
        <table className="w-full text-left text-[0.92em]">
          <thead>
            <tr>
              {head.map((c) => (
                <th key={c.start} className="border border-slate-300 px-2 py-1 font-semibold dark:border-slate-700">
                  {render(c.start, c.end)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map((r, i) => (
              <tr key={i}>
                {r.map((c) => (
                  <td key={c.start} className="border border-slate-300 px-2 py-1 align-top dark:border-slate-700">
                    {render(c.start, c.end)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>,
    );
    rows = [];
  };

  let start = 0;
  for (const line of text.split("\n")) {
    const end = start + line.length;
    if (/^\s*\|/.test(line)) {
      if (!/^[\s|:-]+$/.test(line)) rows.push({ start, line });
    } else {
      endTable();
      const item = line.match(/^(\s*)(-|\d+\.)\s+/);
      if (!line.trim()) blocks.push(<div key={start} className="h-3" />);
      else if (item)
        blocks.push(
          <div key={start} className={`flex gap-2 ${item[1] ? "pl-9" : "pl-3"}`}>
            <span className="shrink-0">{item[2] === "-" ? "•" : item[2]}</span>
            <span className="min-w-0">{render(start + item[0].length, end)}</span>
          </div>,
        );
      else blocks.push(<div key={start}>{render(start, end)}</div>);
    }
    start = end + 1;
  }
  endTable();
  return <div className={`leading-relaxed break-words ${className}`}>{blocks}</div>;
}

/** Highlight for the first place where `part` appears in `text`. */
export function markOf(text: string, part: string, id: number, className: string): Mark[] {
  const start = text.indexOf(part);
  return part && start >= 0 ? [{ start, end: start + part.length, id, className }] : [];
}

/** Text without bold signs, for copying into an email or a form. */
export const plainText = (text: string) => text.replace(/\*\*/g, "");
