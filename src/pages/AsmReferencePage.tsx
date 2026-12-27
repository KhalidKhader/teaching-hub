import { useSearchParams } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { InstructionSheet, type SheetTab } from "../components/asm/InstructionSheet";
import { asmLinks } from "../data/asm/links";

export default function AsmReferencePage() {
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";
  const tab = (params.get("tab") as SheetTab) || "instructions";
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">8086 Reference</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Instructions, directives, interrupts, ASCII codes and colors. Every example can be copied or opened in the simulator.</p>
      </header>
      <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <InstructionSheet key={`${tab}:${q}`} initialTab={tab} initialQuery={q} />
      </div>
      <section>
        <h2 className="mb-2 font-semibold">Original documents and online editors</h2>
        <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {asmLinks.map((l) => (
            <li key={l.url}>
              <a href={l.url} target="_blank" rel="noreferrer" className="flex h-full items-start gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900">
                <ExternalLink size={15} className="mt-0.5 shrink-0 text-indigo-500" />
                <span>
                  <b className="block">{l.title}</b>
                  <span className="text-slate-500">{l.note}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
