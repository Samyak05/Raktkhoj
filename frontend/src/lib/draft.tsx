import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { BankSearch, BloodGroup, Gender, RequestOut } from "./types";

export interface Draft {
  bloodGroup?: BloodGroup;
  lat?: number;
  lng?: number;
  locationLabel?: string;
  banks?: BankSearch;
  patientName?: string;
  patientAge?: string;
  patientGender?: Gender;
  units?: number;
  hospitalName?: string;
  contactPhone?: string;
  lastRequest?: RequestOut;
}

interface DraftState {
  draft: Draft;
  update: (patch: Partial<Draft>) => void;
  reset: () => void;
}

const KEY = "raktkhoj.draft";
const DraftContext = createContext<DraftState | null>(null);

/** The in-progress "find blood" flow. Kept in sessionStorage so a refresh or login redirect doesn't lose it. */
export function DraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>(() => {
    try { return JSON.parse(sessionStorage.getItem(KEY) ?? "{}"); } catch { return {}; }
  });

  useEffect(() => {
    try { sessionStorage.setItem(KEY, JSON.stringify(draft)); } catch { /* storage full or blocked */ }
  }, [draft]);

  const update = useCallback((patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch })), []);
  const reset = useCallback(() => setDraft({}), []);
  const value = useMemo(() => ({ draft, update, reset }), [draft, update, reset]);
  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
}

export function useDraft(): DraftState {
  const ctx = useContext(DraftContext);
  if (!ctx) throw new Error("useDraft must be used inside <DraftProvider>");
  return ctx;
}
