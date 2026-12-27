// Runs programs on the real engine behind the embedded online editor
// (github.com/YJDoc2/8086-Emulator-Web, MIT/Apache-2.0), so every "online
// editor" version in the course is checked against what students will use.
// The WebAssembly file is downloaded once into scripts/.out (not committed).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SITE = "https://yjdoc2.github.io/8086-emulator-web/";
const cache = join(import.meta.dirname, ".out/yjdoc2.wasm");

export interface OnlineResult {
  output: string;
  error: string | null;
  regs: Record<string, number>;
  steps: number;
}
export type OnlineRunner = (source: string, inputs?: string[]) => OnlineResult;

/** Returns null when the engine cannot be downloaded (for example, offline). */
export async function loadOnline(): Promise<OnlineRunner | null> {
  if (!existsSync(cache)) {
    try {
      const page = await (await fetch(SITE, { signal: AbortSignal.timeout(20000) })).text();
      const name = page.match(/\d+:"([0-9a-f]{16,})"\}\[e\]\+"\.module\.wasm"/)?.[1];
      if (!name) return null;
      const res = await fetch(`${SITE}${name}.module.wasm`, { signal: AbortSignal.timeout(40000) });
      if (!res.ok) return null;
      mkdirSync(join(import.meta.dirname, ".out"), { recursive: true });
      writeFileSync(cache, new Uint8Array(await res.arrayBuffer()));
    } catch {
      return null;
    }
  }
  const mod = new WebAssembly.Module(readFileSync(cache));
  const dec = new TextDecoder();
  const enc = new TextEncoder();

  return (source, inputs = []) => {
    const heap: unknown[] = [];
    // A fresh instance per program: an engine panic must not affect the next one.
    const inst = new WebAssembly.Instance(mod, {
      "./emulator_8086_web_bg.js": {
        __wbindgen_string_new: (p: number, n: number) => heap.push(dec.decode(new Uint8Array(w.memory.buffer, p >>> 0, n))) - 1,
        __wbindgen_throw: (p: number, n: number) => {
          throw new Error(dec.decode(new Uint8Array(w.memory.buffer, p >>> 0, n)));
        },
      },
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = inst.exports as any;
    const str = (s: string): [number, number] => {
      const b = enc.encode(s);
      const p = w.__wbindgen_malloc(b.length, 1) >>> 0;
      new Uint8Array(w.memory.buffer, p, b.length).set(b);
      return [p, b.length];
    };
    const ret3 = (f: (sp: number) => void) => {
      const sp = w.__wbindgen_add_to_stack_pointer(-16);
      try {
        f(sp);
        const v = new Int32Array(w.memory.buffer, sp, 3);
        if (v[2]) throw new Error(String(heap[v[1]]));
        return v[0];
      } finally {
        w.__wbindgen_add_to_stack_pointer(16);
      }
    };
    const out: OnlineResult = { output: "", error: null, regs: {}, steps: 0 };
    const lines = [...inputs];
    try {
      const d = ret3((sp) => w.preprocess(sp, ...str(source)));
      const opt = (v: number) => (v === 16777215 ? undefined : v);
      for (; out.steps < 200000; out.steps++) {
        const r = ret3((sp) => w.webdriver_next(sp, d));
        const halt = opt(w.__wbg_get_interpreterresult_halt(r));
        const int = opt(w.__wbg_get_interpreterresult_int(r));
        const ah = opt(w.__wbg_get_interpreterresult_ah(r));
        w.__wbg_interpreterresult_free(r);
        if (halt) break;
        if (int === 10) out.output += heap[w.webdriver_int_10(d)];
        if (int === 21 && ah === 2) out.output += heap[w.webdriver_get_int_21(d)];
        if (int === 21 && (ah === 1 || ah === 10)) {
          if (!lines.length) throw new Error("The program asked for more input than the test supplies");
          w.webdriver_set_int_21(d, ...str(lines.shift()!));
        }
      }
      if (out.steps >= 200000) throw new Error("Did not stop after 200000 steps");
      const g = w.webdriver_get_reg(d);
      const r = (n: string) => w[`__wbg_get_jsreg_${n}`](g);
      for (const x of ["a", "b", "c", "d"]) out.regs[`${x}x`] = r(`${x}h`) * 256 + r(`${x}l`);
      for (const x of ["si", "di", "bp", "sp"]) out.regs[x] = r(x);
    } catch (e) {
      out.error = (e as Error).message;
    }
    return out;
  };
}
