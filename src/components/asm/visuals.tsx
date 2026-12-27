// Interactive visuals for the Assembly modules, one per AsmVisual kind.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Play, RotateCcw, SkipBack, StepForward } from "lucide-react";
import type { AsmVisual } from "../../types/content";
import { hex } from "../../lib/emu8086";
import { cellTone, StepControls, useStepper, VizButton, VizFrame, VizInput, VizNarration, VizSelect } from "../ds-visualizers/VizKit";
import { CodeBlock } from "../common/CodeBlock";
import { MemoryPanel, RegisterPanel, ScreenPanel, showKeys, StackPanel } from "./MachineView";
import { AsmEditor } from "./AsmEditor";
import { vgaCss } from "./palette";
import { FlagsSandbox } from "./tools";
import { useMachine } from "./useMachine";

/** Accepts 1A2B, 1A2Bh or 0x1A2B. */
const parseHex = (t: string, max = 0xffff) => {
  const s = t.trim().replace(/^0x/i, "").replace(/h$/i, "");
  const v = /^[0-9a-f]+$/i.test(s) ? parseInt(s, 16) : NaN;
  return v <= max ? v : null;
};
const Bad = ({ children }: { children: ReactNode }) => <p className="mt-3 text-sm font-medium text-rose-600 dark:text-rose-400">{children}</p>;

/* ---------------- CPU block diagram ---------------- */

const BLOCKS: Record<string, { name: string; text: string }> = {
  ax: { name: "AX, BX, CX, DX: general registers", text: "Four 16-bit registers for data. Each splits into two 8-bit halves: AH and AL, BH and BL, CH and CL, DH and DL. AX is the accumulator (arithmetic, I/O), BX can point into memory, CX counts loops, DX holds I/O data and the high half of 32-bit results." },
  ptr: { name: "SP, BP, SI, DI: pointer and index registers", text: "SP always points to the top of the stack. BP reads values inside the stack. SI and DI walk through arrays and strings. They have no 8-bit halves." },
  alu: { name: "ALU: Arithmetic Logic Unit", text: "Does the actual work: ADD, SUB, AND, OR, XOR, shifts and comparisons on 8-bit or 16-bit values." },
  flags: { name: "FLAGS register", text: "After most ALU operations it records facts about the result: ZF (it was zero), CF (carry), SF (sign), OF (signed overflow) and others. Conditional jumps read these bits." },
  seg: { name: "CS, DS, SS, ES: segment registers", text: "Each one selects a 64 KB window of memory. CS = code, DS = data, SS = stack, ES = extra. You cannot load them with a constant: go through AX." },
  ip: { name: "IP: Instruction Pointer", text: "Holds the offset of the next instruction inside CS. You never write to it directly. Jumps, CALL and RET change it for you." },
  queue: { name: "Instruction queue", text: "While the EU executes one instruction, the BIU fetches the next bytes into this 6-byte queue. This overlap is a simple form of pipelining." },
  adder: { name: "Address adder (Σ)", text: "Builds every physical address: segment × 16 + offset. Two 16-bit registers produce one 20-bit address." },
  mem: { name: "Memory: 1 MB", text: "2²⁰ bytes, addresses 00000h to FFFFFh. It holds the program, its data and its stack. The CPU reaches it over a 20-bit address bus and a 16-bit data bus." },
};

const CYCLE: { on: string[]; text: string }[] = [
  { on: ["ip", "seg", "adder"], text: "**1. Address.** The BIU adds CS × 16 + IP to get the address of the next instruction." },
  { on: ["mem", "queue"], text: "**2. Fetch.** The instruction bytes travel from memory into the queue, and IP moves past them." },
  { on: ["queue"], text: "**3. Decode.** The control unit takes `ADD AX, [NUM]` from the queue and works out what it needs." },
  { on: ["seg", "adder", "mem"], text: "**4. Read the operand.** NUM is in memory, so the BIU computes DS × 16 + offset of NUM and reads a word." },
  { on: ["ax", "alu"], text: "**5. Execute.** The ALU adds the word to AX and stores the sum in AX." },
  { on: ["flags"], text: "**6. Flags.** ZF, CF, SF, OF, PF and AF now describe the result. The next instruction starts at step 1." },
];

