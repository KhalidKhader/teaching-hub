// Split-pane workspace: instructions on the left; on the right the hub's
// simulator or the embedded online 8086 editor. The divider can be dragged,
// and the whole workspace can fill the screen for lectures.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AppWindow, BookMarked, Columns2, Cpu, ExternalLink, Globe, Info, Maximize2, Minimize2 } from "lucide-react";
import { toOnline } from "../../lib/emu8086";
import { useStored } from "../../lib/storage";
import { CopyButton } from "../common/CodeBlock";

export const ONLINE_EDITOR = "https://yjdoc2.github.io/8086-emulator-web/compile";
export const OTHER_EDITOR = "https://utilbloom.com/asmlab";

export type PaneTab = "sim" | "online";

function OnlineEditor({ storageKey, starterCode }: { storageKey: string; starterCode: string }) {
  // The same draft as the simulator, kept in sync through storage events.
  const [code] = useStored<string>(`code:${storageKey}`, starterCode);
  const t = toOnline(code);
  const side = () => {
    const w = Math.min(900, Math.round(window.screen.availWidth / 2));
    window.open(ONLINE_EDITOR, "asm-online-editor", `popup=yes,width=${w},height=${window.screen.availHeight},left=${window.screen.availWidth - w},top=0`);
  };
  return (
    <div className="flex h-full min-h-[34rem] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold">Blank screen?</span>
          <button type="button" onClick={side} className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 font-medium text-white hover:bg-indigo-500">
            <AppWindow size={15} /> Open Editor in Side Window
          </button>
          <a href={ONLINE_EDITOR} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
            <ExternalLink size={15} /> New Tab
          </a>
          <a href={OTHER_EDITOR} target="_blank" rel="noreferrer" title="Another online 8086 editor. It cannot be embedded, so it opens in a new tab" className="ml-auto inline-flex items-center gap-1 text-xs text-slate-500 hover:underline">
            UtilBloom ASM Lab <ExternalLink size={12} />
          </a>
        </div>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Some browsers and networks block embedded sites. If so, open the editor in a side window and work side by side with this page.
        </p>
        <div className="mt-2 rounded-lg bg-sky-50 px-2.5 py-1.5 text-xs text-sky-950 dark:bg-sky-950/40 dark:text-sky-100">
          {t.ok ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Info size={14} className="shrink-0" />
              <span className="min-w-0 flex-1">This editor uses its own syntax, not TASM. Copy your program already translated, paste it over the sample, then press Compile and Run.{t.notes.map((n) => ` ${n}`)}</span>
              <span className="rounded-md bg-white dark:bg-slate-900">
                <CopyButton text={t.code} label="Copy my code for this editor" />
              </span>
            </div>
          ) : (
            <span className="flex items-start gap-1.5">
              <Info size={14} className="mt-0.5 shrink-0" />
              <span>This program can't run in the online editor. {t.reason}. Use the simulator tab instead.</span>
            </span>
          )}
        </div>
      </div>
      <iframe src={ONLINE_EDITOR} title="Online 8086 editor (YJDoc2)" className="min-h-0 w-full flex-1 bg-white" allow="clipboard-write" />
    </div>
  );
}

export function AsmWorkbench(props: { left: ReactNode; sim: ReactNode; storageKey: string; starterCode: string; defaultTab?: PaneTab; title?: string }) {
  const [split, setSplit] = useStored<number>("asm:split", 38);
  const [tab, setTab] = useState<PaneTab>(props.defaultTab ?? "sim");
  const [full, setFull] = useState(false);
  const [drag, setDrag] = useState(false);
  const [opened, setOpened] = useState(tab === "online");
  const box = useRef<HTMLDivElement>(null);
  // Measured, not a media query: the course sidebar also takes space.
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    if (tab === "online") setOpened(true);
  }, [tab]);
  useEffect(() => {
    if (!full) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && setFull(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = old;
      window.removeEventListener("keydown", onKey);
    };
  }, [full]);

  useEffect(() => {
    const o = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 760));
    o.observe(box.current!);
    return () => o.disconnect();
  }, []);

  const move = (x: number) => {
    const r = box.current!.getBoundingClientRect();
    setSplit(Math.round(Math.min(65, Math.max(20, ((x - r.left) / r.width) * 100))));
  };
  const tabButton = (id: PaneTab, icon: ReactNode, label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === id}
      onClick={() => setTab(id)}
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium ${tab === id ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-white" : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"}`}
    >
      {icon} {label}
    </button>
  );

  return (
    <div className={full ? "fixed inset-0 z-50 flex flex-col bg-slate-50 p-3 dark:bg-slate-950" : "space-y-3"}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {full && props.title && <span className="mr-2 font-semibold">{props.title}</span>}
        <div role="tablist" aria-label="Workspace" className="flex gap-1 rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800">
          {tabButton("sim", <Cpu size={15} />, "TASM simulator")}
          {tabButton("online", <Globe size={15} />, "Online editor")}
        </div>
        <div className="ml-auto flex items-center gap-1 text-sm">
          {full && (
            <button type="button" onClick={() => window.dispatchEvent(new Event("asm-sheet"))} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800">
              <BookMarked size={16} /> Instructions
            </button>
          )}
          {!narrow && (
            <button type="button" title="Equal halves" onClick={() => setSplit(50)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800">
              <Columns2 size={16} /> 50/50
            </button>
          )}
          <button type="button" onClick={() => setFull(!full)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800">
            {full ? <Minimize2 size={16} /> : <Maximize2 size={16} />} {full ? "Exit full screen (Esc)" : "Full screen"}
          </button>
        </div>
      </div>
      <div ref={box} className={`${narrow ? "space-y-4" : "flex"} ${full ? "min-h-0 flex-1 overflow-y-auto" : ""} ${drag ? "select-none" : ""}`}>
        <div style={narrow ? undefined : { width: `${split}%` }} className={`min-w-0 ${full && !narrow ? "overflow-y-auto" : ""}`}>
          {props.left}
        </div>
        {!narrow && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize panes"
            aria-valuenow={split}
            aria-valuemin={20}
            aria-valuemax={65}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault();
              e.stopPropagation();
              setSplit(Math.min(65, Math.max(20, split + (e.key === "ArrowLeft" ? -2 : 2))));
            }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDrag(true);
            }}
            onPointerMove={(e) => drag && move(e.clientX)}
            onPointerUp={() => setDrag(false)}
            onPointerCancel={() => setDrag(false)}
            className="group mx-1 flex w-3 shrink-0 cursor-col-resize touch-none items-center justify-center"
          >
            <span className={`h-24 w-1.5 rounded-full ${drag ? "bg-indigo-500" : "bg-slate-300 group-hover:bg-indigo-400 dark:bg-slate-700"}`} />
          </div>
        )}
        <div className={`min-w-0 flex-1 ${full && !narrow ? "overflow-y-auto" : ""}`}>
          {/* Both stay mounted, so switching tabs keeps the program and the site. */}
          <div className={tab === "sim" ? "" : "hidden"}>{props.sim}</div>
          {opened && (
            // An iframe would swallow the pointer while dragging.
            <div className={`${tab === "online" ? "" : "hidden"} ${full ? "h-full" : "h-[80vh]"} ${drag ? "pointer-events-none" : ""}`}>
              <OnlineEditor storageKey={props.storageKey} starterCode={props.starterCode} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
