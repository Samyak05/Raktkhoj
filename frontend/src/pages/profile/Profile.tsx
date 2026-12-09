import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  CalendarHeart, CalendarPlus, Droplet, Inbox, MapPin, Pencil, Settings, ShieldCheck, User,
} from "lucide-react";
import { api, ApiError } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { daysUntil, eligibilityProgress, useDonor } from "../../lib/donor";
import { addDonation } from "../../lib/history";
import { formatDate, todayISO } from "../../lib/format";
import type { DonorUpdate } from "../../lib/types";
import {
  Avatar, ErrorNote, Group, Notice, PageHeader, ProgressRing, SettingRow, Sheet, Spinner, Switch,
} from "../../components/ui";

export default function Profile() {
  const { phone } = useAuth();
  const { status, donor, error: loadError, reload, setDonor } = useDonor();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);

  if (status === "loading") return <Spinner />;
  if (status === "error") return <ErrorNote message={loadError ?? "Couldn't load your profile"} onRetry={reload} />;
  if (status === "none" || !donor) return <Navigate to="/profile/setup" replace />;

  async function patch(p: DonorUpdate) {
    setBusy(true); setError(null);
    try { setDonor(await api.updateDonor(p)); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Something went wrong"); }
    finally { setBusy(false); }
  }

  async function donatedToday() {
    const today = todayISO();
    await patch({ last_donation_date: today });
    addDonation({ date: today });
    setConfirm(false);
  }

  const receiving = donor.available && donor.eligible;

  return (
    <div>
      <PageHeader title="Profile" action={
        <Link to="/profile/edit" className="btn btn-secondary px-4 py-2 text-sm"><Pencil className="h-4 w-4" /> Edit</Link>
      } />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="space-y-6">
          {/* identity card */}
          <section className="card flex flex-col items-center p-8 text-center">
            <div className="relative">
              <Avatar name={donor.name} size="lg" />
              <span className="absolute -bottom-1 -right-2 rounded-full bg-surface px-2 py-0.5 text-sm font-extrabold text-accent shadow-card ring-1 ring-line">
                {donor.blood_group}
              </span>
            </div>
            <h2 className="mt-4 text-2xl font-extrabold">{donor.name}</h2>
            <p className="flex items-center gap-1 text-muted"><MapPin className="h-4 w-4" /> {donor.city ?? "Location saved"}</p>
            {phone && <p className="mt-1 text-sm text-faint">+91 {phone}</p>}
            <span className={`chip mt-4 ${receiving ? "bg-success-soft text-success" : "bg-warning-soft text-warning"}`}>
              <span className={`h-2 w-2 rounded-full ${receiving ? "bg-success" : "bg-warning"}`} />
              {receiving ? "Receiving requests" : !donor.eligible ? "Recovering" : "Paused"}
            </span>
          </section>

          <section className="card flex items-center justify-between gap-4">
            <div>
              <p className="font-bold">Available for requests</p>
              <p className="text-sm text-muted">Pause anytime, e.g. when travelling or unwell.</p>
            </div>
            <Switch label="Available for requests" checked={donor.available} disabled={busy} onChange={(v) => patch({ available: v })} />
          </section>
        </div>

        <div className="space-y-6">
          {/* eligibility */}
          <section className="card flex flex-col items-center gap-6 sm:flex-row">
            <ProgressRing value={eligibilityProgress(donor)} size={120} color={donor.eligible ? "var(--success)" : "var(--accent)"}>
              {donor.eligible
                ? <Droplet className="h-8 w-8 text-success" fill="currentColor" />
                : <><span className="text-2xl font-extrabold">{daysUntil(donor.next_eligible_date)}</span><span className="text-xs text-muted">days</span></>}
            </ProgressRing>
            <div className="flex-1 text-center sm:text-left">
              <p className="eyebrow">Eligibility</p>
              <p className="mt-1 text-lg font-bold">
                {donor.eligible ? "You're eligible to donate" : `Eligible again on ${formatDate(donor.next_eligible_date)}`}
              </p>
              <p className="text-sm text-muted">
                Last donation: {donor.last_donation_date ? formatDate(donor.last_donation_date) : "not recorded"}
              </p>
              <button disabled={busy} onClick={() => setConfirm(true)} className="btn btn-secondary mt-4 w-full sm:w-auto">
                <CalendarPlus className="h-4 w-4" /> I donated blood today
              </button>
            </div>
          </section>

          {!receiving && (
            <Notice tone="warning" icon={ShieldCheck}>
              {!donor.eligible
                ? <>Until then you won't get requests. This protects your health.</>
                : <>You're paused. Switch availability on to receive matching requests.</>}
            </Notice>
          )}

          {error && <ErrorNote message={error} />}

          <Group title="Shortcuts">
            <SettingRow icon={Inbox} title="Blood requests for me" desc="Accept or decline matched requests" to="/inbox" />
            <SettingRow icon={CalendarHeart} title="Donation history" desc="Your timeline and milestones" to="/history" />
            <SettingRow icon={User} title="Edit details" desc="Name, area and location" to="/profile/edit" />
            <SettingRow icon={Settings} title="Settings" desc="Notifications, appearance, privacy" to="/settings" />
          </Group>
        </div>
      </div>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Donated today?">
        <p className="text-muted">Thank you! We'll record today's date and pause requests until you're eligible again.</p>
        <div className="grid grid-cols-2 gap-3">
          <button className="btn btn-secondary" onClick={() => setConfirm(false)}>Cancel</button>
          <button className="btn btn-primary" disabled={busy} onClick={donatedToday}>Yes, record it</button>
        </div>
      </Sheet>
    </div>
  );
}
