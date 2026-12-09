import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, CircleCheck, MapPin, Phone, Search, TriangleAlert, Users } from "lucide-react";
import { api, ApiError } from "../lib/api";
import { useDraft } from "../lib/draft";
import BloodGroupPicker from "../components/BloodGroupPicker";
import LocationPicker from "../components/LocationPicker";
import { BackLink, BloodBadge, EmptyState, ErrorNote, PageHeader, Spinner, StepDots } from "../components/ui";

/** Step 1: blood group. Step 2: location. Step 3: nearby blood banks (or the donor-search fallback). */
export default function Find() {
  const nav = useNavigate();
  const { draft, update } = useDraft();
  const { bloodGroup, lat, lng, locationLabel, banks } = draft;
  const hasLocation = lat != null && lng != null;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!bloodGroup || lat == null || lng == null) return;
    let cancelled = false;
    setLoading(true); setError(null);
    api.nearbyBanks(bloodGroup, lat, lng)
      .then((r) => { if (!cancelled) update({ banks: r }); })
      .catch((e) => { if (!cancelled) setError(e instanceof ApiError ? e.message : "Something went wrong"); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [bloodGroup, lat, lng, attempt, update]);

  // ---------- step 1 ----------
  if (!bloodGroup) {
    return (
      <div className="mx-auto max-w-2xl">
        <StepDots step={1} />
        <PageHeader eyebrow="Find blood" title="What is the patient's blood group?" subtitle="Not sure? Check the hospital's blood requisition slip." />
        <div className="card"><BloodGroupPicker onChange={(g) => update({ bloodGroup: g, banks: undefined })} /></div>
      </div>
    );
  }

  // ---------- step 2 ----------
  if (!hasLocation) {
    return (
      <div className="mx-auto max-w-2xl">
        <BackLink onClick={() => update({ bloodGroup: undefined })}>Change blood group ({bloodGroup})</BackLink>
        <StepDots step={2} />
        <PageHeader eyebrow="Find blood" title="Where is the patient?" subtitle="We'll find the nearest blood banks and donors around this place." />
        <div className="card"><LocationPicker onChange={(p) => update({ lat: p.lat, lng: p.lng, locationLabel: p.label, banks: undefined })} /></div>
      </div>
    );
  }

  // ---------- step 3 ----------
  return (
    <div className="space-y-5">
      <StepDots step={3} />
      <section className="card flex flex-wrap items-center gap-4">
        <BloodBadge group={bloodGroup} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="eyebrow">Needed</p>
          <p className="text-2xl font-extrabold">{bloodGroup} blood</p>
          {locationLabel && <p className="flex items-center gap-1 text-sm text-muted"><MapPin className="h-3.5 w-3.5" /> {locationLabel}</p>}
        </div>
        <div className="flex gap-2">
          <button onClick={() => update({ bloodGroup: undefined, banks: undefined })} className="btn btn-secondary px-4 py-2 text-sm">Change group</button>
          <button onClick={() => update({ lat: undefined, lng: undefined, banks: undefined })} className="btn btn-secondary px-4 py-2 text-sm">Change place</button>
        </div>
      </section>

      {loading && <Spinner label="Checking blood banks near you…" />}
      {error && <ErrorNote message={error} onRetry={() => setAttempt((a) => a + 1)} />}

      {!loading && banks && (
        <>
          {banks.suggest_donor_search ? (
            <section className="relative overflow-hidden rounded-sheet p-6 text-white shadow-pop" style={{ background: "var(--accent-gradient)" }}>
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10" />
              <TriangleAlert className="mb-3 h-7 w-7" />
              <p className="text-xl font-extrabold">Blood banks too far? Unable to travel?</p>
              <p className="mt-1 text-white/85">{banks.hint ?? "No blood bank with stock nearby."}</p>
              <button onClick={() => nav("/request/details")} className="btn mt-5 w-full bg-white text-accent-strong hover:bg-white/90 sm:w-auto">
                <Users className="h-4 w-4" /> Search donors near you
              </button>
            </section>
          ) : (
            <p className="flex items-center gap-2 font-semibold text-success">
              <CircleCheck className="h-5 w-5" /> {banks.banks.length} blood bank{banks.banks.length > 1 ? "s" : ""} with {bloodGroup} in stock
            </p>
          )}

          {banks.banks.length > 0 ? (
            <ul className="grid gap-4 md:grid-cols-2">
              {banks.banks.map((b) => (
                <li key={b.id} className="card flex flex-col gap-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-field bg-accent-soft text-accent"><Building2 className="h-5 w-5" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold">{b.name}</p>
                      <p className="text-sm text-muted">{b.address}, {b.city}</p>
                    </div>
                    <span className="chip shrink-0 bg-success-soft text-success">{b.units_available} units</span>
                  </div>
                  <div className="mt-auto flex items-center justify-between">
                    <span className="flex items-center gap-1 text-sm font-medium text-muted"><MapPin className="h-4 w-4" /> {b.distance_km} km away</span>
                    <a href={`tel:${b.phone}`} className="btn btn-secondary px-4 py-2 text-sm"><Phone className="h-4 w-4" /> Call</a>
                  </div>
                </li>
              ))}
            </ul>
          ) : !banks.suggest_donor_search && (
            <EmptyState icon={Building2} title="No blood banks found" />
          )}

          {!banks.suggest_donor_search && (
            <button onClick={() => nav("/request/details")} className="btn btn-secondary w-full sm:w-auto">
              <Search className="h-4 w-4" /> Need more? Search donors near you
            </button>
          )}
          <p className="text-center text-xs text-faint">Stock changes quickly. Call the blood bank to confirm before you travel.</p>
        </>
      )}
    </div>
  );
}
