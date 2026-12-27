import { useEffect, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FileText, PenLine, Quote, Search, Type } from "lucide-react";
import { twTemplates } from "../data/tw";
import { informal, polite, vague, wordy } from "../data/tw/phrases";
import { buildReference, SOURCES, type SourceType } from "../lib/ieee";
import { CodeBlock, CopyButton } from "../components/common/CodeBlock";
import { Markdown } from "../components/common/Markdown";
import { Card, SectionTitle, Tabs } from "../components/common/ui";
import { IeeeBuilder, Reference } from "../components/tw/IeeeBuilder";

type Tab = "phrases" | "ieee" | "templates";

const match = (q: string, ...text: string[]) => {
  const all = text.join(" ").toLowerCase();
  return q.toLowerCase().split(/\s+/).every((w) => all.includes(w));
};

function Table({ title, sub, head, rows }: { title: string; sub: string; head: string[]; rows: ReactNode[][] }) {
  if (!rows.length) return null;
  return (
    <Card>
      <SectionTitle sub={sub}>{title}</SectionTitle>
      <table className="w-full table-fixed text-left text-sm break-words">
        <thead>
          <tr className="text-slate-500">
            {head.map((h) => (
              <th key={h} className="py-1 pr-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-slate-200 dark:border-slate-800">
              {r.map((c, k) => (
                <td key={k} className="py-1.5 pr-3 align-top">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function Phrases({ q }: { q: string }) {
  const rows = (list: typeof wordy) =>
    list
      .filter((p) => match(q, p.from, p.to, p.note ?? ""))
      .map((p) => [
        p.from,
        <>
          <b className="font-medium">{p.to || "(delete it)"}</b>
          {p.note && <span className="block text-slate-500">{p.note}</span>}
        </>,
      ]);
  const kind = polite.map((g) => ({ ...g, phrases: g.phrases.filter((p) => match(q, g.purpose, p)) })).filter((g) => g.phrases.length);
  const tables = [rows(wordy), rows(informal), vague.filter((v) => match(q, v.word, v.ask, v.example)).map((v) => [v.word, <>{v.ask}<span className="block text-slate-500">{v.example}</span></>])];
  if (!kind.length && tables.every((t) => !t.length)) return <p className="py-6 text-center text-slate-500">Nothing matches “{q}”. Try a shorter word.</p>;
  return (
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
      {kind.length > 0 && (
        <Card className="xl:col-span-2">
          <SectionTitle sub="Complete sentences. Change the details to fit your message.">Polite phrases</SectionTitle>
          <div className="grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
            {kind.map((g) => (
              <div key={g.purpose} className="min-w-0">
                <h3 className="mb-1 font-semibold">{g.purpose}</h3>
                <ul className="text-sm">
                  {g.phrases.map((p) => (
                    <li key={p} className="flex items-start gap-1 border-t border-slate-200 py-1 dark:border-slate-800">
                      <span className="min-w-0 flex-1 py-0.5">{p}</span>
                      <CopyButton text={p} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>
      )}
      <Table title="Wordy to concise" sub="The studio marks these phrases." head={["Instead of", "Write"]} rows={tables[0]} />
      <div className="space-y-5">
        <Table title="Informal to professional" sub="Fine in a chat. Change them in an email or a report." head={["Instead of", "Write"]} rows={tables[1]} />
        <Table title="Vague words" sub="Ask the question, then write the answer." head={["Word", "Ask yourself"]} rows={tables[2]} />
      </div>
    </div>
  );
}

const GUIDE = `- Cite with a number in square brackets, before the full stop: The method is faster [1].
- Number the sources in the order they first appear. Use the same number every time you cite the same source.
- Cite several sources like this: [1], [3] or [2]-[5]. Name a page like this: [1, p. 12].
- The number can be a noun: As shown in [2], the error is small.
- Put one numbered list with the title **References** at the end. Every entry must be cited in the text.
- Write initials before the family name: E. F. Codd. For more than six authors, write the first author and *et al.*
- Put article, paper and page titles in quotation marks. Put titles of books, journals and conferences in *italics*.
- Cite facts, figures, code and ideas that are not yours, also when you use your own words.`;

function Ieee() {
  return (
    <div className="space-y-5">
      <IeeeBuilder />
      <Card>
        <SectionTitle>Quick guide</SectionTitle>
        <Markdown text={GUIDE} />
      </Card>
      <Card>
        <SectionTitle sub="Leave out a part that the source does not have, such as an issue number.">Patterns</SectionTitle>
        <dl className="space-y-4">
          {(Object.keys(SOURCES) as SourceType[]).map((t) => (
            <div key={t}>
              <dt className="font-semibold">{SOURCES[t].name}</dt>
              <dd className="text-sm text-slate-500">
                <Reference pieces={buildReference(t, {})} />
              </dd>
              <dd className="mt-1">
                <Reference pieces={buildReference(t, SOURCES[t].example)} />
              </dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}

function Templates({ q }: { q: string }) {
  const found = twTemplates.filter((t) => match(q, t.name, t.use, t.text));
  if (!found.length) return <p className="py-6 text-center text-slate-500">Nothing matches “{q}”. Try a shorter word.</p>;
  return (
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
      {found.map((t) => (
        <Card key={t.id} className="min-w-0">
          <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1 basis-48">
              <h2 className="font-semibold">{t.name}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">{t.use}</p>
            </div>
            <Link to={`/tw/studio?template=${t.id}`} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500">
              <PenLine size={15} /> Use in the studio
            </Link>
          </div>
          <div className="max-h-96 overflow-y-auto">
            <CodeBlock code={t.text} lang="prose" title={t.id} />
          </div>
        </Card>
      ))}
    </div>
  );
}

export default function TwReferencePage() {
  const [params, setParams] = useSearchParams();
  const tab = (params.get("tab") as Tab) || "phrases";
  const query = params.get("q") ?? "";
  const [q, setQ] = useState(query);
  // Links from the global search and the tabs change the address.
  useEffect(() => setQ(query), [query, tab]);
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Writing Reference</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Better phrases, IEEE references and document templates.</p>
      </header>
      <Tabs<Tab>
        tabs={[
          { id: "phrases", label: "Phrase bank", icon: <Type size={16} /> },
          { id: "ieee", label: "IEEE references", icon: <Quote size={16} /> },
          { id: "templates", label: "Templates", icon: <FileText size={16} /> },
        ]}
        active={tab}
        onChange={(t) => setParams(t === "phrases" ? {} : { tab: t }, { replace: true })}
      />
      {tab !== "ieee" && (
        <label className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-900">
          <Search size={16} className="shrink-0 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
            placeholder={tab === "phrases" ? "Search, e.g. because or apology" : "Search, e.g. email or report"}
            aria-label="Search"
            className="w-full bg-transparent py-2 outline-none"
          />
        </label>
      )}
      {tab === "phrases" && <Phrases q={q.trim()} />}
      {tab === "ieee" && <Ieee />}
      {tab === "templates" && <Templates q={q.trim()} />}
    </div>
  );
}
