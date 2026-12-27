// 20-point Knowledge Check: 4 MCQ + T/F + short answer + output trace (or
// ordering in Technical Writing) + bug fix. Auto-grades all but the short
// answer; short answers are self-assessed
// against the rubric after revealing the model answer.
import { useState } from "react";
import { CheckCircle2, RotateCcw, Send, XCircle } from "lucide-react";
import { QUIZ_POINTS, type CodeLang, type QuizQuestion, type QuickCheck as QuickCheckT } from "../types/content";
import { useStored } from "../lib/storage";
import { useProgress, type QuizAttempt } from "../lib/progress";
import { isInOrder, shuffledOrder } from "../lib/order";
import { useSettings } from "../context/SettingsContext";
import { Markdown, InlineMd } from "./common/Markdown";
import { CodeBlock } from "./common/CodeBlock";
import { OrderList } from "./common/OrderList";
import { Reveal } from "./common/Reveal";
import { Badge } from "./common/ui";

const KIND_LABEL: Record<QuizQuestion["kind"], string> = {
  mcq: "Multiple choice",
  tf: "True / False",
  short: "Short answer",
  trace: "Code output trace",
  order: "Put in order",
  bugfix: "Bug fix",
};
const SHORT_LABEL: Record<QuizQuestion["kind"], string> = { mcq: "MCQ", tf: "T/F", short: "short", trace: "trace", order: "order", bugfix: "bug fix" };

/** Titles of the buggy and the corrected file. */
const FILES: Partial<Record<CodeLang, [string, string]>> = {
  asm: ["buggy.asm", "fixed.asm"],
  bash: ["buggy.sh", "fixed.sh"],
  prose: ["weak draft", "improved"],
};
const fileTitles = (lang: CodeLang) => FILES[lang] ?? ["buggy.py", "fixed.py"];

/** "Q1–4 MCQ · Q5 T/F · …" from the actual questions. */
function outline(questions: QuizQuestion[], lang: CodeLang): string {
  const groups: { kind: QuizQuestion["kind"]; from: number; to: number }[] = [];
  questions.forEach((q, i) => {
    const last = groups[groups.length - 1];
    if (last?.kind === q.kind) last.to = i + 1;
    else groups.push({ kind: q.kind, from: i + 1, to: i + 1 });
  });
  return groups.map((g) => `Q${g.from}${g.to > g.from ? `–${g.to}` : ""} ${g.kind === "bugfix" && lang === "prose" ? "weak draft" : SHORT_LABEL[g.kind]}`).join(" · ");
}

const normalize = (s: string) =>
  s
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.trim())
    .filter((l, i, a) => l || i < a.length - 1)
    .join("\n")
    .trim();

/** Register answers: "ax = 12", "AX=0012h" and "AX: 12h" mean the same. */
const normalizeValues = (s: string) =>
  normalize(s)
    .toUpperCase()
    .split(/[\n;]+|,\s*(?=[A-Z_]\w*\s*[=:])/)
    .map((l) => l.replace(/\s+/g, "").replace(":", "="))
    .filter(Boolean)
    .map((l) => {
      const [name, v] = l.split("=");
      if (v === undefined) return l;
      return `${name}=${v.split(",").map((x) => x.replace(/^0X/, "").replace(/H$/, "").replace(/^0+(?=.)/, "")).join()}`;
    })
    .sort() // the order of the lines does not matter
    .join("\n");

function isCorrect(q: QuizQuestion, ans: string | undefined): boolean | null {
  if (ans === undefined || ans === "") return false;
  switch (q.kind) {
    case "mcq":
    case "bugfix":
      return Number(ans) === q.answer;
    case "tf":
      return (ans === "true") === q.answer;
    case "trace":
      return q.watch ? normalizeValues(ans) === normalizeValues(q.answer) : normalize(ans) === normalize(q.answer);
    case "order":
      return isInOrder(ans.split(",").map(Number));
    case "short":
      return null; // self-assessed
  }
}

