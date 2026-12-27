import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowRight, ChevronLeft } from "lucide-react";
import type { UnixExam } from "../types/content";
import { getUnixExam, unixExams } from "../data/unix/exams";
import { ExamRunner, examTotals } from "../components/unix/ExamRunner";
import { useStored } from "../lib/storage";
import { Badge } from "../components/common/ui";
import { InlineMd } from "../components/common/Markdown";

function ExamCard({ exam: e, best }: { exam: UnixExam; best?: number }) {
  const { marks, bonus } = examTotals(e);
  return (
    <Link to={`/unix/exams/${e.id}`} className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700">
      <h3 className="text-lg font-semibold group-hover:text-indigo-700 dark:group-hover:text-indigo-300">{e.title}</h3>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        <InlineMd text={e.about} />
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
        <Badge>
          {marks} marks{bonus ? ` + ${bonus} bonus` : ""}
        </Badge>
        <Badge>{e.minutes} minutes</Badge>
        {best !== undefined && (
          <Badge tone="green">
            best {best}/{marks}
          </Badge>
        )}
        <ArrowRight size={16} className="ml-auto text-slate-400" />
      </div>
    </Link>
  );
}

export default function UnixExamsPage() {
  const { id } = useParams();
  const [best] = useStored<Record<string, number>>("examBest", {});
  if (id) {
    const exam = getUnixExam(id);
    if (!exam) return <Navigate to="/unix/exams" replace />;
    return (
      <div className="space-y-5">
        <header>
          <Link to="/unix/exams" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:underline">
            <ChevronLeft size={15} /> All exams
          </Link>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">{exam.title}</h1>
        </header>
        <ExamRunner key={exam.id} exam={exam} />
      </div>
    );
  }
  const group = (title: string, sub: string, kind: UnixExam["kind"]) => {
    const list = unixExams.filter((e) => e.kind === kind);
    if (!list.length) return null;
    return (
      <section>
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="mb-3 text-slate-600 dark:text-slate-400">{sub}</p>
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((e) => (
            <ExamCard key={e.id} exam={e} best={best[e.id]} />
          ))}
        </div>
      </section>
    );
  };
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Exam practice</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Commands and scripts are graded by running them. You compare written answers with the key points yourself.</p>
      </header>
      {group("Practice for the final", "75% from Labs 8 to 14 and 25% from the midterm material in the two practice finals. The questions are examples, not the questions of the real exam.", "practice")}
      {group("Midterm exams with official answers", "Use them for the 25% part of the final.", "past")}
    </div>
  );
}
