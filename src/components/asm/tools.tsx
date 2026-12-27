// Micro-tools: number system converter and the flags & registers sandbox.
import { useState } from "react";
import { assemble, hex, Machine } from "../../lib/emu8086";
import { VizFrame, VizSelect } from "../ds-visualizers/VizKit";

const toSigned = (v: number, bits: number) => (v >= 2 ** (bits - 1) ? v - 2 ** bits : v);
const group = (v: number, bits: number) => v.toString(2).padStart(bits, "0").replace(/(.{4})(?=.)/g, "$1 ");
const field = "w-full rounded-lg border bg-white px-3 py-2 font-mono text-lg outline-none focus:ring-2 focus:ring-indigo-400 dark:bg-slate-950";

type Base = "dec" | "sdec" | "hex" | "bin";

export function NumberConverter() {
  const [bits, setBits] = useState<8 | 16>(8);
  const [value, setValue] = useState(200);
  const [edit, setEdit] = useState<{ base: Base; text: string; error?: string } | null>(null);
  const max = 2 ** bits;

  const show: Record<Base, string> = { dec: String(value), sdec: String(toSigned(value, bits)), hex: `${hex(value, bits / 4)}`, bin: group(value, bits) };
  const type = (base: Base, text: string) => {
    const t = text.trim().replace(/[\s_]/g, "");
    let v = NaN;
    let error: string | undefined;
    if (base === "dec") v = /^\d+$/.test(t) ? Number(t) : NaN;
    else if (base === "sdec") v = /^-?\d+$/.test(t) ? Number(t) : NaN;
    else if (base === "hex") v = /^(0x)?[0-9a-f]+h?$/i.test(t) ? parseInt(t.replace(/^0x/i, "").replace(/h$/i, ""), 16) : NaN;
    else v = /^[01]+b?$/i.test(t) ? parseInt(t, 2) : NaN;
    if (t && !(base === "sdec" && t === "-")) {
      if (Number.isNaN(v)) error = base === "bin" ? "Use only 0 and 1" : base === "hex" ? "Use only 0–9 and A–F" : "Not a whole number";
      else if (base === "sdec" ? v < -max / 2 || v >= max / 2 : v >= max) error = base === "sdec" ? `Signed ${bits}-bit values go from ${-max / 2} to ${max / 2 - 1}` : `Does not fit in ${bits} bits (0 to ${max - 1})`;
      else setValue(v < 0 ? v + max : v);
    }
    setEdit({ base, text, error });
  };
  const input = (base: Base, label: string, hint: string) => {
    const on = edit?.base === base;
    return (
      <label className="block">
        <span className="mb-1 flex items-baseline justify-between text-sm">
          <b>{label}</b>
          <span className="text-xs text-slate-500">{hint}</span>
        </span>
        <input
          value={on ? edit.text : show[base]}
          onFocus={(e) => {
            setEdit({ base, text: show[base] });
            e.target.select();
          }}
          onBlur={() => setEdit(null)}
          onKeyDown={(e) => e.stopPropagation()}
          onChange={(e) => type(base, e.target.value)}
          spellCheck={false}
          className={`${field} ${on && edit.error ? "border-rose-500" : "border-slate-300 dark:border-slate-700"}`}
        />
        <span className="block min-h-5 text-xs text-rose-600 dark:text-rose-400">{on && edit.error}</span>
      </label>
    );
  };
  const inv = max - 1 - value;
  return (
    <VizFrame
      title="Number System Converter"
      subtitle="Edit any field, or click a bit. The other fields follow."
      controls={
        <>
          <VizSelect<"8" | "16">
            label="width"
            value={String(bits) as "8" | "16"}
            onChange={(b) => {
              const n = Number(b) as 8 | 16;
              // Widening keeps the unsigned value; narrowing keeps the low byte.
              setBits(n);
              setValue(value % 2 ** n);
              setEdit(null);
            }}
            options={[
              { value: "8", label: "8-bit (byte)" },
              { value: "16", label: "16-bit (word)" },
            ]}
          />
          {[0, 65, 127, 128, 200, 255, ...(bits === 16 ? [4660, 32768, 65535] : [])].map((n) => (
            <button key={n} type="button" onClick={() => setValue(n)} className="rounded-md border border-slate-300 px-2 py-1 font-mono text-xs hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
              {n}
            </button>
          ))}
        </>
      }
    >
      <div className="grid grid-cols-1 gap-x-5 gap-y-1 sm:grid-cols-2">
        {input("dec", "Decimal (unsigned)", `0 to ${max - 1}`)}
        {input("sdec", "Signed (two's complement)", `${-max / 2} to ${max / 2 - 1}`)}
        {input("hex", "Hexadecimal", `${bits / 4} digits; in TASM: ${/^[A-F]/.test(show.hex) ? "0" : ""}${show.hex}h`)}
        {input("bin", "Binary", `${bits} bits in groups of 4`)}
      </div>
      <div className="mt-2 overflow-x-auto">
        <div className="flex w-max gap-1">
          {Array.from({ length: bits }, (_, i) => {
            const b = bits - 1 - i;
            const on = (value >> b) & 1;
            return (
              <button
                key={b}
                type="button"
                aria-label={`Bit ${b}, value ${on}`}
                onClick={() => setValue(value ^ (1 << b))}
                className={`flex w-10 flex-col items-center rounded-lg border py-1 font-mono ${b % 4 === 0 && b ? "mr-2" : ""} ${on ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 dark:border-slate-700"}`}
              >
                <span className="text-lg font-bold">{on}</span>
                <span className={`text-[0.6rem] ${on ? "text-indigo-100" : "text-slate-500"}`}>{b === bits - 1 ? `±${2 ** b}` : 2 ** b}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
          <b>How to negate it</b>
          <div className="mt-1 font-mono">
            <div>{group(value, bits)}</div>
            <div>{group(inv, bits)} <span className="font-sans text-slate-500">invert every bit (NOT)</span></div>
            <div>{group((inv + 1) % max, bits)} <span className="font-sans text-slate-500">add 1 = {toSigned((inv + 1) % max, bits)} (NEG)</span></div>
          </div>
        </div>
        <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
          <b>Same bits, two readings</b>
          <p className="mt-1">
            As unsigned: <b className="font-mono">{value}</b>. As signed: <b className="font-mono">{toSigned(value, bits)}</b>.{" "}
            {value >= max / 2 ? `The top bit is 1, so signed = ${value} − ${max}.` : "The top bit is 0, so both readings agree."}
            {bits === 8 && value >= 32 && value < 127 && (
              <>
                {" "}
                As ASCII: <b className="font-mono">'{String.fromCharCode(value)}'</b>.
              </>
            )}
          </p>
        </div>
      </div>
    </VizFrame>
  );
}

const OPS = ["ADD", "SUB", "CMP", "AND", "OR", "XOR", "INC", "DEC", "NEG", "SHL", "SHR", "SAR"] as const;
const SAMPLES: [string, (typeof OPS)[number], number, number][] = [
  ["Zero", "SUB", 5, 5],
  ["Carry", "ADD", 200, 100],
  ["Signed overflow", "ADD", 100, 50],
  ["Both", "ADD", 128, 128],
  ["Borrow", "SUB", 5, 9],
];

export function FlagsSandbox() {
  const [bits, setBits] = useState<8 | 16>(8);
  const [op, setOp] = useState<(typeof OPS)[number]>("ADD");
  const [a, setA] = useState("100");
  const [b, setB] = useState("50");
  const max = 2 ** bits;
  const parse = (t: string) => {
    const s = t.trim();
    const n = /^[0-9a-f]+h$/i.test(s) ? parseInt(s, 16) : /^[01]+b$/i.test(s) ? parseInt(s, 2) : /^-?\d+$/.test(s) ? Number(s) : NaN;
    return Number.isNaN(n) || n < -max / 2 || n >= max ? null : n < 0 ? n + max : n;
  };
  const unary = ["INC", "DEC", "NEG"].includes(op);
  const shift = ["SHL", "SHR", "SAR"].includes(op);
  const x = parse(a);
  const y = unary ? 0 : shift ? 1 : parse(b);
  const [r1, r2] = bits === 8 ? ["AL", "BL"] : ["AX", "BX"];
  const line = unary ? `${op} ${r1}` : shift ? `${op} ${r1}, 1` : `${op} ${r1}, ${r2}`;
  let m: Machine | null = null;
  if (x !== null && y !== null) {
    m = new Machine(assemble(`MOV ${r1}, ${x}\n${unary || shift ? "NOP" : `MOV ${r2}, ${y}`}\n${line}`));
    m.run();
  }
  const f = m?.flags;
  const result = m ? m.read(r1) : 0;
  const sgn = (v: number) => toSigned(v, bits);
  const sub = op === "SUB" || op === "CMP";
  const cmpResult = op === "CMP" && x !== null && y !== null ? (x - y + max) % max : result;
  const exact = x !== null && y !== null ? (op === "ADD" ? [x + y, sgn(x) + sgn(y)] : sub ? [x - y, sgn(x) - sgn(y)] : null) : null;
  const why: [keyof Machine["flags"], string, string][] =
    f && x !== null && y !== null
      ? [
          ["zf", "Zero", f.zf ? "Every result bit is 0." : "The result is not 0."],
          ["cf", "Carry", exact ? `Unsigned: ${x} ${sub ? "−" : "+"} ${y} = ${exact[0]}, which ${f.cf ? "does not fit" : "fits"} in 0–${max - 1}.` : op === "INC" || op === "DEC" ? "INC and DEC never change CF." : shift ? "CF receives the bit that was shifted out." : op === "NEG" ? "NEG sets CF unless the operand is 0." : "Logic instructions clear CF."],
          ["sf", "Sign", `The top bit of the result is ${f.sf}.`],
          ["of", "Overflow", exact ? `Signed: ${sgn(x)} ${sub ? "−" : "+"} ${sgn(y) < 0 ? `(${sgn(y)})` : sgn(y)} = ${exact[1]}, which ${f.of ? "does not fit" : "fits"} in ${-max / 2} to ${max / 2 - 1}.` : shift ? (f.of ? "The sign bit changed." : "The sign bit did not change.") : ["AND", "OR", "XOR"].includes(op) ? "Logic instructions clear OF." : f.of ? "The signed result does not fit." : "The signed result fits."],
        ]
      : [];
  const box = "w-32 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-950";
  return (
    <VizFrame
      title="Flags & Registers Sandbox"
      subtitle="Pick an operation and see the result, both halves of the register, and why each flag changed."
      controls={
        <>
          <VizSelect<"8" | "16"> label="size" value={String(bits) as "8" | "16"} onChange={(v) => setBits(Number(v) as 8 | 16)} options={[{ value: "8", label: "8-bit (AL, BL)" }, { value: "16", label: "16-bit (AX, BX)" }]} />
          <label className="flex items-center gap-1 text-sm">
            <span className="font-mono">{r1}</span>
            <input value={a} onChange={(e) => setA(e.target.value)} onKeyDown={(e) => e.stopPropagation()} className={`${box} ${x === null ? "border-rose-500" : ""}`} />
          </label>
          <VizSelect<(typeof OPS)[number]> label="op" value={op} onChange={setOp} options={OPS.map((o) => ({ value: o, label: o }))} />
          {!unary && !shift && (
            <label className="flex items-center gap-1 text-sm">
              <span className="font-mono">{r2}</span>
              <input value={b} onChange={(e) => setB(e.target.value)} onKeyDown={(e) => e.stopPropagation()} className={`${box} ${y === null ? "border-rose-500" : ""}`} />
            </label>
          )}
          <span className="flex flex-wrap gap-1">
            {SAMPLES.map(([n, o, p, q]) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  setBits(8);
                  setOp(o);
                  setA(String(p));
                  setB(String(q));
                }}
                className="rounded-md border border-slate-300 px-2 py-1 text-xs hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                {n}
              </button>
            ))}
          </span>
        </>
      }
    >
      {!m || !f ? (
        <p className="text-rose-600">Enter a number that fits in {bits} bits, such as 200, -56, 0C8h or 11001000b.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <div className="font-mono text-lg font-semibold">{line}</div>
            <table className="mt-2 w-full text-sm">
              <thead className="text-left text-xs text-slate-500">
                <tr>
                  <th />
                  <th>binary</th>
                  <th>hex</th>
                  <th>unsigned</th>
                  <th>signed</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {([[`${r1} before`, x!], ...(unary || shift ? [] : [[r2, y!]]), [op === "CMP" ? "difference" : `${r1} after`, op === "CMP" ? cmpResult : result]] as [string, number][]).map(([n, v], i, all) => (
                  <tr key={n} className={i === all.length - 1 ? "border-t-2 border-slate-400 font-bold" : ""}>
                    <td className="py-1 pr-2 font-sans whitespace-nowrap">{n}</td>
                    <td className="pr-2">{group(v, bits)}</td>
                    <td className="pr-2">{hex(v, bits / 4)}h</td>
                    <td className="pr-2">{v}</td>
                    <td>{sgn(v)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {op === "CMP" && <p className="mt-2 text-sm text-slate-500">CMP subtracts, sets the flags and throws the result away. {r1} still holds {result}.</p>}
            <div className="mt-4 flex max-w-sm overflow-hidden rounded-xl border-2 border-slate-400 text-center font-mono dark:border-slate-600">
              {(["AH", "AL"] as const).map((h) => (
                <div key={h} className={`flex-1 py-2 ${h === "AH" ? "border-r-2 border-slate-400 dark:border-slate-600" : ""} ${bits === 16 || h === "AL" ? "bg-indigo-50 dark:bg-indigo-950/50" : ""}`}>
                  <div className="text-xs text-slate-500">{h === "AH" ? "AH (bits 15–8)" : "AL (bits 7–0)"}</div>
                  <div className="text-xl font-bold">{hex(m!.read(h), 2)}</div>
                </div>
              ))}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              AX = {hex(m.regs[0])}h. {bits === 8 ? "An 8-bit operation only touches AL." : "A 16-bit operation uses both halves."} The 8086 has no 32-bit registers; it pairs DX:AX instead.
            </p>
          </div>
          <div className="space-y-2">
            {why.map(([k, n, t]) => (
              <div key={k} className={`flex items-center gap-3 rounded-xl border px-3 py-2 ${f[k] ? "border-indigo-400 bg-indigo-50 dark:border-indigo-700 dark:bg-indigo-950/40" : "border-slate-200 dark:border-slate-800"}`}>
                <span className={`flex h-9 w-14 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-bold ${f[k] ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}>
                  {k.toUpperCase()}={f[k]}
                </span>
                <span className="text-sm">
                  <b>{n}.</b> {t}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </VizFrame>
  );
}
