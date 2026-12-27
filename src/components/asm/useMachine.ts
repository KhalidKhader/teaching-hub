// Runs a TASM program on the simulator from React: assemble, step, step back,
// run at full or slow speed, breakpoints and typed input.
import { useCallback, useEffect, useRef, useState } from "react";
import { assemble, Machine } from "../../lib/emu8086";

export type Speed = "full" | "fast" | "slow";
const PER_SECOND: Record<Speed, number> = { full: Infinity, fast: 10, slow: 2 };

export interface Before {
  regs: number[];
  segs: number[];
  flags: Machine["flags"];
}

export function useMachine(source: string, breakpoints?: Set<number>) {
  const [, setTick] = useState(0);
  const draw = useCallback(() => setTick((t) => t + 1), []);
  const machine = useRef<Machine | null>(null);
  const built = useRef<string | null>(null);
  const before = useRef<Before | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const [running, setRunning] = useState(false);
  const live = useRef(false);
  const speed = useRef<Speed>("full");
  const stops = useRef(breakpoints);
  stops.current = breakpoints;

  const halt = useCallback(() => {
    window.clearTimeout(timer.current);
    live.current = false;
    setRunning(false);
  }, []);
  useEffect(() => halt, [halt]);

  const build = useCallback(() => {
    halt();
    const m = new Machine(assemble(source), { record: true });
    machine.current = m;
    built.current = source;
    before.current = null;
    draw();
    return m;
  }, [source, halt, draw]);

  /** The machine for the current text: edited code is assembled again. */
  const ready = useCallback(() => {
    const m = machine.current;
    return m && built.current === source ? m : build();
  }, [source, build]);

  const remember = (m: Machine) => {
    before.current = { regs: [...m.regs], segs: [...m.segs], flags: { ...m.flags } };
  };

  const step = useCallback(() => {
    halt();
    const m = ready();
    remember(m);
    if (m.state === "break") m.state = "ready";
    m.step();
    m.delay = 0;
    draw();
  }, [ready, halt, draw]);

  const back = useCallback(() => {
    halt();
    machine.current?.back();
    before.current = null;
    draw();
  }, [halt, draw]);

  const loop = useCallback(() => {
    const m = machine.current;
    if (!m || !live.current) return;
    const rate = PER_SECOND[speed.current];
    const until = performance.now() + 10;
    remember(m);
    for (;;) {
      const s = m.step();
      if (s !== "ready") {
        // A program waiting for a key stays "running" and resumes on input.
        if (s !== "input") halt();
        draw();
        return;
      }
      if (stops.current?.size) {
        const line = m.current?.line;
        if (line !== undefined && stops.current.has(line)) {
          halt();
          draw();
          return;
        }
      }
      if (m.delay || rate !== Infinity || performance.now() > until) break;
    }
    draw();
    const wait = m.delay ? Math.min(m.delay / 1000, 3000) : rate === Infinity ? 0 : 1000 / rate;
    m.delay = 0;
    timer.current = window.setTimeout(loop, wait);
  }, [halt, draw]);

  const run = useCallback(
    (at: Speed = "full") => {
      let m = ready();
      if (m.state === "done" || m.state === "error") m = build();
      if (m.state === "error") return draw();
      if (m.state === "break") m.state = "ready";
      window.clearTimeout(timer.current);
      speed.current = at;
      live.current = true;
      setRunning(true);
      loop();
    },
    [ready, build, loop, draw],
  );

  const resume = useCallback(() => {
    const m = machine.current;
    if (!m) return;
    if (live.current) {
      window.clearTimeout(timer.current);
      loop();
    } else draw();
  }, [loop, draw]);

  const type = useCallback(
    (text: string) => {
      machine.current?.type(text);
      resume();
    },
    [resume],
  );
  const typeScan = useCallback(
    (scan: number) => {
      machine.current?.typeScan(scan);
      resume();
    },
    [resume],
  );
  const erase = useCallback(() => {
    const m = machine.current;
    if (m && m.input.length > m.inPos) m.input.pop();
    draw();
  }, [draw]);

  const stale = built.current !== null && built.current !== source;
  const m = stale ? null : machine.current;
  return { m, before: before.current, running, stale, build, step, back, run, pause: halt, type, typeScan, erase };
}
export type MachineControl = ReturnType<typeof useMachine>;
