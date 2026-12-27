import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ClipboardCheck } from "lucide-react";
import type { TwTask } from "../types/content";
import { Card } from "../components/common/ui";
import { Studio } from "../components/tw/Studio";
import { Rubric } from "../components/tw/TaskBench";

const item = (clo: string) => (points: number, text: string) => ({ clo, points, text });
const [one, two, three] = ["CSLO1", "CSLO2", "CSLO3"].map(item);

/** General self-check for each group of documents in the course outcomes. */
const CHECKS: Record<string, { label: string; rubric: TwTask["rubric"] }> = {
  CSLO1: {
    label: "Email, memo, CV, cover letter",
    rubric: [
      one(4, "The first lines tell the reader who I am and what I want."),
      one(4, "The reader knows what to do next and by when."),
      one(3, "Every paragraph or section has one topic."),
      one(3, "The tone is polite and fits the reader."),
      one(3, "Names, dates, numbers and attachments are correct."),
      one(3, "I checked spelling, grammar and capital letters."),
    ],
  },
  CSLO2: {
    label: "Report, proposal",
    rubric: [
      two(4, "The summary gives the main result or request on its own."),
      two(4, "The sections follow a clear order and the headings describe their content."),
      two(4, "Facts and numbers support every conclusion."),
      two(3, "Every source is cited and appears in the reference list."),
      two(3, "Figures and tables have captions, and the text refers to them."),
      two(2, "I removed words and details that the reader does not need."),
    ],
  },
  CSLO3: {
    label: "Presentation",
    rubric: [
      three(4, "I can say my main message in one sentence."),
      three(4, "Every slide has one idea, and the title states it."),
      three(4, "The slides show short text or a visual, not full paragraphs."),
      three(3, "The opening gives the audience a reason to listen."),
      three(3, "The end repeats the main message and says what comes next."),
      three(2, "I rehearsed aloud and finished on time."),
    ],
  },
};

export default function TwStudioPage() {
  const [params] = useSearchParams();
  const [kind, setKind] = useState("CSLO1");
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Writing Studio</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Write any document, start from a template, and check your text. Your draft stays in this browser.</p>
      </header>
      <div className="@container">
        <div className="grid grid-cols-1 items-start gap-5 @4xl:grid-cols-[1fr_20rem]">
          <Studio id="studio" template={params.get("template") ?? undefined} />
          <Card>
            <h2 className="mb-3 flex items-center gap-2 font-semibold">
              <ClipboardCheck size={17} /> Self-check
            </h2>
            <select aria-label="Kind of document" value={kind} onChange={(e) => setKind(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950">
              {Object.entries(CHECKS).map(([id, c]) => (
                <option key={id} value={id}>
                  {c.label}
                </option>
              ))}
            </select>
            <div className="mt-3">
              <Rubric key={kind} id={`studio-${kind}`} items={CHECKS[kind].rubric} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
