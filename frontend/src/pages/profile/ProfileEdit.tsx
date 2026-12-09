import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { api, ApiError } from "../../lib/api";
import { useDonor } from "../../lib/donor";
import { todayISO } from "../../lib/format";
import type { DonorUpdate } from "../../lib/types";
import LocationPicker, { type Place } from "../../components/LocationPicker";
import { BackLink, ErrorNote, PageHeader, Spinner } from "../../components/ui";

/** PATCH /donors/me. Blood group and gender can't be changed through the API. */
export default function ProfileEdit() {
  const nav = useNavigate();
  const { status, donor, setDonor } = useDonor();
  const [name, setName] = useState(donor?.name ?? "");
  const [city, setCity] = useState(donor?.city ?? "");
  const [last, setLast] = useState(donor?.last_donation_date ?? "");
  const [place, setPlace] = useState<Place | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (status === "loading") return <Spinner />;
  if (!donor) return <Navigate to="/profile/setup" replace />;

  async function save(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setError("Enter your name.");
    const body: DonorUpdate = {};
    if (name.trim() !== donor!.name) body.name = name.trim();
    if (city.trim() !== (donor!.city ?? "")) body.city = city.trim();
    if (last && last !== donor!.last_donation_date) body.last_donation_date = last;
    if (place) { body.lat = place.lat; body.lng = place.lng; }
    if (Object.keys(body).length === 0) return nav("/profile");
    setBusy(true); setError(null);
    try {
      setDonor(await api.updateDonor(body));
      nav("/profile");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={save} className="mx-auto max-w-2xl">
      <BackLink to="/profile">Profile</BackLink>
      <PageHeader title="Edit details" />
      <div className="space-y-6">
        <section className="card space-y-5">
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span className="label">Blood group</span>
              <p className="input flex items-center justify-between text-muted">{donor.blood_group} <Lock className="h-4 w-4" /></p>
            </div>
            <div>
              <span className="label">Gender</span>
              <p className="input flex items-center justify-between capitalize text-muted">{donor.gender} <Lock className="h-4 w-4" /></p>
            </div>
          </div>
          <p className="-mt-2 text-xs text-faint">Blood group and gender are locked after registration for safety.</p>
        </section>

        <section className="card space-y-5">
          <div>
            <label className="label" htmlFor="city">Area / city</label>
            <input id="city" className="input" value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
          <div>
            <span className="label">Update location <span className="font-normal text-faint">(optional)</span></span>
            <LocationPicker value={place} onChange={setPlace} />
          </div>
        </section>

        <section className="card">
          <label className="label" htmlFor="last">Last donation date</label>
          <input id="last" type="date" className="input" max={todayISO()} value={last} onChange={(e) => setLast(e.target.value)} />
        </section>

        {error && <ErrorNote message={error} />}
        <div className="grid grid-cols-2 gap-3">
          <button type="button" className="btn btn-secondary" onClick={() => nav("/profile")}>Cancel</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
        </div>
      </div>
    </form>
  );
}
