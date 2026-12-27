import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useStored } from "../lib/storage";

export interface Settings {
  theme: "light" | "dark";
  lectureMode: boolean;
  /** Extra-large projector text (only applies in lecture mode). */
  lectureXL: boolean;
  /** Instructor override: show every answer key without clicking. Forced off in lecture mode. */
  revealAll: boolean;
  sidebarOpen: boolean;
}

const systemDark = typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;

const DEFAULTS: Settings = {
  theme: systemDark ? "dark" : "light",
  lectureMode: false,
  lectureXL: false,
  revealAll: false,
  sidebarOpen: true,
};

interface Ctx extends Settings {
  set: (patch: Partial<Settings>) => void;
  toggleTheme: () => void;
  toggleLecture: () => void;
  /** Whether answer keys should be shown open (respecting lecture mode). */
  answersOpen: boolean;
}

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useStored<Settings>("settings", DEFAULTS);
  const s = { ...DEFAULTS, ...stored };

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", s.theme === "dark");
    root.classList.toggle("lecture", s.lectureMode);
    root.classList.toggle("lecture-xl", s.lectureMode && s.lectureXL);
  }, [s.theme, s.lectureMode, s.lectureXL]);

  const set = (patch: Partial<Settings>) => setStored((prev) => ({ ...DEFAULTS, ...prev, ...patch }));

  const value: Ctx = {
    ...s,
    set,
    toggleTheme: () => set({ theme: s.theme === "dark" ? "light" : "dark" }),
    toggleLecture: () => set({ lectureMode: !s.lectureMode, revealAll: false, sidebarOpen: s.lectureMode }),
    answersOpen: s.revealAll && !s.lectureMode,
  };
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Ctx {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}
