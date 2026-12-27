// Side drawer with the reference. It does not block the page, so students can
// keep coding while it is open.
import { useEffect } from "react";
import { ExternalLink, X } from "lucide-react";
import { Link } from "react-router-dom";
import { InstructionSheet } from "./InstructionSheet";

export default function InstructionDrawer({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation(); // Esc closes the drawer before full screen
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);
  return (
    <aside aria-label="8086 instruction sheet" className="no-print fixed inset-y-0 right-0 z-[60] flex w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-2 px-3 py-2">
        <b className="flex-1">8086 Instruction Sheet</b>
        <Link to="/asm/reference" onClick={onClose} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
          Full page <ExternalLink size={13} />
        </Link>
        <button type="button" onClick={onClose} title="Close (Esc)" className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800">
          <X size={18} />
        </button>
      </div>
      <InstructionSheet autoFocus />
    </aside>
  );
}
