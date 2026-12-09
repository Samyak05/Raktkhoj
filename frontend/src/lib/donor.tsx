import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { api, ApiError } from "./api";
import { useAuth } from "./auth";
import { usePrefs } from "./prefs";
import type { DonorOut, IncomingRequest } from "./types";

export type DonorStatus = "anon" | "loading" | "none" | "ready" | "error";

interface DonorState {
  status: DonorStatus;        // "none" = logged in but no donor profile yet (GET /donors/me -> 404)
  donor: DonorOut | null;
  error: string | null;
  incoming: IncomingRequest[];
  reload: () => void;
  setDonor: (d: DonorOut) => void;
  refreshIncoming: () => void;
}

const DonorContext = createContext<DonorState | null>(null);
const POLL_MS = 30000;

/** Shares the signed-in donor (and their matched requests) across the layout and pages. */
export function DonorProvider({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth();
  const { prefs } = usePrefs();
  const [status, setStatus] = useState<DonorStatus>(isLoggedIn ? "loading" : "anon");
  const [donor, setDonorState] = useState<DonorOut | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [incoming, setIncoming] = useState<IncomingRequest[]>([]);
  const seen = useRef<Set<number>>(new Set());

  const reload = useCallback(() => {
    if (!isLoggedIn) { setStatus("anon"); setDonorState(null); return; }
    setStatus((s) => (s === "ready" ? s : "loading"));
    api.myDonor()
      .then((d) => { setDonorState(d); setStatus(d ? "ready" : "none"); setError(null); })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 404) { setDonorState(null); setStatus("none"); }
        else { setError(e instanceof ApiError ? e.message : "Something went wrong"); setStatus("error"); }
      });
  }, [isLoggedIn]);

  const refreshIncoming = useCallback(() => {
    api.incoming()
      .then((list) => {
        const open = list.filter((r) => r.status === "notified");
        const fresh = open.filter((r) => !seen.current.has(r.request_id));
        if (seen.current.size > 0 && fresh.length && prefs.notify.browser && document.hidden
            && "Notification" in window && Notification.permission === "granted") {
          new Notification(`${fresh[0].blood_group} blood needed ${fresh[0].distance_km} km away`, { body: "Open RaktKhoj to respond." });
        }
        open.forEach((r) => seen.current.add(r.request_id));
        setIncoming(list);
      })
      .catch(() => { /* badge is best-effort */ });
  }, [prefs.notify.browser]);

  useEffect(() => { reload(); }, [reload]);

  useEffect(() => {
    if (status !== "ready" || !prefs.notify.inApp) return;
    refreshIncoming();
    const t = setInterval(refreshIncoming, POLL_MS);
    return () => clearInterval(t);
  }, [status, prefs.notify.inApp, refreshIncoming]);

  const setDonor = useCallback((d: DonorOut) => { setDonorState(d); setStatus("ready"); }, []);

  const value = useMemo(() => ({ status, donor, error, incoming, reload, setDonor, refreshIncoming }),
    [status, donor, error, incoming, reload, setDonor, refreshIncoming]);
  return <DonorContext.Provider value={value}>{children}</DonorContext.Provider>;
}

export function useDonor(): DonorState {
  const ctx = useContext(DonorContext);
  if (!ctx) throw new Error("useDonor must be used inside <DonorProvider>");
  return ctx;
}

/** 0..1 progress from the last donation to the next eligible date (1 = eligible). */
export function eligibilityProgress(d: DonorOut): number {
  if (d.eligible || !d.last_donation_date || !d.next_eligible_date) return 1;
  const start = new Date(d.last_donation_date).getTime();
  const end = new Date(d.next_eligible_date).getTime();
  return Math.min(1, Math.max(0, (Date.now() - start) / Math.max(1, end - start)));
}

export function daysUntil(iso?: string): number {
  if (!iso) return 0;
  return Math.max(0, Math.ceil((new Date(iso + "T00:00:00").getTime() - Date.now()) / 86400000));
}
