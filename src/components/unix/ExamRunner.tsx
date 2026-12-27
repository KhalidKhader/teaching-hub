// Takes an exam: with a clock and one submission, or as open practice where
// every part can be checked at once. Commands and scripts are graded by running.
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ClipboardCheck, Clock, RotateCcw, Send, XCircle } from "lucide-react";
import type { ExamPart, UnixExam, UnixTask } from "../../types/content";
import { createMachine, run } from "../../lib/shell";
import { linesOf, runChecks, saveFile, type Verdict } from "../../lib/shell/grade";
import { useStored } from "../../lib/storage";
import { CodeBlock } from "../common/CodeBlock";
import { InlineMd, Markdown } from "../common/Markdown";
import { Reveal } from "../common/Reveal";
import { Badge, Callout, Card } from "../common/ui";
import { Output } from "./Ansi";
import { BashEditor } from "./BashEditor";
import { CommandAnswer, CommandInput, StartFiles, VerdictView, safeGrade } from "./CommandDrill";

export interface ExamAttempt {
  mode: "exam" | "practice" | null;
  startedAt: number;
  submittedAt: number;
  answers: Record<string, string>;
  /** Key points that the student ticked in written answers. */
  points: Record<string, number[]>;
  /** Practice: parts that were checked. */
  checked: Record<string, boolean>;
}
const EMPTY: ExamAttempt = { mode: null, startedAt: 0, submittedAt: 0, answers: {}, points: {}, checked: {} };
export const examKey = (id: string) => `exam:${id}`;

const tidy = (s: string) => s.replace(/\r/g, "").split("\n").map((l) => l.trimEnd()).join("\n").trim();
const quarter = (x: number) => Math.round(x * 4) / 4;
const marksText = (n: number) => `${n} mark${n === 1 ? "" : "s"}`;

interface Result {
  marks: number;
  /** Null while a written answer waits for the student's own check. */
  ok: boolean | null;
  verdict?: Verdict;
  tasks?: boolean[];
  screen?: string;
}

export function gradeScript(p: { file: string; setup?: string; checks: UnixTask[] }, code: string): { tasks: boolean[]; screen: string } {
  try {
    const m = createMachine({ setup: p.setup, interactive: true });
    saveFile(m, p.file, code);
    run(m, `chmod +x '${p.file}'`);
    const tasks = runChecks(m, p.checks);
    const r = run(m.clone(), `bash '${p.file}'`, { input: linesOf("") });
    return { tasks, screen: r.all + (r.stopped ? `\nStopped: ${r.stopped}` : "") };
  } catch (e) {
    return { tasks: p.checks.map(() => false), screen: (e as Error).message };
  }
}

function grade(p: ExamPart, answer: string | undefined, points: number[] | undefined): Result {
  switch (p.kind) {
    case "mcq": {
      const ok = answer !== undefined && Number(answer) === p.answer;
      return { ok, marks: ok ? p.marks : 0 };
    }
    case "output": {
      const ok = tidy(answer ?? "") === tidy(p.answer);
      return { ok, marks: ok ? p.marks : 0 };
    }
    case "command": {
      if (!answer?.trim()) return { ok: false, marks: 0 };
      const verdict = safeGrade(p, answer);
      return { ok: verdict.ok, marks: verdict.ok ? p.marks : 0, verdict };
    }
    case "script": {
      if (!answer || tidy(answer) === tidy(p.starter)) return { ok: false, marks: 0 };
      const g = gradeScript(p, answer);
      const n = g.tasks.filter(Boolean).length;
      return { ok: n === g.tasks.length, marks: quarter((p.marks * n) / g.tasks.length), ...g };
    }
    case "written":
      if (!points) return { ok: answer?.trim() ? null : false, marks: 0 };
      return { ok: points.length === p.points.length, marks: quarter((p.marks * points.length) / p.points.length) };
  }
}

const partKey = (q: number, p: number) => `${q}.${p}`;

