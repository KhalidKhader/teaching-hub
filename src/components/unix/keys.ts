// Turns browser key events into the key names of the Vim engine.
import type { KeyboardEvent } from "react";

const NAMES: Record<string, string> = { Escape: "Esc", ArrowLeft: "Left", ArrowRight: "Right", ArrowUp: "Up", ArrowDown: "Down" };
const PLAIN = new Set(["Enter", "Backspace", "Delete", "Tab", "Home", "End", "PageUp", "PageDown", "Insert"]);

/** Null for keys that the browser should keep, and for phone keyboards that send no names. */
export function keyName(e: KeyboardEvent): string | null {
  if (e.metaKey || e.nativeEvent.isComposing || e.key === "Unidentified" || e.key === "Process" || e.key === "Dead") return null;
  if (e.key.length === 1) {
    // AltGr types characters such as @ and { on many keyboards.
    if (e.ctrlKey && !e.altKey) return `C-${e.key.toLowerCase()}`;
    return e.key;
  }
  return NAMES[e.key] ?? (PLAIN.has(e.key) ? e.key : null);
}
export const isTouch = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