function CpuVisual() {
  const [pick, setPick] = useState<string | null>("ax");
  const [phase, setPhase] = useState<number | null>(null);
  const [ax, setAx] = useState("1234");
  const v = parseHex(ax);
  const lit = phase !== null ? CYCLE[phase].on : pick ? [pick] : [];
  const block = (id: string, children: ReactNode, cls = "") => (
    <button
      key={id}
      type="button"
      onClick={() => {
        setPhase(null);
        setPick(id);
      }}
      className={`w-full rounded-xl border-2 px-3 py-2 text-left transition ${lit.includes(id) ? cellTone.active : "border-slate-300 bg-white hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900"} ${cls}`}
    >
      {children}
    </button>
  );
  const regs = (names: string[]) => (
    <span className="grid grid-cols-2 gap-1 font-mono text-sm">
      {names.map((n) => (
        <span key={n} className="rounded border border-slate-300 px-1.5 py-0.5 text-center dark:border-slate-600">
          {n}
        </span>
      ))}
    </span>
  );
  return (
    <VizFrame
      title="Inside the 8086"
      subtitle="Click a block, or follow one instruction through the CPU."
      controls={
        <>
          <VizButton variant="primary" onClick={() => setPhase(phase === null ? 0 : (phase + 1) % CYCLE.length)}>
            <StepForward size={15} /> {phase === null ? "Follow ADD AX, [NUM]" : phase === CYCLE.length - 1 ? "Start again" : "Next phase"}
          </VizButton>
          {phase !== null && phase > 0 && (
            <VizButton variant="ghost" onClick={() => setPhase(phase - 1)}>
              <SkipBack size={15} /> Back
            </VizButton>
          )}
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1fr_11rem]">
        <div className="space-y-2 rounded-2xl border-2 border-indigo-300 p-3 dark:border-indigo-800">
          <div className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">Execution Unit (EU)</div>
          {block("ax", <><b className="text-sm">General registers</b>{regs(["AH │ AL", "BH │ BL", "CH │ CL", "DH │ DL"])}</>)}
          {block("ptr", <><b className="text-sm">Pointers and indexes</b>{regs(["SP", "BP", "SI", "DI"])}</>)}
          <div className="grid grid-cols-2 gap-2">
            {block("alu", <b className="text-sm">ALU</b>)}
            {block("flags", <b className="text-sm">FLAGS</b>)}
          </div>
        </div>
        <div className="space-y-2 rounded-2xl border-2 border-emerald-300 p-3 dark:border-emerald-800">
          <div className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Bus Interface Unit (BIU)</div>
          {block("seg", <><b className="text-sm">Segment registers</b>{regs(["CS", "DS", "SS", "ES"])}</>)}
          {block("ip", <b className="text-sm">IP</b>)}
          {block("adder", <span className="text-sm"><b>Σ</b> segment × 16 + offset</span>)}
          {block("queue", <><b className="text-sm">Instruction queue</b><span className="mt-1 flex gap-1">{Array.from({ length: 6 }, (_, i) => <span key={i} className="h-5 flex-1 rounded border border-slate-300 dark:border-slate-600" />)}</span></>)}
        </div>
        {block("mem", <span className="flex h-full flex-col justify-between gap-2 text-sm"><b>Memory (1 MB)</b><span className="font-mono text-xs">FFFFFh</span>{["Stack", "Data", "Code"].map((s) => <span key={s} className="rounded border border-slate-300 py-2 text-center dark:border-slate-600">{s}</span>)}<span className="font-mono text-xs">00000h</span></span>)}
      </div>
      <VizNarration>
        {phase !== null ? (
          <RichText text={CYCLE[phase].text} />
        ) : pick ? (
          <>
            <b>{BLOCKS[pick].name}.</b> {BLOCKS[pick].text}
          </>
        ) : null}
      </VizNarration>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <VizInput label="AX (hex) =" value={ax} onChange={setAx} width="w-24" />
        {v === null ? (
          <span className="text-sm text-rose-600">Up to four hex digits, please.</span>
        ) : (
          <div className="flex flex-wrap items-center gap-3 font-mono">
            <span className="flex overflow-hidden rounded-xl border-2 border-slate-400 text-center dark:border-slate-600">
              <span className="bg-indigo-100 px-4 py-1.5 dark:bg-indigo-950">
                <span className="block text-xs text-slate-500">AH</span>
                <b className="text-lg">{hex(v >> 8, 2)}</b>
              </span>
              <span className="border-l-2 border-slate-400 bg-emerald-100 px-4 py-1.5 dark:border-slate-600 dark:bg-emerald-950">
                <span className="block text-xs text-slate-500">AL</span>
                <b className="text-lg">{hex(v & 255, 2)}</b>
              </span>
            </span>
            <span className="text-sm">
              {v} = {v >> 8} × 256 + {v & 255}
            </span>
          </div>
        )}
      </div>
    </VizFrame>
  );
}

