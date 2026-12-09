import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, MapPin, Phone, UserPlus } from "lucide-react";
import { api, ApiError } from "../../lib/api";
import { useDonor } from "../../lib/donor";
import type { DonorUpdate } from "../../lib/types";
import LocationPicker, { type Place } from "../../components/LocationPicker";
import { BackLink, BloodBadge, EmptyState, ErrorNote, Group, Notice, PageHeader, SettingRow, Spinner, Switch } from "../../components/ui";

export default function Privacy() {
  const { status, donor, setDonor } = useDonor();
  const [place, setPlace] = useState<Place | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  if (status === "loading") return <Spinner />;

  async function patch(p: DonorUpdate) {
    setBusy(true); setError(null); setSaved(false);
    try { setDonor(await api.updateDonor(p)); setSaved(true); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Something went wrong"); }
    finally { setBusy(false); }
  }

  return (
    <div>
      <BackLink to="/settings">Settings</BackLink>
      <PageHeader title="Privacy & donor visibility" />

      {!donor ? (
        <EmptyState icon={UserPlus} title="You're not a donor yet"
          action={<Link to="/profile/setup" className="btn btn-primary w-full">Become a donor</Link>}>
          Visibility settings appear once you have a donor profile.
        </EmptyState>
      ) : (
        <>
          <Group title="Visibility" footer={!donor.eligible ? "You're in your recovery period, so you're hidden from searches regardless of this switch." : undefined}>
            <SettingRow icon={donor.available ? Eye : EyeOff} title="Visible to people who need blood"
              desc={donor.available ? "Matching requests can reach you" : "Paused: you won't receive requests"}
              control={<Switch label="Visible to people who need blood" checked={donor.available} disabled={busy} onChange={(v) => patch({ available: v })} />} />
          </Group>

          <Group title="Location" footer="Your exact coordinates are never shown. Requesters only see an approximate distance.">
            <div className="space-y-4 p-4">
              <p className="flex items-center gap-2 text-sm"><MapPin className="h-4 w-4 text-accent" /> Current area: <b>{donor.city ?? "Saved location"}</b></p>
              <LocationPicker value={place} onChange={setPlace} />
              <button className="btn btn-secondary w-full sm:w-auto" disabled={!place || busy}
                onClick={() => place && patch({ lat: place.lat, lng: place.lng })}>Update location</button>
            </div>
          </Group>

          {error && <div className="mb-6"><ErrorNote message={error} /></div>}
          {saved && <div className="mb-6"><Notice tone="success">Saved.</Notice></div>}

          <Group title="What requesters see">
            <div className="flex items-center gap-4 p-4">
              <BloodBadge group={donor.blood_group} />
              <div className="min-w-0 flex-1">
                <p className="font-bold">{donor.name}</p>
                <p className="text-sm text-muted">{donor.city ?? "Nearby"} · ~ km away</p>
              </div>
            </div>
            <SettingRow icon={Phone} title="Your phone number" desc="Shared only after you accept a request" />
          </Group>
        </>
      )}
    </div>
  );
}
