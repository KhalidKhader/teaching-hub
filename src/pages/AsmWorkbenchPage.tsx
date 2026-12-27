// Free workspace: start from a template, a lesson program or a reference example.
import { useSearchParams } from "react-router-dom";
import { asmLessons } from "../data/asm";
import { instructions } from "../data/asm/instructions";
import { interrupts } from "../data/asm/interrupts";
import { AsmSimulator } from "../components/asm/AsmSimulator";
import { AsmWorkbench } from "../components/asm/AsmWorkbench";
import { instrSlug, intSlug } from "../components/asm/InstructionSheet";
import { StarterCode } from "../components/asm/LabBench";
import { InlineMd } from "../components/common/Markdown";
import { Card } from "../components/common/ui";

interface Sample {
  id: string;
  group: string;
  title: string;
  text: string;
  filename: string;
  code: string;
  input?: string;
}

const TEMPLATES: Sample[] = [
  {
    id: "exe",
    group: "Templates",
    title: "Standard program (.EXE)",
    text: "The usual lab template: a data segment, a code segment and a return to DOS.",
    filename: "PROGRAM.ASM",
    code: `.MODEL SMALL
.STACK 100h
.DATA
MSG DB 'Hello, 8086!', 13, 10, '$'

.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    MOV AH, 9
    LEA DX, MSG
    INT 21h

    MOV AX, 4C00h
    INT 21h
MAIN ENDP
END MAIN
`,
  },
  {
    id: "com",
    group: "Templates",
    title: "Small program (.COM)",
    text: "One segment for code and data. It starts at offset 100h, so DS needs no setup.",
    filename: "TINY.ASM",
    code: `.MODEL TINY
.CODE
ORG 100h
START:
    MOV AH, 9
    LEA DX, MSG
    INT 21h
    INT 20h

MSG DB 'One segment is enough$'
END START
`,
  },
  {
    id: "snippet",
    group: "Templates",
    title: "Quick experiment",
    text: "Bare instructions, with no template. Good for trying one instruction in the simulator. Real TASM needs the full template.",
    filename: "TRY.ASM",
    code: `MOV AL, 200
ADD AL, 100      ; which flags change?
`,
  },
];

const SAMPLES: Sample[] = [
  ...TEMPLATES,
  ...asmLessons.map((l) => ({ id: l.id, group: "Lesson programs", title: `M${l.number}. ${l.walkthrough.title}`, text: l.walkthrough.intro, filename: l.walkthrough.filename, code: l.walkthrough.code, input: l.walkthrough.input })),
];

function findExample(id: string): Sample | undefined {
  const i = instructions.find((x) => instrSlug(x) === id);
  if (i) return { id: `try-${id}`, group: "Reference example", title: i.name, text: i.summary, filename: "EXAMPLE.ASM", code: i.example + "\n", input: i.exampleInput };
  const n = interrupts.find((x) => intSlug(x) === id);
  return n && { id: `try-${id}`, group: "Reference example", title: `${n.int} ${n.fn}`, text: n.title, filename: "EXAMPLE.ASM", code: n.example + "\n" };
}

export default function AsmWorkbenchPage() {
  const [params, setParams] = useSearchParams();
  const tried = findExample(params.get("try") ?? "");
  const sample = tried ?? SAMPLES.find((s) => s.id === params.get("p")) ?? SAMPLES[0];
  const list = tried ? [tried, ...SAMPLES] : SAMPLES;
  const key = `bench-${sample.id}`;
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">8086 Workbench</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Write TASM code and run it here step by step, or use the online editor in the second tab. Your code is saved in this browser.</p>
      </header>
      <AsmWorkbench
        key={key}
        title="8086 Workbench"
        storageKey={key}
        starterCode={sample.code}
        left={
          <Card className="space-y-4">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Start from</span>
              <select
                value={sample.id}
                onChange={(e) => setParams(e.target.value === "exe" ? {} : { p: e.target.value }, { replace: true })}
                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {[...new Set(list.map((s) => s.group))].map((g) => (
                  <optgroup key={g} label={g}>
                    {list
                      .filter((s) => s.group === g)
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <p className="text-sm">
              <InlineMd text={sample.text} />
            </p>
            <StarterCode code={sample.code} filename={sample.filename} />
          </Card>
        }
        sim={<AsmSimulator storageKey={key} filename={sample.filename} starterCode={sample.code} input={sample.input} editorHeight="26rem" />}
      />
    </div>
  );
}
