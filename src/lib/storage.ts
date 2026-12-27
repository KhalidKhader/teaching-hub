// localStorage helpers. Every key is prefixed with "hub:" so a reset only
// touches this app's data.
import { useCallback, useEffect, useState } from "react";

const PREFIX = "hub:";
const EVENT = "hub-storage";

export function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeStore<T>(key: string, value: T) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the app keeps working without persistence */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

export function removeStore(key: string) {
  localStorage.removeItem(PREFIX + key);
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

export function clearAllStore() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(PREFIX))
    .forEach((k) => localStorage.removeItem(k));
  window.dispatchEvent(new CustomEvent(EVENT, { detail: "*" }));
}

/** useState backed by localStorage, synced across components and tabs. */
export function useStored<T>(key: string, fallback: T): [T, (v: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => readStore(key, fallback));

  useEffect(() => {
    setValue(readStore(key, fallback));
    const onChange = (e: Event) => {
      const k = (e as CustomEvent).detail;
      if (k === key || k === "*") setValue(readStore(key, fallback));
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === PREFIX + key || e.key === null) setValue(readStore(key, fallback));
    };
    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onStorage);
    };
    // fallback is intentionally excluded: callers pass literals
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const set = useCallback(
    (v: T | ((prev: T) => T)) => {
      const next = typeof v === "function" ? (v as (p: T) => T)(readStore(key, fallback)) : v;
      writeStore(key, next);
      setValue(next);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  return [value, set];
}
