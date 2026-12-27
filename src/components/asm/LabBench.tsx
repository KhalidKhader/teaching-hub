// One coding lab: requirements and starter code on the left, editor on the right.
import { CheckCircle2, ShieldAlert, Target } from "lucide-react";
import type { AsmLab } from "../../types/content";
import { toOnline } from "../../lib/emu8086";
import { useProgress } from "../../lib/progress";
import { InlineMd, Markdown } from "../common/Markdown";
import { CodeBlock, CopyButton } from "../common/CodeBlock";
import { Reveal } from "../common/Reveal";
import { Card } from "../common/ui";
import { AsmSimulator } from "./AsmSimulator";
import { AsmWorkbench } from "./AsmWorkbench";

export function StarterCode({ code, filename }: { code: string; filename: string }) {
  const online = toOnline(code);
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="rounded-lg border border-indigo-300 bg-indigo-50 dark:border-indigo-800 dark:bg-indigo-950/40">
          <CopyButton text={code} label="Copy Starter Code" />
        </span>
        {online.ok && (
          <span className="rounded-lg border border-slate-300 dark:border-slate-700">
            <CopyButton text={online.code} label="Copy for online editor" />
          </span>
        )}
      </div>
      <CodeBlock code={code} lang="asm" title={`${filename} (starter)`} />
    </div>
  );
}

export function LabBench({ lab, index }: { lab: AsmLab; index: number }) {
  const { state, setLabPassed } = useProgress();
  const rules = [...(lab.mustUse ?? []), ...(lab.forbidden ?? [])];
  const left = (
    <div className="space-y-4">
      <Card>
        <Markdown text={lab.scenario} />
      </Card>
      <Card>
        <h4 className="mb-2 flex items-center gap-2 font-semibold">
          <Target size={16} /> Requirements
        </h4>
        <ol className="list-decimal space-y-1.5 pl-5 text-sm">
          {lab.tasks.map((t, i) => (
            <li key={i}>
              <InlineMd text={t} />
            </li>
          ))}
        </ol>
      </Card>
      {rules.length > 0 && (
        <div className="flex gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          <ShieldAlert size={16} className="mt-0.5 shrink-0" />
          <ul className="space-y-0.5">
            {rules.map((r) => (
              <li key={r.pattern}>
                <InlineMd text={r.message} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {lab.hints.map((h, i) => (
        <div key={i}>
          <Reveal label={`Reveal hint ${i + 1}`} tone="hint">
            <InlineMd text={h} />
          </Reveal>
        </div>
      ))}
      <StarterCode code={lab.starterCode} filename={lab.filename} />
      <Reveal label="Reveal reference solution">
        <CodeBlock code={lab.solutionCode} lang="asm" title={`${lab.filename} (reference)`} />
      </Reveal>
    </div>
  );
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-lg bg-emerald-700 px-2 py-0.5 text-sm font-bold text-white">Lab {index + 1}</span>
        <h3 className="text-xl font-semibold">{lab.title}</h3>
        <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-sm dark:bg-slate-800">{lab.filename}</code>
        {state.labsPassed[lab.id] && (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 size={16} /> All checks passed
          </span>
        )}
      </div>
      <AsmWorkbench
        title={lab.title}
        storageKey={lab.id}
        starterCode={lab.starterCode}
        left={left}
        sim={<AsmSimulator storageKey={lab.id} filename={lab.filename} starterCode={lab.starterCode} lab={lab} input={lab.tests.find((t) => t.input)?.input} onPassed={() => setLabPassed(lab.id)} />}
      />
    </section>
  );
}
