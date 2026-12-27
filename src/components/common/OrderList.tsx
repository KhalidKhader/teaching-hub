// Items the student puts in the right order with up and down buttons.
// `order` holds indexes into `items`, which are written in the right order.
import { ArrowDown, ArrowUp, CheckCircle2, XCircle } from "lucide-react";
import { moveItem } from "../../lib/order";
import { InlineMd } from "./Markdown";

export function OrderList(props: { items: string[]; order: number[]; onChange: (order: number[]) => void; disabled?: boolean; showResult?: boolean }) {
  const { items, order } = props;
  return (
    <ol className="space-y-2">
      {order.map((item, i) => {
        const right = item === i;
        const tone = !props.showResult ? "border-slate-200 dark:border-slate-700" : right ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40" : "border-rose-500 bg-rose-50 dark:bg-rose-950/40";
        return (
          <li key={item} className={`flex items-center gap-3 rounded-xl border px-3 py-2 ${tone}`}>
            <span className="w-5 shrink-0 text-right font-mono text-sm text-slate-500">{i + 1}</span>
            <span className="min-w-0 flex-1 break-words">
              <InlineMd text={items[item]} />
            </span>
            {props.showResult && (right ? <CheckCircle2 size={18} aria-label="Right place" className="shrink-0 text-emerald-600" /> : <XCircle size={18} aria-label="Wrong place" className="shrink-0 text-rose-600" />)}
            <span className="flex shrink-0 gap-1">
              {([-1, 1] as const).map((step) => (
                <button
                  key={step}
                  type="button"
                  aria-label={`Move item ${i + 1} ${step < 0 ? "up" : "down"}`}
                  disabled={props.disabled}
                  aria-disabled={!(i + step in order)} // stays focusable, so the keyboard keeps its place
                  onClick={() => i + step in order && props.onChange(moveItem(order, i, step))}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 hover:bg-slate-100 disabled:opacity-30 aria-disabled:opacity-30 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  {step < 0 ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                </button>
              ))}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