function OptionList(props: { options: string[]; value?: string; onChange: (v: string) => void; disabled: boolean; correct?: number; showResult: boolean }) {
  return (
    <div className="grid gap-2">
      {props.options.map((o, i) => {
        const selected = props.value === String(i);
        let tone = "border-slate-200 hover:border-indigo-300 dark:border-slate-700 dark:hover:border-indigo-700";
        if (selected) tone = "border-indigo-500 bg-indigo-50 dark:border-indigo-500 dark:bg-indigo-950/40";
        if (props.showResult && i === props.correct) tone = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40";
        else if (props.showResult && selected) tone = "border-rose-500 bg-rose-50 dark:bg-rose-950/40";
        return (
          <label key={i} className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-2.5 transition ${tone} ${props.disabled ? "cursor-default" : ""}`}>
            <input
              type="radio"
              className="mt-1 accent-indigo-600"
              checked={selected}
              disabled={props.disabled}
              onChange={() => props.onChange(String(i))}
            />
            <span className="font-mono text-sm text-slate-400">{String.fromCharCode(65 + i)}</span>
            <span className="flex-1">
              <InlineMd text={o} />
            </span>
          </label>
        );
      })}
    </div>
  );
}

const EMPTY_ATTEMPT: QuizAttempt = { answers: {}, selfScores: {}, submitted: false, score: 0, max: 20, at: 0 };

export function QuizPanel({ lessonId, questions, lang = "python" }: { lessonId: string; questions: QuizQuestion[]; lang?: CodeLang }) {
  const [attempt, setAttempt] = useStored<QuizAttempt>(`quiz:${lessonId}`, EMPTY_ATTEMPT);
  const { setQuizBest, state } = useProgress();
  const { lectureMode } = useSettings();
  const a = { ...EMPTY_ATTEMPT, ...attempt };
  const max = questions.reduce((s, q) => s + QUIZ_POINTS[q.kind], 0);

  const setAnswer = (i: number, v: string) => setAttempt((p) => ({ ...EMPTY_ATTEMPT, ...p, answers: { ...(p?.answers ?? {}), [i]: v } }));
  const setSelf = (i: number, v: number) => {
    setAttempt((p) => {
      const base = { ...EMPTY_ATTEMPT, ...p, selfScores: { ...(p?.selfScores ?? {}), [i]: v } };
      if (base.submitted) {
        base.score = score(base);
        setQuizBest(lessonId, base.score);
      }
      return base;
    });
  };

  function score(at: QuizAttempt) {
    return questions.reduce((s, q, i) => {
      if (q.kind === "short") return s + (at.selfScores[i] ?? 0);
      return s + (isCorrect(q, at.answers[i]) ? QUIZ_POINTS[q.kind] : 0);
    }, 0);
  }

  function submit() {
    const next = { ...a, submitted: true, at: Date.now(), max };
    next.score = score(next);
    setAttempt(next);
    setQuizBest(lessonId, next.score);
  }

  function retry() {
    setAttempt({ ...EMPTY_ATTEMPT, max });
  }

  const answered = questions.filter((q, i) => (q.kind === "short" ? (a.answers[i] ?? "").trim() : a.answers[i] !== undefined && a.answers[i] !== "")).length;
  const best = state.quizBest[lessonId];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="font-semibold">Knowledge Check · {max} points</div>
        <Badge>{outline(questions, lang)}</Badge>
        {best !== undefined && <Badge tone="indigo">Best: {best}/{max}</Badge>}
        <div className="ml-auto flex items-center gap-2">
          {a.submitted ? (
            <>
              <span className="text-lg font-bold">
                {a.score}/{max}
              </span>
              <button type="button" onClick={retry} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700">
                <RotateCcw size={14} /> Retry
              </button>
            </>
          ) : (
            <>
              <span className="text-sm text-slate-500">
                {answered}/{questions.length} answered
              </span>
              <button
                type="button"
                onClick={submit}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
              >
                <Send size={14} /> Submit &amp; grade
              </button>
            </>
          )}
        </div>
      </div>
      {lectureMode && !a.submitted && (
        <p className="text-sm text-slate-500">Lecture Mode: answer keys stay hidden until you click “Reveal answer” on a question.</p>
      )}

      {questions.map((q, i) => {
        const ans = a.answers[i];
        const correct = a.submitted ? isCorrect(q, ans) : null;
        const pts = QUIZ_POINTS[q.kind];
        const qLang = q.lang ?? lang;
        const [buggyTitle, fixedTitle] = fileTitles(qLang);
        return (
          <div key={i} className="print-break rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-slate-900 px-2 py-0.5 font-mono text-sm font-bold text-white dark:bg-slate-100 dark:text-slate-900">Q{i + 1}</span>
              <Badge>{q.kind === "bugfix" && qLang === "prose" ? "Fix the draft" : KIND_LABEL[q.kind]}</Badge>
              <Badge tone="indigo">
                {pts} pt{pts > 1 ? "s" : ""}
              </Badge>
              {a.submitted && correct === true && (
                <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-600">
                  <CheckCircle2 size={16} /> Correct
                </span>
              )}
              {a.submitted && correct === false && (
                <span className="inline-flex items-center gap-1 text-sm font-medium text-rose-600">
                  <XCircle size={16} /> Incorrect
                </span>
              )}
            </div>
            <Markdown text={q.prompt} className="mb-3 text-[1.02rem]" />
            {q.code && q.kind !== "trace" && <CodeBlock code={q.code} lang={qLang} className="mb-3" />}

            {q.kind === "mcq" && (
              <OptionList options={q.options} value={ans} onChange={(v) => setAnswer(i, v)} disabled={a.submitted} correct={q.answer} showResult={a.submitted} />
            )}
            {q.kind === "tf" && (
              <OptionList
                options={["True", "False"]}
                value={ans === undefined ? undefined : ans === "true" ? "0" : "1"}
                onChange={(v) => setAnswer(i, v === "0" ? "true" : "false")}
                disabled={a.submitted}
                correct={q.answer ? 0 : 1}
                showResult={a.submitted}
              />
            )}
            {q.kind === "trace" && (
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                <CodeBlock code={q.code} lang={qLang} />
                <div>
                  <div className="mb-1 text-sm font-medium text-slate-500">{q.watch ? `Final values, one per line (for example ${q.watch[0]}=…). Hex, with or without h:` : qLang === "bash" ? "Exact output:" : "Your predicted output (exact):"}</div>
                  <textarea
                    value={ans ?? ""}
                    disabled={a.submitted}
                    onChange={(e) => setAnswer(i, e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                    rows={Math.max(4, q.answer.split("\n").length + 1)}
                    className="w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                    placeholder={q.watch ? q.watch.map((w) => `${w}=`).join("\n") : "Type exactly what the program prints…"}
                  />
                </div>
              </div>
            )}
            {q.kind === "order" && (
              <OrderList items={q.items} order={ans ? ans.split(",").map(Number) : shuffledOrder(q.items)} onChange={(o) => setAnswer(i, o.join())} disabled={a.submitted} showResult={a.submitted} />
            )}
            {q.kind === "bugfix" && (
              <div className="space-y-3">
                <CodeBlock code={q.buggyCode} lang={qLang} title={buggyTitle} />
                <OptionList options={q.options} value={ans} onChange={(v) => setAnswer(i, v)} disabled={a.submitted} correct={q.answer} showResult={a.submitted} />
              </div>
            )}
            {q.kind === "short" && (
              <textarea
                value={ans ?? ""}
                disabled={a.submitted}
                onChange={(e) => setAnswer(i, e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                rows={5}
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                placeholder="Write your answer (3–6 sentences)…"
              />
            )}

            <div className="mt-4">
              {q.kind === "short" ? (
                <Reveal label="Reveal model answer & rubric">
                  <Markdown text={q.modelAnswer} />
                  <div className="mt-3 text-sm font-semibold">Rubric: award points for each key idea</div>
                  <ul className="mt-1 list-disc pl-6 text-sm">
                    {q.rubric.map((r, ri) => (
                      <li key={ri}>
                        <InlineMd text={r} />
                      </li>
                    ))}
                  </ul>
                  {a.submitted && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-medium">Self-assess:</span>
                      {[0, 1, 2, 3, 4].map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setSelf(i, p)}
                          className={`h-8 w-8 rounded-lg border font-mono ${a.selfScores[i] === p ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 dark:border-slate-700"}`}
                        >
                          {p}
                        </button>
                      ))}
                      <span className="text-slate-500">/ 4</span>
                    </div>
                  )}
                </Reveal>
              ) : (
                <Reveal label={q.kind !== "bugfix" ? "Reveal answer" : qLang === "prose" ? "Reveal answer & improved draft" : "Reveal answer & corrected code"}>
                  {q.kind === "mcq" && (
                    <p className="mb-2 font-medium">
                      Answer: {String.fromCharCode(65 + q.answer)}. <InlineMd text={q.options[q.answer]} />
                    </p>
                  )}
                  {q.kind === "tf" && <p className="mb-2 font-medium">Answer: {q.answer ? "True" : "False"}</p>}
                  {q.kind === "trace" && <CodeBlock code={q.answer} lang="text" title={q.watch ? "final values" : "expected output"} lineNumbers={false} className="mb-2" />}
                  {q.kind === "order" && (
                    <ol className="mb-2 list-decimal space-y-1 pl-6">
                      {q.items.map((it) => (
                        <li key={it}>
                          <InlineMd text={it} />
                        </li>
                      ))}
                    </ol>
                  )}
                  {q.kind === "bugfix" && (
                    <>
                      <p className="mb-2 font-medium">
                        Answer: {String.fromCharCode(65 + q.answer)}. <InlineMd text={q.options[q.answer]} />
                      </p>
                      <CodeBlock code={q.fixedCode} lang={qLang} title={fixedTitle} className="mb-2" />
                    </>
                  )}
                  <Markdown text={q.explanation} className="text-sm" />
                </Reveal>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Single quick-check MCQ used inside the lecture flow. */
export function QuickCheck({ check, lang = "python" }: { check: QuickCheckT; lang?: CodeLang }) {
  const [choice, setChoice] = useState<string | undefined>();
  const [checked, setChecked] = useState(false);
  return (
    <div className="space-y-4">
      <Markdown text={check.question} className="text-lg font-medium" />
      {check.code && <CodeBlock code={check.code} lang={check.lang ?? lang} />}
      <OptionList options={check.options} value={choice} onChange={(v) => { setChoice(v); setChecked(false); }} disabled={false} correct={check.answer} showResult={checked} />
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={choice === undefined}
          onClick={() => setChecked(true)}
          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
        >
          Check my answer
        </button>
        {checked && (
          <span className={Number(choice) === check.answer ? "font-medium text-emerald-600" : "font-medium text-rose-600"}>
            {Number(choice) === check.answer ? "Correct!" : "Not quite. Discuss, then reveal."}
          </span>
        )}
      </div>
      <Reveal label="Reveal answer">
        <p className="mb-1 font-medium">
          {String.fromCharCode(65 + check.answer)}. <InlineMd text={check.options[check.answer]} />
        </p>
        <Markdown text={check.explanation} className="text-sm" />
      </Reveal>
    </div>
  );
}
