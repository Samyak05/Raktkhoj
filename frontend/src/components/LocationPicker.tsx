import { useState } from "react";
import { CircleCheck, LoaderCircle, LocateFixed, MapPin } from "lucide-react";

export interface Place { lat: number; lng: number; label: string }

const DEMO = (import.meta as any).env?.VITE_DEMO_MODE !== "false";
const PRESETS: Place[] = [
  { label: "Bengaluru", lat: 12.9716, lng: 77.5946 },
  { label: "Chitradurga", lat: 14.2251, lng: 76.398 },
];

export default function LocationPicker({ value, onChange }: { value?: Place | null; onChange: (p: Place) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState(false);
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");

  function useGps() {
    setError(null);
    if (!navigator.geolocation) { setError("Your browser can't share location. Pick a place below."); setManual(true); return; }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setBusy(false); onChange({ lat: pos.coords.latitude, lng: pos.coords.longitude, label: "My current location" }); },
      () => { setBusy(false); setError("Couldn't get your location. Allow location access, or enter it manually."); setManual(true); },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function applyManual() {
    const la = Number(lat), ln = Number(lng);
    if (!lat || !lng || Number.isNaN(la) || Number.isNaN(ln) || Math.abs(la) > 90 || Math.abs(ln) > 180) {
      setError("Enter a valid latitude (-90 to 90) and longitude (-180 to 180).");
      return;
    }
    setError(null);
    onChange({ lat: la, lng: ln, label: "Custom location" });
  }

  return (
    <div className="max-w-md space-y-4">
      <button type="button" onClick={useGps} disabled={busy} className="btn btn-primary w-full">
        {busy ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <LocateFixed className="h-5 w-5" />}
        {busy ? "Getting location…" : "Use my current location"}
      </button>

      {DEMO && (
        <div>
          <p className="eyebrow mb-2">Demo locations</p>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button key={p.label} type="button" onClick={() => { setError(null); onChange(p); }}
                className={`chip px-3.5 py-2 text-sm ring-1 transition ${
                  value?.label === p.label ? "bg-accent-soft text-accent ring-accent" : "bg-surface text-muted ring-line hover:text-ink"}`}>
                <MapPin className="h-3.5 w-3.5" /> {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <button type="button" onClick={() => setManual((m) => !m)} className="text-sm font-semibold text-muted underline-offset-4 hover:underline">
        {manual ? "Hide coordinates" : "Enter coordinates manually"}
      </button>
      {manual && (
        <div className="flex gap-2">
          <input className="input" inputMode="decimal" placeholder="Latitude" aria-label="Latitude" value={lat} onChange={(e) => setLat(e.target.value)} />
          <input className="input" inputMode="decimal" placeholder="Longitude" aria-label="Longitude" value={lng} onChange={(e) => setLng(e.target.value)} />
          <button type="button" onClick={applyManual} className="btn btn-secondary">Set</button>
        </div>
      )}

      {error && <p className="text-sm text-danger" role="alert">{error}</p>}
      {value && <p className="flex items-center gap-1.5 text-sm font-semibold text-success"><CircleCheck className="h-4 w-4" /> Location set: {value.label}</p>}
    </div>
  );
}
