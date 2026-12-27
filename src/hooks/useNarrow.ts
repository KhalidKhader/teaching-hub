// True on phone-sized screens (below Tailwind's md breakpoint).
import { useSyncExternalStore } from "react";

const query = window.matchMedia("(max-width: 767.98px)");

function subscribe(onChange: () => void) {
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function useNarrow(): boolean {
  return useSyncExternalStore(subscribe, () => query.matches);
}
