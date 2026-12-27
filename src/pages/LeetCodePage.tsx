import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { LeetCodeHub } from "../components/LeetCodeHub";

export default function LeetCodePage() {
  const [params] = useSearchParams();
  const focus = params.get("focus");

  // Deep link from search: scroll to the card (#lc-<id>) once it renders.
  useEffect(() => {
    if (!focus) return;
    const t = setTimeout(() => document.getElementById(`lc-${focus}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    return () => clearTimeout(t);
  }, [focus]);

  return (
    <div className="space-y-6">
      <header>
        <div className="font-mono text-sm text-slate-500">Data Structures · 240112030</div>
        <h1 className="text-3xl font-bold tracking-tight">LeetCode Practice Hub</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          38 curated problems mapped to Lessons 2–12. Each card has two hints, a runnable starter with tests (Pyodide), and a hidden reference solution with
          complexity analysis. Your "Solved" checkmarks are saved in this browser.
        </p>
      </header>
      <LeetCodeHub focus={focus ? Number(focus) : undefined} />
    </div>
  );
}
