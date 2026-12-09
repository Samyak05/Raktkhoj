import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BellRing, CircleCheck, Hourglass, MessageCircle, Phone, Share2, UserCheck, Users } from "lucide-react";
import { api, ApiError } from "../lib/api";
import { useDraft } from "../lib/draft";
import { shareText } from "../lib/format";
import type { DonorCard } from "../lib/types";
import { Avatar, EmptyState, ErrorNote, Notice, PageHeader, Sheet, Spinner, StatCard } from "../components/ui";

const STATUS_STYLE: Record<string, string> = {
  accepted: "bg-success-soft text-success",
  notified: "bg-warning-soft text-warning",
  declined: "bg-surface-2 text-muted",
  ineligible: "bg-surface-2 text-muted",
};
const STATUS_LABEL: Record<string, string> = {
  accepted: "Ready to donate", notified: "Waiting for reply", declined: "Not available", ineligible: "Can't donate now",
};

export default function RequestStatus() {
  const id = Number(useParams().id);
  const { draft, reset } = useDraft();
  const req = draft.lastRequest?.id === id ? draft.lastRequest : undefined;
  const [cards, setCards] = useState<DonorCard[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(() => {
    api.requestDonors(id)
      .then((c) => { setCards(c); setError(null); })
      .catch((e) => setError(e instanceof ApiError ? e.message : "Something went wrong"));
  }, [id]);

  useEffect(() => {
    load();
    if (done) return;
    const t = setInterval(load, 8000); // simple polling; swap for SSE/WebSocket later
    return () => clearInterval(t);
  }, [load, done]);

  const accepted = cards?.filter((c) => c.status === "accepted").length ?? 0;
  const waiting = cards?.filter((c) => c.status === "notified").length ?? 0;
  // accepted donors first
  const sorted = cards ? [...cards].sort((a, b) => Number(b.status === "accepted") - Number(a.status === "accepted")) : null;

  async function fulfilled() {
    try { await api.markFulfilled(id); setDone(true); setConfirm(false); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Something went wrong"); setConfirm(false); }
  }

  async function share(c: DonorCard) {
    const r = await shareText(`${c.name} (${c.blood_group}) is ready to donate${req ? ` for ${req.patient_name}` : ""}. Call: ${c.phone}`);
    setToast(r === "copied" ? "Details copied. Paste them anywhere." : r === "failed" ? "Couldn't share" : null);
    setTimeout(() => setToast(null), 2500);
  }

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={`Request #${id}`}
        title={req ? <>{req.units} unit{req.units > 1 ? "s" : ""} of <span className="text-accent">{req.blood_group}</span> for {req.patient_name}</> : "Your blood request"}
        subtitle={!done ? <span className="flex items-center gap-1.5"><span className="h-2 w-2 animate-pulse rounded-full bg-success" /> Live: updates every few seconds</span> : undefined} />

      {done && <Notice tone="success" icon={CircleCheck}><b>Marked as fulfilled.</b> We hope the patient recovers soon.</Notice>}
      {error && <ErrorNote message={error} onRetry={load} />}
      {!cards && !error && <Spinner label="Loading donors…" />}

      {sorted && (
        <>
          <section className="grid grid-cols-3 gap-3 sm:gap-4">
            <StatCard icon={UserCheck} label="Ready" value={<span className="text-success">{accepted}</span>} />
            <StatCard icon={Hourglass} label="Waiting" value={<span className="text-warning">{waiting}</span>} />
            <StatCard icon={BellRing} label="Notified" value={sorted.length} />
          </section>

          {sorted.length === 0 ? (
            <EmptyState icon={Users} title="No donors were notified">Try a new search with a wider radius.</EmptyState>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {sorted.map((c) => (
                <li key={c.donor_id} className={`card ${c.status === "accepted" ? "ring-2 ring-success/40" : ""}`}>
                  <div className="flex items-center gap-3">
                    <Avatar name={c.name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">{c.name}</p>
                      <p className="text-sm text-muted">{c.blood_group} · {c.distance_km} km{c.city ? ` · ${c.city}` : ""}</p>
                    </div>
                    <span className={`chip shrink-0 ${STATUS_STYLE[c.status]}`}>{STATUS_LABEL[c.status]}</span>
                  </div>
                  {c.status === "accepted" && c.phone && (
                    <div className="mt-4 grid grid-cols-[1fr_1fr_auto] gap-2">
                      <a href={c.call_link ?? `tel:${c.phone}`} className="btn btn-primary py-2.5"><Phone className="h-4 w-4" /> Call</a>
                      <a href={c.whatsapp_link} target="_blank" rel="noreferrer" className="btn btn-green py-2.5"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
                      <button onClick={() => share(c)} className="btn btn-secondary px-3 py-2.5" aria-label="Share with family"><Share2 className="h-4 w-4" /></button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {toast && <div className="fixed inset-x-0 bottom-24 z-50 mx-auto w-fit rounded-full bg-ink px-4 py-2 text-sm text-bg shadow-pop">{toast}</div>}

      <div className="flex flex-col gap-3 sm:flex-row">
        {!done && <button onClick={() => setConfirm(true)} className="btn btn-secondary flex-1"><CircleCheck className="h-4 w-4" /> We got the blood. Mark fulfilled</button>}
        <Link to="/find" onClick={reset} className="btn btn-ghost flex-1">Start a new search</Link>
      </div>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Mark as fulfilled?">
        <p className="text-muted">Donors will stop receiving this request.</p>
        <div className="grid grid-cols-2 gap-3">
          <button className="btn btn-secondary" onClick={() => setConfirm(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={fulfilled}>Yes, fulfilled</button>
        </div>
      </Sheet>
    </div>
  );
}
