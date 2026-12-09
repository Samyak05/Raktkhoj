import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/**
 * Device-only preferences (Appearance, Notifications). Nothing here is sent to the backend:
 * the API has no settings endpoint. Stored in localStorage under `raktkhoj.prefs`.
 */
export type ThemeMode = "system" | "light" | "dark";

export interface Prefs {
  theme: ThemeMode;
  accentHue: number;
  compact: boolean;
  notify: {
    inApp: boolean;        // badge + polling for new matching requests
    browser: boolean;      // system notification while the tab is open (needs permission)
    eligibleReminder: boolean; // banner on Home when you become eligible again
  };
}

export const ACCENTS = [
  { name: "Crimson", hue: 352 },
  { name: "Rose", hue: 336 },
  { name: "Coral", hue: 10 },
  { name: "Violet", hue: 268 },
  { name: "Ocean", hue: 212 },
  { name: "Teal", hue: 178 },
] as const;

export const DEFAULT_PREFS: Prefs = {
  theme: "system",
  accentHue: 352,
  compact: false,
  notify: { inApp: true, browser: false, eligibleReminder: true },
};

const KEY = "raktkhoj.prefs";

function load(): Prefs {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return { ...DEFAULT_PREFS, ...raw, notify: { ...DEFAULT_PREFS.notify, ...raw.notify } };
  } catch {
    return DEFAULT_PREFS;
  }
}

interface PrefsState {
  prefs: Prefs;
  set: (patch: Partial<Prefs>) => void;
  setNotify: (patch: Partial<Prefs["notify"]>) => void;
  reset: () => void;
  resolvedTheme: "light" | "dark";
}

const PrefsContext = createContext<PrefsState | null>(null);
const darkQuery = () => window.matchMedia?.("(prefers-color-scheme: dark)");

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(load);
  const [systemDark, setSystemDark] = useState(() => !!darkQuery()?.matches);

  useEffect(() => {
    const q = darkQuery();
    if (!q) return;
    const on = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);

  const resolvedTheme = prefs.theme === "system" ? (systemDark ? "dark" : "light") : prefs.theme;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    root.dataset.density = prefs.compact ? "compact" : "comfortable";
    root.style.setProperty("--accent-h", String(prefs.accentHue));
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* storage blocked */ }
  }, [prefs, resolvedTheme]);

  const set = useCallback((patch: Partial<Prefs>) => setPrefs((p) => ({ ...p, ...patch })), []);
  const setNotify = useCallback(
    (patch: Partial<Prefs["notify"]>) => setPrefs((p) => ({ ...p, notify: { ...p.notify, ...patch } })), []);
  const reset = useCallback(() => setPrefs(DEFAULT_PREFS), []);

  const value = useMemo(() => ({ prefs, set, setNotify, reset, resolvedTheme }),
    [prefs, set, setNotify, reset, resolvedTheme]);
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs(): PrefsState {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used inside <PrefsProvider>");
  return ctx;
}