function PartView(props: { part: ExamPart; id: string; examId: string; n: number; answer?: string; points?: number[]; open: boolean; practice: boolean; onAnswer: (v: string) => void; onPoints: (v: number[]) => void; onCheck: () => void }) {
  const { part: p, answer, points, open } = props;
  // Running commands is only needed for the parts that are open.
  const r = useMemo(() => (open ? grade(p, answer, points) : null), [open, p, answer, points]);
  const locked = open && !props.practice;
  return (
    <div className="border-t border-slate-200 pt-4 first:border-0 first:pt-0 dark:border-slate-800">
      <div className="mb-2 flex items-start gap-3">
        <span className="mt-0.5 font-mono text-sm text-slate-400">{props.n}.</span>
        <div className="min-w-0 flex-1">
          <Markdown text={p.prompt} />
        </div>
        <span className="flex shrink-0 flex-col items-end gap-1">
          <Badge>{r ? `${r.marks}/${p.marks}` : marksText(p.marks)}</Badge>
          {r?.ok === true && <CheckCircle2 size={18} className="text-emerald-500" aria-label="Correct" />}
          {r?.ok === false && <XCircle size={18} className="text-rose-500" aria-label="Not correct" />}
        </span>
      </div>
      <div className="space-y-3 sm:ml-7">
        {p.kind === "mcq" && (
          <div className="grid gap-2">
            {p.options.map((o, i) => {
              const picked = answer === String(i);
              const tone = open && i === p.answer ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40" : open && picked ? "border-rose-500 bg-rose-50 dark:bg-rose-950/40" : picked ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40" : "border-slate-200 hover:border-indigo-300 dark:border-slate-700";
              return (
                <label key={i} className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-2 ${tone}`}>
                  <input type="radio" name={`${props.examId}-${props.id}`} className="mt-1 accent-indigo-600" checked={picked} disabled={locked} onChange={() => props.onAnswer(String(i))} />
                  <span className="font-mono text-sm text-slate-400">{String.fromCharCode(65 + i)}</span>
                  <span className="min-w-0">
                    <InlineMd text={o} />
                  </span>
                </label>
              );
            })}
          </div>
        )}
        {p.kind === "command" && (
          <>
            <StartFiles setup={p.setup} />
            {p.input !== undefined && <p className="text-sm text-slate-500">When the command asks, the site types: {linesOf(p.input).join(", ")}</p>}
            <CommandInput value={answer ?? ""} onChange={props.onAnswer} onRun={props.practice ? props.onCheck : undefined} disabled={locked} label={`Your command, part ${props.n}`} />
          </>
        )}
        {p.kind === "script" && (
          <>
            <StartFiles setup={p.setup} />
            <div className="overflow-hidden rounded-xl border border-slate-300 dark:border-slate-700">
              <div className="border-b border-slate-200 px-3 py-1 font-mono text-xs text-slate-500 dark:border-slate-700">{p.file}</div>
              {locked ? <CodeBlock code={answer ?? p.starter} lang="bash" title="your script" className="rounded-none border-0" /> : <BashEditor id={`${props.examId}${props.id}`} label={`Script ${p.file}`} value={answer ?? p.starter} onChange={props.onAnswer} height="18rem" />}
            </div>
          </>
        )}
        {p.kind === "output" && (
          <div className="grid gap-3 lg:grid-cols-2">
            <CodeBlock code={p.code} lang="bash" title="script" />
            <label className="block text-sm text-slate-500">
              Exact output
              <textarea
                value={answer ?? ""}
                disabled={locked}
                rows={Math.max(4, p.answer.split("\n").length + 1)}
                onChange={(e) => props.onAnswer(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                spellCheck={false}
                autoCapitalize="off"
                className="mt-1 block w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
          </div>
        )}
        {p.kind === "written" && (
          <textarea
            value={answer ?? ""}
            disabled={locked}
            rows={4}
            aria-label={`Your answer, part ${props.n}`}
            onChange={(e) => props.onAnswer(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
            placeholder="Write your answer…"
            className="block w-full rounded-xl border border-slate-300 bg-white p-3 dark:border-slate-700 dark:bg-slate-950"
          />
        )}

        {props.practice && !open && (
          <button type="button" onClick={props.onCheck} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500">
            <ClipboardCheck size={15} /> {p.kind === "written" ? "Compare with the key points" : "Check"}
          </button>
        )}
        {r?.verdict && <VerdictView verdict={r.verdict} />}
        {open && p.kind === "command" && !answer?.trim() && <p className="text-sm text-slate-500">No command was written.</p>}
        {r?.tasks && p.kind === "script" && (
          <div className="grid gap-3 lg:grid-cols-2">
            <ul className="space-y-1 text-sm">
              {p.checks.map((c, i) => (
                <li key={i} className="flex gap-2">
                  {r.tasks![i] ? <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-500" aria-label="Passed" /> : <XCircle size={16} className="mt-0.5 shrink-0 text-rose-500" aria-label="Failed" />}
                  <span>
                    <InlineMd text={c.text} />
                  </span>
                </li>
              ))}
            </ul>
            <div className="min-w-0 rounded-xl bg-slate-950 px-3 py-2 text-slate-100">
              <div className="mb-1 text-xs text-slate-500">your script, started without arguments or input</div>
              {r.screen ? <Output text={r.screen} /> : <span className="text-sm text-slate-500">prints nothing</span>}
            </div>
          </div>
        )}
        {open && p.kind === "written" && (
          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <div className="mb-1 text-sm font-semibold">Which key points does your answer contain?</div>
            {p.points.map((x, i) => (
              <label key={i} className="flex cursor-pointer items-start gap-2 py-0.5 text-sm">
                <input type="checkbox" className="mt-1 accent-emerald-600" checked={!!points?.includes(i)} onChange={(e) => props.onPoints(e.target.checked ? [...(points ?? []), i] : (points ?? []).filter((k) => k !== i))} />
                <span>
                  <InlineMd text={x} />
                </span>
              </label>
            ))}
          </div>
        )}
        {(open || props.practice) && (
          <Reveal label="Reveal the answer">
            {p.kind === "command" ? (
              <CommandAnswer drill={p} />
            ) : p.kind === "script" ? (
              <CodeBlock code={p.solution} lang="bash" title={`${p.file}, one solution`} />
            ) : p.kind === "written" ? (
              <Markdown text={p.answer} />
            ) : (
              <>
                {p.kind === "mcq" ? (
                  <p className="mb-1 font-medium">
                    {String.fromCharCode(65 + p.answer)}. <InlineMd text={p.options[p.answer]} />
                  </p>
                ) : (
                  <CodeBlock code={p.answer} lang="text" title="output" lineNumbers={false} className="mb-2" />
                )}
                <Markdown text={p.explanation} className="text-sm" />
              </>
            )}
          </Reveal>
        )}
      </div>
    </div>
  );
}

export function examTotals(exam: UnixExam) {
  const sum = (bonus: boolean) => exam.questions.filter((q) => !!q.bonus === bonus).reduce((s, q) => s + q.parts.reduce((t, p) => t + p.marks, 0), 0);
  return { marks: sum(false), bonus: sum(true) };
}

function Countdown({ until, onEnd }: { until: number; onEnd: () => void }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, Math.round((until - now) / 1000));
  useEffect(() => {
    if (left === 0) onEnd();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left === 0]);
  return (
    <span className={`inline-flex items-center gap-1.5 font-mono text-lg font-semibold ${left < 300 ? "text-rose-600 dark:text-rose-400" : ""}`} role="timer">
      <Clock size={18} /> {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
    </span>
  );
}

export function ExamRunner({ exam }: { exam: UnixExam }) {
  const [stored, setA] = useStored<ExamAttempt>(examKey(exam.id), EMPTY);
  const [, setBest] = useStored<Record<string, number>>("examBest", {});
  const a = { ...EMPTY, ...stored };
  const [late, setLate] = useState(false);
  const patch = (f: (p: ExamAttempt) => Partial<ExamAttempt>) => setA((p) => ({ ...EMPTY, ...p, ...f({ ...EMPTY, ...p }) }));
  const { marks, bonus } = examTotals(exam);
  const done = a.submittedAt > 0;
  const total = useMemo(() => {
    if (!done) return null;
    let main = 0;
    let extra = 0;
    let open = 0;
    exam.questions.forEach((q, i) =>
      q.parts.forEach((p, j) => {
        const r = grade(p, a.answers[partKey(i, j)], a.points[partKey(i, j)]);
        if (r.ok === null) open++;
        if (q.bonus) extra += r.marks;
        else main += r.marks;
      }),
    );
    return { main, extra, open };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, stored, exam]);
  useEffect(() => {
    if (total && a.mode === "exam") setBest((b) => ({ ...b, [exam.id]: Math.max(b[exam.id] ?? 0, total.main + total.extra) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  if (!a.mode)
    return (
      <Card className="space-y-4">
        <Markdown text={exam.about} />
        <div className="grid gap-4 md:grid-cols-2">
          <button type="button" onClick={() => patch(() => ({ mode: "exam", startedAt: Date.now() }))} className="rounded-2xl border-2 border-indigo-400 p-5 text-left hover:bg-indigo-50 dark:hover:bg-indigo-950/40">
            <b className="flex items-center gap-2 text-lg">
              <Clock size={19} /> Exam mode
            </b>
            <span className="mt-1 block text-sm text-slate-600 dark:text-slate-400">
              {exam.minutes} minutes, no answers until you submit. Do this when you have finished the review.
            </span>
          </button>
          <button type="button" onClick={() => patch(() => ({ mode: "practice", startedAt: Date.now() }))} className="rounded-2xl border-2 border-slate-300 p-5 text-left hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/60">
            <b className="flex items-center gap-2 text-lg">
              <ClipboardCheck size={19} /> Practice mode
            </b>
            <span className="mt-1 block text-sm text-slate-600 dark:text-slate-400">No clock. Check each part, correct it and read the explanation.</span>
          </button>
        </div>
      </Card>
    );

  const submit = () => patch(() => ({ submittedAt: Date.now() }));
  const count = exam.questions.reduce((n, q) => n + q.parts.length, 0);
  const answered = exam.questions.reduce((n, q, i) => n + q.parts.filter((p, j) => { const v = a.answers[partKey(i, j)]; return !!v?.trim() && !(p.kind === "script" && tidy(v) === tidy(p.starter)); }).length, 0);
  const again = () => window.confirm("Delete your answers to this exam and start again?") && (setA(EMPTY), setLate(false), window.scrollTo({ top: 0 }));
  return (
    <div className="space-y-5">
      <div className="no-print sticky top-14 z-20 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Badge tone="indigo">{a.mode === "exam" ? "Exam mode" : "Practice mode"}</Badge>
        {a.mode === "exam" && !done && !late && <Countdown until={a.startedAt + exam.minutes * 60_000} onEnd={() => setLate(true)} />}
        <span className="text-sm text-slate-500">
          {answered}/{count} answered
        </span>
        <span className="ml-auto flex items-center gap-2">
          {total && (
            <b className="text-lg" role="status">
              {total.main}/{marks}
              {bonus > 0 && ` + ${total.extra} bonus`}
            </b>
          )}
          {a.mode === "exam" && !done && (
            <button type="button" onClick={() => (answered === count || window.confirm(`${count - answered} parts have no answer. Submit anyway?`)) && submit()} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500">
              <Send size={14} /> Submit
            </button>
          )}
          <button type="button" onClick={again} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700">
            <RotateCcw size={14} /> Start again
          </button>
        </span>
      </div>
      {late && !done && <Callout tone="warn">The time is over. In an exam you would stop here. You can still finish and submit.</Callout>}
      {!!total?.open && <Callout tone="info">Written answers give no marks yet. Compare them with the key points and tick what you have ({total.open} to check).</Callout>}
      {exam.questions.map((q, i) => (
        <Card key={i} className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">
              {/^(Question|Bonus)/.test(q.title) ? "" : `Question ${i + 1}: `}
              {q.title}
            </h2>
            <Badge>{marksText(q.parts.reduce((s, p) => s + p.marks, 0))}</Badge>
            {q.bonus && <Badge tone="amber">bonus</Badge>}
          </div>
          {q.intro && <Markdown text={q.intro} />}
          {q.terminal && (
            <div className="rounded-xl bg-slate-950 px-3 py-2 text-slate-100">
              <Output text={q.terminal} />
            </div>
          )}
          {q.parts.map((p, j) => {
            const k = partKey(i, j);
            return (
              <PartView
                key={k}
                part={p}
                id={k}
                examId={exam.id}
                n={j + 1}
                answer={a.answers[k]}
                points={a.points[k]}
                practice={a.mode === "practice"}
                open={done || (a.mode === "practice" && !!a.checked[k])}
                onAnswer={(v) => patch((x) => ({ answers: { ...x.answers, [k]: v }, checked: { ...x.checked, [k]: false } }))}
                onPoints={(v) => patch((x) => ({ points: { ...x.points, [k]: v } }))}
                onCheck={() => patch((x) => ({ checked: { ...x.checked, [k]: true } }))}
              />
            );
          })}
        </Card>
      ))}
    </div>
  );
}
