import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { api, ApiError } from "../../lib/api";
import { useDonor } from "../../lib/donor";
import { addDonation } from "../../lib/history";
import { todayISO } from "../../lib/format";
import type { BloodGroup, Gender } from "../../lib/types";
import BloodGroupPicker from "../../components/BloodGroupPicker";
import LocationPicker, { type Place } from "../../components/LocationPicker";
import { ErrorNote, PageHeader, Spinner, StepDots } from "../../components/ui";

const GENDERS: Gender[] = ["male", "female", "other"];

/** Step 3 of "Create account": POST /donors. */
export default function ProfileSetup() {
  const nav = useNavigate();
  const { status, donor, setDonor } = useDonor();
  const [name, setName] = useState("");
  const [group, setGroup] = useState<BloodGroup>();
  const [gender, setGender] = useState<Gender>("male");
  const [place, setPlace] = useState<Place | null>(null);
  const [city, setCity] = useState("");
  const [never, setNever] = useState(true);
  const [last, setLast] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (status === "loading") return <Spinner />;
  if (status === "ready" && donor) return <Navigate to="/profile" replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setError("Enter your name.");
    if (!group) return setError("Choose your blood group.");
    if (!place) return setError("Set your location so we can find requests near you.");
    if (!never && !last) return setError("Enter the date of your last donation, or tick 'never donated'.");
    setBusy(true); setError(null);
    try {
      const d = await api.registerDonor({
        name: name.trim(), blood_group: group, gender, lat: place.lat, lng: place.lng,
        city: city.trim() || (place.label !== "My current location" && place.label !== "Custom location" ? place.label : undefined),
        last_donation_date: never ? undefined : last, consent,
      });
      if (!never && last) addDonation({ date: last });
      setDonor(d);
      nav("/profile", { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl">
      <StepDots step={3} total={3} />
      <PageHeader eyebrow="Donor profile" title="Become a blood donor"
        subtitle="You'll only be contacted when you're compatible, nearby, and eligible to donate." />

      <div className="space-y-6">
        <section className="card space-y-5">
          <div>
            <label className="label" htmlFor="dname">Full name</label>
            <input id="dname" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </div>
          <div>
            <span className="label">Gender</span>
            <div className="grid grid-cols-3 gap-2">
              {GENDERS.map((g) => (
                <button key={g} type="button" onClick={() => setGender(g)} className={`choice ${gender === g ? "choice-on" : ""}`}>{g}</button>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-faint">Used only for the donation gap: 3 months for men, 4 months for women.</p>
          </div>
        </section>

        <section className="card">
          <span className="label">Your blood group</span>
          <BloodGroupPicker value={group} onChange={setGroup} />
        </section>

        <section className="card space-y-5">
          <div><span className="label">Your location</span><LocationPicker value={place} onChange={setPlace} /></div>
          <div>
            <label className="label" htmlFor="city">Area / city <span className="font-normal text-faint">(optional)</span></label>
            <input id="city" className="input" value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
        </section>

        <section className="card space-y-3">
          <span className="label">Last blood donation</span>
          <label className="flex items-center gap-2.5 text-sm font-medium">
            <input type="checkbox" checked={never} onChange={(e) => setNever(e.target.checked)} className="h-5 w-5 accent-[var(--accent)]" />
            I have never donated / don't remember
          </label>
          {!never && <input type="date" className="input" max={todayISO()} value={last} onChange={(e) => setLast(e.target.value)} />}
        </section>

        <label className="flex cursor-pointer items-start gap-3 rounded-card bg-accent-soft p-4 text-sm">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent)]" />
          <span>
            <span className="mb-1 flex items-center gap-1.5 font-bold text-accent"><ShieldCheck className="h-4 w-4" /> Consent</span>
            I agree to be contacted by people who need blood, and to RaktKhoj storing my blood group, approximate location and phone number. My number is shared only after I accept a request.
          </span>
        </label>

        {error && <ErrorNote message={error} />}
        <button className="btn btn-primary w-full py-4" disabled={busy || !consent}>{busy ? "Saving…" : "Register as donor"}</button>
      </div>
    </form>
  );
}
