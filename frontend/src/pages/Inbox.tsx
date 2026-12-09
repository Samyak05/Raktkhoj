import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { HandHeart, Inbox as InboxIcon, MapPin, MessageCircle, Phone, UserPlus } from "lucide-react";
import { api, ApiError } from "../lib/api";
import { useDonor } from "../lib/donor";
import { timeAgo } from "../lib/format";
import type { IncomingRequest, RespondOut } from "../lib/types";
import { BloodBadge, EmptyState, ErrorNote, Notice, PageHeader, Sheet, Spinner } from "../components/ui";

export default function Inbox() {
  const { refreshIncoming } = useDonor();
  const [items, setItems] = useState<IncomingRequest[] | null>(null);
  const [needsSignup, setNeedsSignup] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Record<number, RespondOut>>({});
  const [asking, setAsking] = useState<IncomingRequest | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api.incoming()
      .then((l) => { setItems(l); setError(null); })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 404) setNeedsSignup(true);
        else setError(e instanceof ApiError ? e.message : "Something went wrong");
      });
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [load]);

  async function answer(item: IncomingRequest, accept: boolean, donatedRecently?: boolean) {
    setBusy(true); setError(null);
    try {
      const r = await api.respond(item.request_id, accept, donatedRecently);
      setResults((m) => ({ ...m, [item.request_id]: r }));
      setItems((l) => l?.filter((x) => x.request_id !== item.request_id) ?? null);
      setAsking(null);
      refreshIncoming();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Something went wrong");
    } finally { setBusy(false); }
  }

  if (needsSignup) {
    return (
      <div className="mx-auto max-w-md pt-6">
        <EmptyState icon={UserPlus} title="Register as a donor first"
          action={<Link to="/profile/setup" className="btn btn-primary w-full">Become a donor</Link>}>
          Then requests matching your blood group will show up here.
        </EmptyState>
      </div>
    );
  }
  if (!items && !error) return <Spinner />;

  const open = items?.filter((r) => r.status === "notified") ?? [];
  const done = Object.entries(results);
  return (
    <div className="space-y-6">
      <PageHeader title="Blood requests for you" subtitle="Matched to your blood group and location." />
      {error && <ErrorNote message={error} onRetry={load} />}

      {done.map(([id, r]) => (
        r.status === "accepted" ? (
          <section key={id} className="card ring-2 ring-success/40">
            <p className="flex items-center gap-2 font-bold text-success"><HandHeart className="h-5 w-5" /> Thank you! Contact them now</p>
            {r.requester_phone && (
              <div className="mt-3 grid grid-cols-2 gap-2 sm:max-w-sm">
                <a href={`tel:${r.requester_phone}`} className="btn btn-primary py-2.5"><Phone className="h-4 w-4" /> Call</a>
                <a href={r.whatsapp_link} target="_blank" rel="noreferrer" className="btn btn-green py-2.5"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
              </div>
            )}
          </section>
        ) : <Notice key={id}>{r.message}</Notice>
      ))}

      {open.length === 0 && done.length === 0 && (
        <EmptyState icon={InboxIcon} title="No open requests right now">
          We'll show new requests here when someone nearby needs your blood group.
        </EmptyState>
      )}

      <ul className="grid gap-4 md:grid-cols-2">
        {open.map((r) => (
          <li key={r.request_id} className="card flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <BloodBadge group={r.blood_group} />
              <div className="min-w-0 flex-1">
                <p className="font-bold">{r.units} unit{r.units > 1 ? "s" : ""} needed{r.hospital_name ? ` · ${r.hospital_name}` : ""}</p>
                <p className="flex items-center gap-1 text-sm text-muted"><MapPin className="h-3.5 w-3.5" /> {r.distance_km} km away · {timeAgo(r.created_at)}</p>
              </div>
            </div>
            <p className="whitespace-pre-line rounded-field bg-surface-2 p-3 text-sm text-muted">{r.message}</p>
            <div className="mt-auto grid grid-cols-2 gap-2">
              <button disabled={busy} onClick={() => answer(r, false)} className="btn btn-secondary py-2.5">Can't help</button>
              <button disabled={busy} onClick={() => setAsking(r)} className="btn btn-primary py-2.5">I can donate</button>
            </div>
          </li>
        ))}
      </ul>

      <Sheet open={!!asking} onClose={() => setAsking(null)} title="Quick safety check">
        <p className="text-muted">Have you donated blood in the last 3 months (4 months for women)?</p>
        <div className="grid grid-cols-2 gap-3">
          <button disabled={busy} onClick={() => asking && answer(asking, true, true)} className="btn btn-secondary">Yes, I have</button>
          <button disabled={busy} onClick={() => asking && answer(asking, true, false)} className="btn btn-green">No, I haven't</button>
        </div>
        <button onClick={() => setAsking(null)} className="btn btn-ghost w-full text-sm">Cancel</button>
      </Sheet>
    </div>
  );
}
