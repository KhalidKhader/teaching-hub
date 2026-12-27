// Panels that show the state of the simulated 8086: registers, flags, stack,
// variables, memory dump and the screen.
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Keyboard } from "lucide-react";
import { COLS, hex, ROWS, SREG, type Machine } from "../../lib/emu8086";
import { useSettings } from "../../context/SettingsContext";
import { TEXT_COLORS, VGA, vgaCss } from "./palette";
import type { Before, MachineControl } from "./useMachine";

const signed = (v: number, bits: number) => (v >= 2 ** (bits - 1) ? v - 2 ** bits : v);
const CHANGED = "bg-amber-200 text-amber-950 dark:bg-amber-500/30 dark:text-amber-100";

export function Panel({ title, right, children, className = "" }: { title: string; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${className}`}>
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-3 py-1.5 dark:border-slate-800">
        <h4 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">{title}</h4>
        {right}
      </div>
      <div className="p-2">{children}</div>
    </section>
  );
}

const GENERAL: [string, number][] = [["AX", 0], ["BX", 3], ["CX", 1], ["DX", 2]];
const POINTERS: [string, number][] = [["SI", 6], ["DI", 7], ["BP", 5], ["SP", 4]];
const SEGS: [string, number][] = [["CS", 1], ["DS", 3], ["SS", 2], ["ES", 0]];
const FLAGS: [keyof Machine["flags"], string][] = [
  ["cf", "Carry: unsigned result did not fit"],
  ["zf", "Zero: the result was 0"],
  ["sf", "Sign: top bit of the result"],
  ["of", "Overflow: signed result did not fit"],
  ["pf", "Parity: even number of 1 bits in the low byte"],
  ["af", "Auxiliary carry: carry out of bit 3"],
  ["df", "Direction: 0 = SI/DI go up, 1 = down"],
  ["if", "Interrupts enabled"],
];

export function RegisterPanel({ m, before }: { m: Machine; before: Before | null }) {
  const cell = (label: string, v: number, old: number | undefined, halves: boolean) => {
    const hi = old !== undefined && v >> 8 !== old >> 8;
    const lo = old !== undefined && (v & 255) !== (old & 255);
    return (
      <div key={label} className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-1.5 py-1 dark:bg-slate-950" title={`${label} = ${v} unsigned, ${signed(v, 16)} signed${halves ? `\n${label[0]}H = ${v >> 8}, ${label[0]}L = ${v & 255}` : ""}`}>
        <span className="w-6 font-mono text-xs font-bold text-rose-700 dark:text-rose-300">{label}</span>
        <span className="font-mono text-sm">
          <span className={`rounded px-0.5 ${hi ? CHANGED : ""}`}>{hex(v >> 8, 2)}</span>
          <span className={`rounded px-0.5 ${lo ? CHANGED : ""}`}>{hex(v & 255, 2)}</span>
        </span>
        <span className="ml-auto font-mono text-[0.68rem] text-slate-500 dark:text-slate-400">{v}</span>
      </div>
    );
  };
  return (
    <Panel title="Registers" right={<span className="text-[0.68rem] text-slate-500">hex · decimal</span>}>
      <div className="grid grid-cols-2 gap-1">
        {GENERAL.map(([n, i], k) => [cell(n, m.regs[i], before?.regs[i], true), cell(POINTERS[k][0], m.regs[POINTERS[k][1]], before?.regs[POINTERS[k][1]], false)])}
        {SEGS.map(([n, i]) => cell(n, m.segs[i], before?.segs[i], false))}
      </div>
      <div className="mt-1 flex items-center gap-1.5 rounded-lg bg-slate-50 px-1.5 py-1 font-mono text-sm dark:bg-slate-950">
        <span className="w-6 text-xs font-bold text-rose-700 dark:text-rose-300">IP</span>
        {hex(m.ip)}
        <span className="ml-auto font-sans text-xs text-slate-500">{m.steps.toLocaleString()} {m.steps === 1 ? "step" : "steps"}</span>
      </div>
      <div className="mt-2 grid grid-cols-4 gap-1">
        {FLAGS.map(([f, tip]) => {
          const on = m.flags[f];
          const changed = before && before.flags[f] !== on;
          return (
            <div
              key={f}
              title={tip}
              className={`rounded-md border px-1 py-0.5 text-center font-mono text-xs ${changed ? "ring-2 ring-amber-400" : ""} ${on ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400"}`}
            >
              {f.toUpperCase()}
              <b className="ml-1">{on}</b>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

export function StackPanel({ m }: { m: Machine }) {
  const sp = m.regs[4];
  const bp = m.regs[5];
  const top = m.stackTop;
  const rows: number[] = [];
  for (let a = sp - 4; a < Math.min(top, sp + 20); a += 2) if (a >= 0) rows.push(a);
  if (rows.length < 6) for (let a = (rows[0] ?? top) - 2; rows.length < 6 && a >= 0; a -= 2) rows.unshift(a);
  const wrote = new Set(m.lastWrites);
  return (
    <Panel title="Stack" right={<span className="font-mono text-[0.68rem] text-slate-500">SS:SP = {hex(m.segs[2])}:{hex(sp)}</span>}>
      <div className="space-y-0.5 font-mono text-sm">
        {rows.map((a) => {
          const live = a >= sp;
          return (
            <div key={a} className={`flex items-center gap-2 rounded px-1.5 ${wrote.has(m.phys(m.segs[2], a)) ? CHANGED : live ? "bg-slate-50 dark:bg-slate-950" : "text-slate-400 dark:text-slate-600"}`}>
              <span className="text-xs">{hex(a)}</span>
              <span className="font-semibold">{hex(m.rw(m.segs[2], a))}</span>
              <span className="ml-auto font-sans text-xs font-bold text-indigo-600 dark:text-indigo-300">
                {a === sp ? "← SP" : ""} {a === bp && bp !== 0 ? "← BP" : ""}
              </span>
            </div>
          );
        })}
        {sp >= top && <div className="px-1.5 text-xs text-slate-500">The stack is empty (SP = {hex(sp)}).</div>}
      </div>
    </Panel>
  );
}

const printable = (b: number) => (b >= 32 && b < 127 ? String.fromCharCode(b) : "·");

export function MemoryPanel({ m }: { m: Machine }) {
  const vars = [...m.program.symbols.values()].filter((s) => s.kind === "var");
  const [seg, setSeg] = useState("ds");
  const [from, setFrom] = useState("0000");
  const wrote = new Set(m.lastWrites);
  const start = parseInt(from || "0", 16) & 0xfff0;
  const sv = m.segs[SREG.indexOf(seg)];
  return (
    <Panel title="Memory">
      {vars.length > 0 && (
        <div className="mb-2 max-h-56 overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 text-left text-xs text-slate-500 dark:bg-slate-800">
              <tr>
                <th className="px-2 py-1">Variable</th>
                <th className="px-2 py-1">Offset</th>
                <th className="px-2 py-1">Value (hex)</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              {vars.map((s) => {
                const shown = Math.min(s.count, 24);
                const vals = m.variable(s.name, shown);
                const base = m.program.segments[s.seg].para * 16 + s.value;
                const text = s.size === 1 && s.count > 1 ? vals.map(printable).join("") : "";
                return (
                  <tr key={s.name} className="border-t border-slate-100 align-top dark:border-slate-800">
                    <td className="px-2 py-1">
                      {s.name} <span className="text-xs text-slate-500">{s.size === 1 ? "DB" : s.size === 2 ? "DW" : "DD"}</span>
                    </td>
                    <td className="px-2 py-1 text-slate-500">{hex(s.value)}</td>
                    <td className="px-2 py-1">
                      <div className="flex flex-wrap gap-x-1.5">
                        {vals.map((v, i) => (
                          <span key={i} className={`rounded ${Array.from({ length: s.size || 1 }, (_, b) => base + i * (s.size || 1) + b).some((a) => wrote.has(a)) ? CHANGED : ""}`} title={`${v}${s.size ? `, signed ${signed(v, s.size * 8)}` : ""}`}>
                            {hex(v, (s.size || 1) * 2)}
                          </span>
                        ))}
                        {s.count > shown && <span className="text-slate-400">…</span>}
                      </div>
                      {text && <div className="text-xs whitespace-pre text-slate-500">"{text}"</div>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="mb-1 flex items-center gap-1 text-xs text-slate-500">
        Dump
        <select value={seg} onChange={(e) => setSeg(e.target.value)} aria-label="Segment" className="rounded border border-slate-300 bg-white px-1 py-0.5 font-mono dark:border-slate-700 dark:bg-slate-950">
          {["ds", "es", "ss", "cs"].map((s) => (
            <option key={s} value={s}>
              {s.toUpperCase()}
            </option>
          ))}
        </select>
        :
        <input
          value={from}
          aria-label="Start offset in hex"
          onChange={(e) => setFrom(e.target.value.replace(/[^0-9a-f]/gi, "").slice(0, 4).toUpperCase())}
          className="w-14 rounded border border-slate-300 bg-white px-1 py-0.5 font-mono dark:border-slate-700 dark:bg-slate-950"
        />
        h
      </div>
      <div className="overflow-x-auto font-mono text-[0.72rem] leading-5">
        {Array.from({ length: 6 }, (_, r) => {
          const off = (start + r * 16) & 0xffff;
          return (
            <div key={r} className="flex gap-2 whitespace-pre">
              <span className="text-slate-500">{hex(off)}</span>
              <span>
                {Array.from({ length: 16 }, (_, i) => {
                  const a = m.phys(sv, off + i);
                  return (
                    <span key={i} className={`rounded ${wrote.has(a) ? CHANGED : m.mem[a] ? "" : "text-slate-400 dark:text-slate-600"}`}>
                      {hex(m.mem[a], 2)}
                      {i === 7 ? "  " : " "}
                    </span>
                  );
                })}
              </span>
              <span className="text-slate-500">{Array.from({ length: 16 }, (_, i) => printable(m.mem[m.phys(sv, off + i)])).join("")}</span>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

const SCANS: Record<string, number> = { ArrowUp: 0x48, ArrowDown: 0x50, ArrowLeft: 0x4b, ArrowRight: 0x4d, F1: 0x3b, F2: 0x3c, F3: 0x3d };

/** Typed keys in readable form: Enter and lone spaces are visible. */
export const showKeys = (s: string) => (s.trim() || s.includes("\n") ? s.replace(/\n/g, " ⏎ ") : "Space");

/** Does everything on the text screen fit in the top-left 40 x 12 cells? */
function fitsQuarter(m: Machine) {
  if (m.row >= 12 || m.col > 40) return false;
  for (let r = 0; r < ROWS; r++)
    for (let k = r < 12 ? 40 : 0; k < COLS; k++) {
      const a = 0xb8000 + 2 * (r * COLS + k);
      if (m.mem[a] > 32 || m.mem[a + 1] >> 4) return false;
    }
  return true;
}

export function ScreenPanel({ ctl, hint }: { ctl: MachineControl; hint?: string }) {
  const { m } = ctl;
  const canvas = useRef<HTMLCanvasElement>(null);
  const [focus, setFocus] = useState(false);
  const { lectureMode } = useSettings();
  const waiting = m?.state === "input";
  // 80 columns are unreadable in a narrow pane, so short output is shown at 2x.
  const [whole, setWhole] = useState(false);
  const text = m?.mode !== 0x13;
  const zoom = text && !whole && (!m || fitsQuarter(m)) ? 2 : 1;

  useEffect(() => {
    const c = canvas.current;
    const g = c?.getContext("2d");
    if (!c || !g) return;
    g.fillStyle = "#000";
    g.fillRect(0, 0, c.width, c.height);
    if (!m) return;
    g.textBaseline = "top";
    if (m.mode === 0x13) {
      const img = g.createImageData(320, 200);
      for (let i = 0; i < 64000; i++) {
        const p = VGA[m.mem[0xa0000 + i]];
        img.data[i * 4] = p[0];
        img.data[i * 4 + 1] = p[1];
        img.data[i * 4 + 2] = p[2];
        img.data[i * 4 + 3] = 255;
      }
      const t = document.createElement("canvas");
      t.width = 320;
      t.height = 200;
      t.getContext("2d")!.putImageData(img, 0, 0);
      g.imageSmoothingEnabled = false;
      g.drawImage(t, 0, 0, c.width, c.height);
      g.font = "bold 28px ui-monospace, Menlo, Consolas, monospace";
      for (const x of m.glyphs) {
        g.fillStyle = vgaCss(x.color);
        g.fillText(String.fromCharCode(x.ch), x.col * 32, x.row * 32 + 2);
      }
      return;
    }
    const w = (c.width / COLS) * zoom;
    const h = (c.height / ROWS) * zoom;
    g.font = `${h * 0.8}px ui-monospace, Menlo, Consolas, monospace`;
    for (let r = 0; r < ROWS; r++)
      for (let k = 0; k < COLS; k++) {
        const a = 0xb8000 + 2 * (r * COLS + k);
        const at = m.mem[a + 1];
        if (at >> 4) {
          g.fillStyle = TEXT_COLORS[(at >> 4) & 15];
          g.fillRect(k * w, r * h, w + 0.5, h + 0.5);
        }
        const ch = m.mem[a];
        if (ch > 32) {
          g.fillStyle = TEXT_COLORS[at & 15];
          g.fillText(CP437[ch] ?? String.fromCharCode(ch), k * w, r * h + h * 0.12, w);
        }
      }
    if (waiting || m.state === "ready") {
      g.fillStyle = "#ffffff";
      g.fillRect(m.col * w, m.row * h + h * 0.85, w, h * 0.12);
    }
  });

  // A running program that asks for a key gets the keyboard, unless the user
  // is typing somewhere else.
  const screen = useRef<HTMLDivElement>(null);
  const wantsKey = waiting && ctl.running;
  useEffect(() => {
    if (wantsKey && (document.activeElement === document.body || document.activeElement?.tagName === "BUTTON")) screen.current?.focus({ preventScroll: true });
  }, [wantsKey]);

  const onKey = (e: KeyboardEvent) => {
    // After the program ends, keys go back to the page (Lecture Mode arrows).
    if (!m || m.state === "done" || m.state === "error") return;
    if (e.metaKey || e.ctrlKey || e.altKey || e.key === "Tab") return;
    e.stopPropagation();
    let used = true;
    if (e.key === "Enter") ctl.type("\n");
    else if (e.key === "Backspace") {
      if (waiting && m && m.input.length > m.inPos) ctl.erase();
      else ctl.type("\b");
    } else if (e.key === "Escape") ctl.type("\x1b");
    else if (SCANS[e.key]) ctl.typeScan(SCANS[e.key]);
    else if (e.key.length === 1) ctl.type(e.key);
    else used = false;
    if (used) e.preventDefault();
  };
  const pending = m && waiting ? String.fromCharCode(...m.input.slice(m.inPos)) : "";

  return (
    <Panel
      title="Screen"
      right={
        text ? (
          <button type="button" title="Switch between the full 80×25 screen and a 2× view of its top left part" onClick={() => setWhole(!whole)} className="text-[0.68rem] text-slate-500 underline decoration-dotted hover:text-slate-800 dark:hover:text-slate-200">
            text mode · {zoom === 2 ? "zoomed 2×" : "80×25"}
          </button>
        ) : (
          <span className="text-[0.68rem] text-slate-500">mode 13h · 320×200</span>
        )
      }
    >
      <div
        ref={screen}
        role="application"
        aria-label="Simulated screen. Click and type to send keys to the program"
        tabIndex={0}
        onKeyDown={onKey}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        className={`cursor-text overflow-hidden rounded-lg bg-black p-1.5 outline-none ${focus ? "ring-2 ring-indigo-500" : ""} ${waiting && !focus ? "ring-2 ring-amber-400" : ""}`}
      >
        <canvas ref={canvas} width={1280} height={800} className="block w-full" />
      </div>
      <div className="mt-1.5 flex min-h-6 flex-wrap items-center gap-2 text-xs text-slate-500" aria-live="polite">
        {waiting ? (
          <span className="inline-flex items-center gap-1.5 rounded bg-amber-100 px-2 py-0.5 font-medium text-amber-900 dark:bg-amber-900/50 dark:text-amber-100">
            <Keyboard size={14} /> {focus ? "Type now." : "Waiting for a key: click the screen and type."}
            {pending && <code>typed: {pending} (press Enter)</code>}
          </span>
        ) : (
          !lectureMode && !m && <span>Run the program to see its output here.</span>
        )}
        {hint && <span>Example input: <code className="font-mono">{showKeys(hint)}</code></span>}
      </div>
    </Panel>
  );
}

// Box-drawing and block characters that DOS programs use above ASCII 127.
const CP437: Record<number, string> = Object.fromEntries(
  [..."░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀"].map((c, i) => [176 + i, c]),
);
Object.assign(CP437, { 1: "☺", 2: "☻", 3: "♥", 4: "♦", 5: "♣", 6: "♠", 7: "•", 16: "►", 17: "◄", 24: "↑", 25: "↓", 26: "→", 27: "←", 30: "▲", 31: "▼", 241: "±", 248: "°", 251: "√", 254: "■" });
