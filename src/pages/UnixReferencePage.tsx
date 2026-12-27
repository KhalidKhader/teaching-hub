import { useSearchParams } from "react-router-dom";
import { CommandSheet } from "../components/unix/CommandSheet";

export default function UnixReferencePage() {
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Command reference</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Every command of the course with its useful options and an example that was really run.</p>
      </header>
      <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <CommandSheet key={q} initialQuery={q} />
      </div>
    </div>
  );
}
