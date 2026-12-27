// LeetCode practice: one card per problem (hints, runnable starter + tests,
// hidden reference solution, complexity, solved checkbox) and a filterable hub.
import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, ExternalLink, Search } from "lucide-react";
import type { LeetCodeProblem } from "../types/content";
import { leetcodeProblems } from "../data/ds/leetcode";
import { useProgress } from "../lib/progress";
import { Markdown } from "./common/Markdown";
import { CodeBlock } from "./common/CodeBlock";
import { Reveal } from "./common/Reveal";
import { Badge, DifficultyBadge, ProgressBar } from "./common/ui";
import { PythonEditor } from "./PythonEditor";

export function LeetCodeCard({ problem, defaultOpen = false }: { problem: LeetCodeProblem; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const { state, setSolved } = useProgress();
  const solved = !!state.leetcodeSolved[String(problem.id)];

  return (
    <div id={`lc-${problem.id}`} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center gap-3 px-5 py-3">
        <button type="button" onClick={() => setOpen(!open)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          {open ? <ChevronDown size={18} className="shrink-0" /> : <ChevronRight size={18} className="shrink-0" />}
          <span className="font-mono text-sm text-slate-500">#{problem.id}</span>
          <span className={`truncate font-semibold ${solved ? "text-emerald-700 line-through decoration-emerald-400/60 dark:text-emerald-400" : ""}`}>{problem.title}</span>
        </button>
        <DifficultyBadge level={problem.difficulty} />
        <Badge tone="indigo">Lesson {problem.lessons.join("–")}</Badge>
        <a
          href={`https://leetcode.com/problems/${problem.slug}/`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm text-indigo-600 hover:underline dark:text-indigo-400"
        >
          LeetCode <ExternalLink size={13} />
        </a>
        <label className="inline-flex cursor-pointer items-center gap-1.5 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-emerald-600" checked={solved} onChange={(e) => setSolved(problem.id, e.target.checked)} />
          Solved
        </label>
      </div>
      {open && (
        <div className="space-y-4 border-t border-slate-200 px-5 py-4 dark:border-slate-800">
          <Markdown text={problem.summary} />
          <div className="flex flex-wrap gap-3">
            <Reveal label="Hint 1" tone="hint">
              <Markdown text={problem.hints[0]} />
            </Reveal>
            <Reveal label="Hint 2" tone="hint">
              <Markdown text={problem.hints[1]} />
            </Reveal>
          </div>
          <PythonEditor
            storageKey={`lc-${problem.id}`}
            filename={`lc_${problem.id}.py`}
            starterCode={problem.starterCode}
            tests={problem.tests}
            leetcode
            height="18rem"
            onAllPassed={() => setSolved(problem.id, true)}
          />
          <p className="text-xs text-slate-500">
            Preloaded helpers: <code>ListNode</code>, <code>TreeNode</code>, <code>build_list</code>, <code>list_to_array</code>, <code>build_tree</code>,{" "}
            <code>tree_to_list</code>. Passing every test marks the problem solved.
          </p>
          <Reveal label="Reveal reference solution">
            <CodeBlock code={problem.solutionCode} title={`solution_${problem.id}.py`} />
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="rounded-lg bg-white/70 px-3 py-2 text-sm dark:bg-slate-900/60">
                <span className="font-semibold">Time:</span> <span className="font-mono">{problem.complexity.time}</span>
              </div>
              <div className="rounded-lg bg-white/70 px-3 py-2 text-sm dark:bg-slate-900/60">
                <span className="font-semibold">Space:</span> <span className="font-mono">{problem.complexity.space}</span>
              </div>
            </div>
            <Markdown text={problem.complexity.explanation} className="mt-2 text-sm" />
          </Reveal>
        </div>
      )}
    </div>
  );
}

const LESSON_GROUPS: { label: string; lessons: number[] }[] = [
  { label: "L2 Stacks", lessons: [2] },
  { label: "L3 Queues", lessons: [3] },
  { label: "L4–5 Linked Lists", lessons: [4, 5] },
  { label: "L6–7 List ADTs", lessons: [6, 7] },
  { label: "L8 Doubly Linked", lessons: [8] },
  { label: "L9 Recursion", lessons: [9] },
  { label: "L10 Searching", lessons: [10] },
  { label: "L11 Hashing", lessons: [11] },
  { label: "L12 Trees & BSTs", lessons: [12] },
];

export function LeetCodeHub({ focus }: { focus?: number }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<number | null>(null);
  const [difficulty, setDifficulty] = useState<string>("All");
  const [hideSolved, setHideSolved] = useState(false);
  const { state } = useProgress();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leetcodeProblems.filter((p) => {
      if (group !== null && !LESSON_GROUPS[group].lessons.some((l) => p.lessons.includes(l))) return false;
      if (difficulty !== "All" && p.difficulty !== difficulty) return false;
      if (hideSolved && state.leetcodeSolved[String(p.id)]) return false;
      if (q && !(`${p.id} ${p.title}`.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [query, group, difficulty, hideSolved, state.leetcodeSolved]);

  const solvedCount = leetcodeProblems.filter((p) => state.leetcodeSolved[String(p.id)]).length;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-semibold">
            {solvedCount} / {leetcodeProblems.length} solved
          </span>
          <span className="text-slate-500">
            {(["Easy", "Medium", "Hard"] as const).map((d) => `${leetcodeProblems.filter((p) => p.difficulty === d).length} ${d}`).join(" · ")}
          </span>
        </div>
        <ProgressBar value={solvedCount / leetcodeProblems.length} accent="emerald" />
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <label className="relative">
            <Search size={15} className="absolute top-2.5 left-2.5 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.stopPropagation()}
              placeholder="Filter by # or title"
              className="w-52 rounded-lg border border-slate-300 bg-white py-1.5 pr-2 pl-8 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
          >
            {["All", "Easy", "Medium", "Hard"].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <label className="inline-flex items-center gap-1.5 text-sm">
            <input type="checkbox" checked={hideSolved} onChange={(e) => setHideSolved(e.target.checked)} className="accent-indigo-600" /> Hide solved
          </label>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setGroup(null)}
            className={`rounded-full px-3 py-1 text-xs font-medium ${group === null ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800"}`}
          >
            All lessons
          </button>
          {LESSON_GROUPS.map((g, i) => (
            <button
              key={g.label}
              type="button"
              onClick={() => setGroup(i)}
              className={`rounded-full px-3 py-1 text-xs font-medium ${group === i ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800"}`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        {filtered.map((p) => (
          <LeetCodeCard key={`${p.id}-${p.id === focus}`} problem={p} defaultOpen={p.id === focus} />
        ))}
        {filtered.length === 0 && <p className="text-center text-slate-500">No problems match these filters.</p>}
      </div>
    </div>
  );
}
