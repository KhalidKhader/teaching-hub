// Two-week plan to the final, with a list of the weakest modules of this student.
import { Link } from "react-router-dom";
import { CheckCircle2, Circle } from "lucide-react";
import { unixLessons } from "../data/unix";
import { planDays } from "../data/unix/plan";
import { useProgress } from "../lib/progress";
import { useStored } from "../lib/storage";
import { InlineMd } from "../components/common/Markdown";
import { Badge, Callout, Card, ProgressBar } from "../components/common/ui";

export default function UnixPlanPage() {
  const [done, setDone] = useStored<Record<string, boolean>>("unixPlan", {});
  const [drills] = useStored<Record<string, boolean>>("unixDrills", {});
  const { state } = useProgress();
  const all = planDays.flatMap((d, i) => d.tasks.map((_, j) => `${i}.${j}`));
  const n = all.filter((k) => done[k]).length;
  const rows = unixLessons
    .map((l) => {
      const solved = l.drills.filter((_, i) => drills[`${l.id}:${i}`]).length;
      const labs = l.labs.filter((x) => state.labsPassed[x.id]).length;
      const quiz = state.quizBest[l.id];
      return { l, solved, labs, quiz, score: (solved / l.drills.length) * 0.5 + (labs / l.labs.length) * 0.2 + ((quiz ?? 0) / 20) * 0.3 };
    })
    .sort((a, b) => a.score - b.score || Number(a.l.part === "midterm") - Number(b.l.part === "midterm"));
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Plan for the final exam</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Twelve study days of 60 to 90 minutes. Two free days are left for the last lecture and for the topics that need more time.</p>
      </header>
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-1 flex h-9 overflow-hidden rounded-lg text-sm font-semibold text-white">
              <span className="flex items-center justify-center bg-sky-600" style={{ width: "75%" }}>
                Labs 8–14 · 75%
              </span>
              <span className="flex items-center justify-center bg-amber-700" style={{ width: "25%" }}>
                Midterm · 25%
              </span>
            </div>
            <p className="text-sm text-slate-500">Share of the final exam. Plan your time in the same way.</p>
          </div>
          <div>
            <div className="mb-1 flex justify-between text-sm">
              <span>Plan completed</span>
              <span className="font-mono">
                {n}/{all.length}
              </span>
            </div>
            <ProgressBar value={n / all.length} accent="sky" />
          </div>
        </div>
      </Card>
      <Callout tone="tip" text="**Only a few days left?** Do the drills of Labs 10, 11, 12 and 13 first, then one practice final in exam mode. Read only the cards that explain your mistakes." />
      <ol className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {planDays.map((d, i) => {
          const ready = d.tasks.every((_, j) => done[`${i}.${j}`]);
          return (
            <li key={i}>
              <Card className="h-full">
                <div className="flex items-center gap-2">
                  <Badge tone={ready ? "green" : "indigo"}>Day {i + 1}</Badge>
                  <h2 className="font-semibold">{d.title}</h2>
                </div>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  <InlineMd text={d.why} />
                </p>
                <ul className="mt-3 space-y-2">
                  {d.tasks.map((t, j) => {
                    const k = `${i}.${j}`;
                    return (
                      <li key={k} className="flex items-start gap-2">
                        <button type="button" aria-pressed={!!done[k]} aria-label={`Done: ${t.text}`} onClick={() => setDone((x) => ({ ...x, [k]: !x[k] }))} className="mt-0.5 shrink-0">
                          {done[k] ? <CheckCircle2 size={19} className="text-emerald-500" /> : <Circle size={19} className="text-slate-400" />}
                        </button>
                        <Link to={t.to} className={`text-sm hover:text-indigo-700 hover:underline dark:hover:text-indigo-300 ${done[k] ? "text-slate-400 line-through" : ""}`}>
                          <InlineMd text={t.text} />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </li>
          );
        })}
      </ol>
      <Card>
        <h2 className="font-semibold">Where to continue</h2>
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">Your weakest modules are at the top. The list uses the drills, labs and quizzes that you solved in this browser.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="py-1.5 pr-3 font-medium">Module</th>
                <th className="py-1.5 pr-3 font-medium">Drills</th>
                <th className="py-1.5 pr-3 font-medium">Lab tasks</th>
                <th className="py-1.5 pr-3 font-medium">Quiz</th>
                <th className="w-32 py-1.5 font-medium">Ready</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ l, solved, labs, quiz, score }) => (
                <tr key={l.id} className="border-t border-slate-200 dark:border-slate-800">
                  <td className="py-1.5 pr-3">
                    <Link to={`/unix/lesson/${l.number}`} className="hover:underline">
                      <b>{l.tag}</b>: {l.title}
                    </Link>
                  </td>
                  <td className="py-1.5 pr-3 font-mono">
                    {solved}/{l.drills.length}
                  </td>
                  <td className="py-1.5 pr-3 font-mono">
                    {labs}/{l.labs.length}
                  </td>
                  <td className="py-1.5 pr-3 font-mono">{quiz === undefined ? "–" : `${quiz}/20`}</td>
                  <td className="py-1.5">
                    <ProgressBar value={score} accent="sky" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