/** **bold** and `code` only, for narration strings. */
function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((p, i) =>
        p.startsWith("**") ? <b key={i}>{p.slice(2, -2)}</b> : p.startsWith("`") ? <code key={i} className="font-mono font-semibold">{p.slice(1, -1)}</code> : p,
      )}
    </>
  );
}

/* ---------------- segment : offset ---------------- */

function SegmentsVisual() {
  const [seg, setSeg] = useState("0B56");
  const [off, setOff] = useState("0010");
  const s = parseHex(seg);
  const o = parseHex(off);
  const ok = s !== null && o !== null;
  const sum = ok ? s * 16 + o : 0;
  const phys = sum & 0xfffff;
  // Same byte from a segment k paragraphs higher or lower.
  const twins = ok
    ? [-256, -16, -1, 1, 16, 256]
        .map((k) => [s + k, o - 16 * k])
        .filter(([a, b]) => a >= 0 && a <= 0xffff && b >= 0 && b <= 0xffff)
    : [];
  const Digits = ({ text, tone }: { text: string; tone: string }) => (
    <span className="flex gap-1">
      {[...text].map((c, i) => (
        <span key={i} className={`flex h-10 w-9 items-center justify-center rounded-lg border-2 font-mono text-xl font-bold ${c === " " ? "border-transparent" : tone}`}>
          {c}
        </span>
      ))}
    </span>
  );
  return (
    <VizFrame
      title="Physical Address Calculator"
      subtitle="physical = segment × 16 + offset. In hex, × 16 just adds a 0 on the right."
      controls={
        <>
          <VizInput label="segment" value={seg} onChange={setSeg} width="w-24" />
          <span className="font-mono text-xl font-bold">:</span>
          <VizInput label="offset" value={off} onChange={setOff} width="w-24" />
          {[
            ["Code", "0B51", "0000"],
            ["Text screen", "B800", "00A0"],
            ["Graphics", "A000", "7DA0"],
            ["Wraps around", "FFFF", "0010"],
          ].map(([n, a, b]) => (
            <VizButton
              key={n}
              variant="ghost"
              onClick={() => {
                setSeg(a);
                setOff(b);
              }}
            >
              {n}
            </VizButton>
          ))}
        </>
      }
    >
      {!ok ? (
        <Bad>Both values must be 16-bit hex numbers, 0000 to FFFF.</Bad>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[auto_1fr]">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3"><Digits text={hex(s) + "0"} tone={cellTone.accent} /><span className="text-sm">segment × 10h</span></div>
            <div className="flex items-center gap-3"><Digits text={" " + hex(o)} tone={cellTone.filled} /><span className="text-sm">+ offset</span></div>
            <div className="w-52 border-t-4 border-slate-500" />
            <div className="flex items-center gap-3"><Digits text={hex(phys, 5)} tone={cellTone.found} /><span className="text-sm">physical ({phys.toLocaleString("en-US")})</span></div>
            {sum > 0xfffff && <p className="max-w-sm text-sm text-amber-700 dark:text-amber-300">The sum is {hex(sum, 6)}h, which needs 21 bits. The 8086 has 20 address lines, so it wraps around to {hex(phys, 5)}h.</p>}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold">Where it is in the 1 MB address space</div>
            <div className="relative mt-2 h-8 overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-800">
              <div className="absolute inset-y-0 bg-indigo-300 dark:bg-indigo-700" style={{ left: `${(s * 1600) / 0x100000}%`, width: "6.25%" }} />
              <div className="absolute inset-y-0 w-1 bg-rose-600" style={{ left: `calc(${(phys * 100) / 0x100000}% - 1px)` }} />
            </div>
            <div className="mt-1 flex justify-between font-mono text-xs text-slate-500">
              <span>00000</span>
              <span>FFFFF</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">Light bar = the 64 KB window of segment {hex(s)}h. Red line = the byte you address.</p>
            <div className="mt-4 text-sm font-semibold">Other names for the same byte</div>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {twins.map(([a, b]) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => {
                    setSeg(hex(a));
                    setOff(hex(b));
                  }}
                  className="rounded-lg border border-slate-300 px-2 py-1 font-mono text-sm hover:border-indigo-400 dark:border-slate-700"
                >
                  {hex(a)}:{hex(b)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </VizFrame>
  );
}

/* ---------------- ASCII -> number ---------------- */

interface InFrame {
  i: number;
  ch?: string;
  digit?: number;
  old: number;
  total: number;
  text: string;
  bad?: boolean;
}

function AsciiInVisual() {
  const [text, setText] = useState("2745");
  const [base, setBase] = useState<"10" | "2" | "16">("10");
  const frames = useMemo(() => {
    const b = Number(base);
    const out: InFrame[] = [{ i: -1, old: 0, total: 0, text: "Start with `total = 0`. The keyboard sends characters, not numbers." }];
    let total = 0;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i].toUpperCase();
      const d = parseInt(ch, 36);
      const code = ch.charCodeAt(0);
      if (Number.isNaN(d) || d >= b) {
        out.push({ i, ch, old: total, total, bad: true, text: `'${ch}' is ${hex(code, 2)}h, which is not a base-${b} digit. The program must reject it before it converts.` });
        break;
      }
      const sub = d < 10 ? "30h" : "37h";
      const next = total * b + d;
      if (next > 0xffff) {
        out.push({ i, ch, digit: d, old: total, total: next & 0xffff, bad: true, text: `${total} × ${b} + ${d} = ${next}, which is larger than 65535. The 16-bit register keeps only ${next & 0xffff}.` });
        break;
      }
      out.push({ i, ch, digit: d, old: total, total: next, text: `'${ch}' is ${hex(code, 2)}h. Subtract ${sub} to get the digit ${d}. Then total = ${total} × ${b} + ${d} = **${next}**.` });
      total = next;
    }
    return out;
  }, [text, base]);
  const st = useStepper(frames, 1300);
  const f = st.frame;
  return (
    <VizFrame
      title="From Typed Characters to a Number"
      subtitle="Each new digit pushes the earlier digits one place to the left."
      controls={
        <>
          <VizInput label="typed" value={text} onChange={(v) => setText(v.replace(/\s/g, "").slice(0, base === "2" ? 16 : 6))} width="w-40" />
          <VizSelect label="base" value={base} onChange={setBase} options={[{ value: "10", label: "decimal (× 10)" }, { value: "2", label: "binary (× 2)" }, { value: "16", label: "hex (× 16)" }]} />
          <StepControls {...st} />
        </>
      }
    >
      <div className="flex flex-wrap gap-1.5">
        {[...text].map((c, i) => (
          <div key={i} className={`flex w-12 flex-col items-center rounded-xl border-2 py-1 font-mono ${i === f.i ? (f.bad ? cellTone.danger : cellTone.active) : i < f.i ? cellTone.found : cellTone.filled}`}>
            <span className="text-xl font-bold">{c}</span>
            <span className="text-xs opacity-70">{hex(c.toUpperCase().charCodeAt(0) & 255, 2)}h</span>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3 font-mono text-lg">
        <span className="rounded-lg border-2 border-slate-300 px-3 py-1.5 dark:border-slate-700">total = {f.old}</span>
        <span>× {base} +</span>
        <span className="rounded-lg border-2 border-amber-400 px-3 py-1.5">{f.digit ?? "digit"}</span>
        <span>→</span>
        <span className={`rounded-lg border-2 px-3 py-1.5 font-bold ${f.bad ? cellTone.danger : cellTone.found}`}>
          {f.total} <span className="text-sm font-normal">({hex(f.total)}h)</span>
        </span>
      </div>
      <VizNarration>
        <RichText text={f.text} />
      </VizNarration>
    </VizFrame>
  );
}

/* ---------------- number -> ASCII ---------------- */

interface OutFrame {
  stack: number[];
  out: string;
  value: number;
  phase: "divide" | "print";
  row?: { q: number; r: number };
  text: string;
}
const digitChar = (d: number) => (d < 10 ? String(d) : String.fromCharCode(55 + d));

function AsciiOutVisual() {
  const [text, setText] = useState("4095");
  const [base, setBase] = useState<"10" | "2" | "16">("10");
  const n = /^\d+$/.test(text) && Number(text) <= 65535 ? Number(text) : null;
  const frames = useMemo(() => {
    const b = Number(base);
    let v = n ?? 0;
    const stack: number[] = [];
    let out = "";
    const fr: OutFrame[] = [{ stack: [], out, value: v, phase: "divide", text: `AX = ${v}. Divide by ${b} again and again. Each remainder is one digit, starting from the **last** one.` }];
    do {
      const q = Math.floor(v / b);
      const r = v % b;
      stack.push(r);
      fr.push({ stack: [...stack], out, value: q, phase: "divide", row: { q, r }, text: `${v} ÷ ${b} = ${q}, remainder **${r}**. Push ${r} and count it in CX (now ${stack.length}).${q ? "" : " The quotient is 0, so all digits are ready."}` });
      v = q;
    } while (v);
    while (stack.length) {
      const d = stack.pop()!;
      out += digitChar(d);
      fr.push({ stack: [...stack], out, value: 0, phase: "print", text: `Pop ${d}, add ${d < 10 ? "30h" : "37h"} to get '${digitChar(d)}' (${hex(digitChar(d).charCodeAt(0), 2)}h), and print it.${stack.length ? "" : " CX is 0, so the loop ends."}` });
    }
    return fr;
  }, [n, base]);
  const st = useStepper(frames, 1300);
  const f = st.frame;
  return (
    <VizFrame
      title="From a Number to Characters"
      subtitle="The stack reverses the digits: last remainder in, first digit out."
      controls={
        <>
          <VizInput label="AX =" value={text} onChange={setText} width="w-24" />
          <VizSelect label="base" value={base} onChange={setBase} options={[{ value: "10", label: "decimal (÷ 10)" }, { value: "2", label: "binary (÷ 2)" }, { value: "16", label: "hex (÷ 16)" }]} />
          <StepControls {...st} />
        </>
      }
    >
      {n === null ? (
        <Bad>Enter a whole number from 0 to 65535.</Bad>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div>
              <div className="mb-1 text-sm font-semibold">{f.phase === "divide" ? "Loop 1: divide and push" : "Loop 2: pop and print"}</div>
              <div className="rounded-xl border-2 border-slate-300 p-3 font-mono dark:border-slate-700">
                <div>AX (quotient) = <b>{f.value}</b></div>
                <div>DX (remainder) = <b>{f.row?.r ?? "?"}</b></div>
                <div>CX (digits) = <b>{f.stack.length}</b></div>
              </div>
            </div>
            <div>
              <div className="mb-1 text-sm font-semibold">Stack (top first)</div>
              <div className="flex max-h-72 min-h-24 flex-col gap-1 overflow-y-auto">
                {[...f.stack].reverse().map((d, i) => (
                  <div key={f.stack.length - i} className={`w-24 rounded-lg border-2 px-3 py-1 text-center font-mono font-bold ${i === 0 ? cellTone.active : cellTone.filled}`}>
                    {hex(d)}
                  </div>
                ))}
                {!f.stack.length && <span className="text-sm text-slate-500">empty</span>}
              </div>
            </div>
            <div>
              <div className="mb-1 text-sm font-semibold">Screen</div>
              <div className="min-h-12 rounded-xl bg-black px-3 py-2 font-mono text-2xl text-slate-100">{f.out}▁</div>
            </div>
          </div>
          <VizNarration>
            <RichText text={f.text} />
          </VizNarration>
        </>
      )}
    </VizFrame>
  );
}

/* ---------------- addressing modes ---------------- */

const DATA = [12, 7, 35, 42, 5, 19, 64, 28, 90, 3, 55, 71, 16, 8, 33, 27, 11, 2, 47, 60, 9, 81, 14, 22];

function AddressingVisual() {
  const [base, setBase] = useState<"none" | "BX" | "BP">("BX");
  const [index, setIndex] = useState<"none" | "SI" | "DI">("SI");
  const [bv, setBv] = useState("0002");
  const [iv, setIv] = useState("0003");
  const [disp, setDisp] = useState("0004");
  const [size, setSize] = useState<"1" | "2">("1");
  const b = base === "none" ? 0 : parseHex(bv);
  const i = index === "none" ? 0 : parseHex(iv);
  const d = parseHex(disp);
  const ok = b !== null && i !== null && d !== null;
  const ea = ok ? (b + i + d) & 0xffff : 0;
  const seg = base === "BP" ? "SS" : "DS";
  const segv = base === "BP" ? 0x0b58 : 0x0b56;
  const parts = [base !== "none" && base, index !== "none" && index, (d || (base === "none" && index === "none")) && `${hex(d ?? 0)}h`].filter(Boolean);
  const mode = base === "none" && index === "none" ? "Direct" : base !== "none" && index !== "none" ? (d ? "Based indexed with displacement" : "Based indexed") : d ? (base !== "none" ? "Based (register + displacement)" : "Indexed (register + displacement)") : base === "BP" ? "Register indirect (assembled as BP + 0)" : "Register indirect";
  const inside = ea + Number(size) <= DATA.length;
  const val = size === "1" ? DATA[ea] : DATA[ea] + 256 * DATA[ea + 1];
  const reg = size === "1" ? "AL" : "AX";
  return (
    <VizFrame
      title="Effective Address Calculator"
      subtitle="Offset = base + index + displacement. Every part is optional, but at least one must be there."
      controls={
        <>
          <VizSelect label="base" value={base} onChange={setBase} options={[{ value: "none", label: "none" }, { value: "BX", label: "BX" }, { value: "BP", label: "BP" }]} />
          {base !== "none" && <VizInput label={`${base} =`} value={bv} onChange={setBv} width="w-20" />}
          <VizSelect label="index" value={index} onChange={setIndex} options={[{ value: "none", label: "none" }, { value: "SI", label: "SI" }, { value: "DI", label: "DI" }]} />
          {index !== "none" && <VizInput label={`${index} =`} value={iv} onChange={setIv} width="w-20" />}
          <VizInput label="displacement" value={disp} onChange={setDisp} width="w-20" />
          <VizSelect label="read" value={size} onChange={setSize} options={[{ value: "1", label: "byte into AL" }, { value: "2", label: "word into AX" }]} />
        </>
      }
    >
      {!ok ? (
        <Bad>Registers and displacement are 16-bit hex values, 0000 to FFFF.</Bad>
      ) : (
        <>
          <div className="font-mono text-xl font-bold">
            MOV {reg}, [{parts.join(" + ")}]
          </div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">Addressing mode: <b>{mode}</b></div>
          <div className="mt-3 grid grid-cols-1 gap-2 font-mono text-sm md:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
              EA = {base === "none" ? "" : `${hex(b)} + `}{index === "none" ? "" : `${hex(i)} + `}{hex(d)} = <b>{hex(ea)}h</b>
              {b + i + d > 0xffff && <span className="font-sans"> (wraps inside the segment)</span>}
            </div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
              {seg} × 16 + EA = {hex(segv)}0 + {hex(ea)} = <b>{hex((segv * 16 + ea) & 0xfffff, 5)}h</b>
            </div>
          </div>
          <div className="mt-4 text-sm font-semibold">First {DATA.length} bytes of the {seg} segment (offset above, decimal value inside)</div>
          <div className="mt-2 grid grid-cols-6 gap-1 sm:grid-cols-8 lg:grid-cols-12">
            {DATA.map((v, k) => (
              <div key={k} className="text-center font-mono">
                <div className="text-xs text-slate-500">{hex(k)}</div>
                <div className={`rounded-lg border-2 py-1.5 ${k === ea || (size === "2" && k === ea + 1) ? cellTone.active : cellTone.filled}`}>{v}</div>
              </div>
            ))}
          </div>
          <VizNarration>
            {inside ? (
              size === "1" ? (
                <>AL receives the byte at {seg}:{hex(ea)}, which is <b>{val}</b> ({hex(val, 2)}h).</>
              ) : (
                <>AX receives two bytes, low byte first: {hex(DATA[ea], 2)}h goes to AL and {hex(DATA[ea + 1], 2)}h to AH. AX = <b>{hex(val)}h</b> = {val}.</>
              )
            ) : (
              <>Offset {hex(ea)}h is outside the bytes shown. The CPU does not stop you: it reads whatever is stored there.</>
            )}{" "}
            {base === "BP" && "With BP the default segment is SS, not DS."}
          </VizNarration>
        </>
      )}
    </VizFrame>
  );
}

/* ---------------- pixels in mode 13h ---------------- */

function PixelsVisual() {
  const [p, setP] = useState({ x: 160, y: 100 });
  const [color, setColor] = useState(14);
  const [dots, setDots] = useState<{ x: number; y: number; c: number }[]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const off = p.y * 320 + p.x;
  useEffect(() => {
    const g = canvas.current!.getContext("2d")!;
    g.fillStyle = "#000";
    g.fillRect(0, 0, 320, 200);
    for (const d of dots) {
      g.fillStyle = vgaCss(d.c);
      g.fillRect(d.x, d.y, 1, 1);
    }
    g.fillStyle = "rgba(255,255,255,0.35)";
    g.fillRect(p.x, 0, 1, p.y);
    g.fillRect(0, p.y, p.x, 1);
    g.fillStyle = vgaCss(color);
    g.fillRect(p.x - 1, p.y - 1, 3, 3);
  }, [p, color, dots]);
  const num = (v: string, max: number) => Math.min(max, Math.max(0, Number(v.replace(/\D/g, "")) || 0));
  return (
    <VizFrame
      title="Pixel Address Calculator (mode 13h)"
      subtitle="320 × 200 pixels, one byte per pixel, starting at A000:0000. Click the screen or type x and y."
      controls={
        <>
          <VizInput label="x" value={String(p.x)} onChange={(v) => setP({ ...p, x: num(v, 319) })} width="w-20" />
          <VizInput label="y" value={String(p.y)} onChange={(v) => setP({ ...p, y: num(v, 199) })} width="w-20" />
          <VizInput label="color" value={String(color)} onChange={(v) => setColor(num(v, 255))} width="w-20" />
          <VizButton variant="primary" onClick={() => setDots([...dots, { ...p, c: color }])}>
            Plot pixel
          </VizButton>
          <VizButton variant="ghost" onClick={() => setDots([])}>
            Clear
          </VizButton>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <canvas
            ref={canvas}
            width={320}
            height={200}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setP({ x: Math.min(319, Math.floor(((e.clientX - r.left) / r.width) * 320)), y: Math.min(199, Math.floor(((e.clientY - r.top) / r.height) * 200)) });
            }}
            className="w-full cursor-crosshair rounded-xl border border-slate-300 dark:border-slate-700"
            style={{ imageRendering: "pixelated" }}
          />
          <div className="mt-2 grid grid-cols-8 gap-1 sm:grid-cols-16">
            {Array.from({ length: 16 }, (_, c) => (
              <button key={c} type="button" aria-label={`Color ${c}`} title={`Color ${c}`} onClick={() => setColor(c)} className={`h-7 rounded border-2 ${c === color ? "border-indigo-500" : "border-slate-300 dark:border-slate-700"}`} style={{ background: vgaCss(c) }} />
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <div className="rounded-xl bg-slate-50 p-3 font-mono dark:bg-slate-950">
            offset = y × 320 + x
            <br />= {p.y} × 320 + {p.x}
            <br />= <b>{off}</b> = {hex(off)}h
            <br />
            <span className="text-sm text-slate-500">physical = A0000h + {hex(off)}h = {hex(0xa0000 + off, 5)}h</span>
          </div>
          <CodeBlock
            lang="asm"
            title="direct video memory"
            code={`MOV AX, 0A000h\nMOV ES, AX\nMOV AX, 320\nMOV BX, ${p.y}        ; y\nMUL BX             ; AX = y * 320\nADD AX, ${p.x}        ; + x\nMOV DI, AX         ; DI = ${off}\nMOV BYTE PTR ES:[DI], ${color}`}
          />
          <CodeBlock lang="asm" title="same pixel through the BIOS" code={`MOV AH, 0Ch\nMOV AL, ${color}         ; color\nMOV BH, 0          ; page 0\nMOV CX, ${p.x}        ; x\nMOV DX, ${p.y}        ; y\nINT 10h`} />
        </div>
      </div>
    </VizFrame>
  );
}

/* ---------------- program stepper ---------------- */

function StepperVisual({ v }: { v: Extract<AsmVisual, { kind: "stepper" }> }) {
  const ctl = useMachine(v.code);
  const { m, before, build } = ctl;
  // The example input is typed in advance, so the lecture never stops for it.
  const start = useCallback(() => {
    const fresh = build();
    if (v.input) fresh.type(v.input);
  }, [build, v.input]);
  useEffect(start, [start]);
  const done = m?.state === "done";
  const narrowPanels = v.focus.filter((f) => f === "registers" || f === "stack");
  const widePanels = v.focus.filter((f) => f === "memory" || f === "screen");
  const panel = (f: string) =>
    !m ? null : f === "registers" ? <RegisterPanel key={f} m={m} before={before} /> : f === "stack" ? <StackPanel key={f} m={m} /> : f === "memory" ? <MemoryPanel key={f} m={m} /> : <ScreenPanel key={f} ctl={ctl} />;
  return (
    <VizFrame
      title="Program Stepper"
      subtitle={done ? "The program has ended." : m?.state === "input" ? "The program is waiting for a key: click the screen and type." : `Next: line ${m?.current?.line ?? "?"}. Changed values are highlighted.`}
      controls={
        <>
          <VizButton variant="primary" onClick={ctl.step} disabled={done || m?.state === "error"}>
            <StepForward size={15} /> Step
          </VizButton>
          <VizButton variant="ghost" onClick={ctl.back} disabled={!m?.history.length}>
            <SkipBack size={15} /> Back
          </VizButton>
          <VizButton variant="ghost" onClick={() => { if (ctl.running) return ctl.pause(); if (done) start(); ctl.run("slow"); }}>
            <Play size={15} /> {ctl.running ? "Pause" : "Play"}
          </VizButton>
          <VizButton variant="ghost" onClick={start}>
            <RotateCcw size={15} /> Restart
          </VizButton>
          {v.input && <span className="text-sm text-slate-500">Typed for you: <code className="font-mono">{showKeys(v.input)}</code></span>}
        </>
      }
    >
      {m?.error && <Bad>{m.error}</Bad>}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
          <AsmEditor value={v.code} readOnly current={done || !m ? null : (m.current?.line ?? null)} fontSize={15} height="30rem" />
        </div>
        <div className="space-y-3">
          {widePanels.map(panel)}
          {narrowPanels.length > 0 && <div className={`grid grid-cols-1 gap-3 ${narrowPanels.length > 1 ? "sm:grid-cols-2" : ""}`}>{narrowPanels.map(panel)}</div>}
        </div>
      </div>
    </VizFrame>
  );
}

export function AsmVisualView({ visual }: { visual: AsmVisual }) {
  switch (visual.kind) {
    case "cpu":
      return <CpuVisual />;
    case "segments":
      return <SegmentsVisual />;
    case "flags":
      return <FlagsSandbox />;
    case "ascii-in":
      return <AsciiInVisual />;
    case "ascii-out":
      return <AsciiOutVisual />;
    case "addressing":
      return <AddressingVisual />;
    case "pixels":
      return <PixelsVisual />;
    case "stepper":
      return <StepperVisual v={visual} />;
  }
}
