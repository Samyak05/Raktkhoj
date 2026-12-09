import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { CircleCheck, LoaderCircle, MessageCircle, Radar, Send, TriangleAlert } from "lucide-react";
import { api, ApiError } from "../lib/api";
import { useDraft } from "../lib/draft";
import type { MessagePreview, RequestBody } from "../lib/types";
import { BackLink, ErrorNote, Notice, PageHeader, Segmented, StepDots } from "../components/ui";

const RADII = ["10", "25", "50", "100"] as const;
type Radius = (typeof RADII)[number];

export default function RequestMessage() {
  const nav = useNavigate();
  const { draft, update } = useDraft();
  const [extra, setExtra] = useState("");
  const [radius, setRadius] = useState<Radius>("25");
  const [preview, setPreview] = useState<MessagePreview | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const body: RequestBody | null = useMemo(() => {
    if (!draft.bloodGroup || draft.lat == null || draft.lng == null || !draft.patientName || draft.patientAge == null) return null;
    return {
      patient_name: draft.patientName.trim(),
      patient_age: Number(draft.patientAge),
      patient_gender: draft.patientGender ?? "male",
      blood_group: draft.bloodGroup,
      units: draft.units ?? 1,
      lat: draft.lat,
      lng: draft.lng,
      hospital_name: draft.hospitalName?.trim() || undefined,
      contact_phone: draft.contactPhone?.trim() || undefined,
      extra_message: extra.trim() || undefined,
      radius_km: Number(radius),
    };
  }, [draft, extra, radius]);

  // Re-generate the preview when the extra note or radius changes (debounced).
  useEffect(() => {
    if (!body) return;
    let cancelled = false;
    setLoading(true);
    const t = setTimeout(() => {
      api.previewRequest(body)
        .then((p) => { if (!cancelled) { setPreview(p); setError(null); } })
        .catch((e) => { if (!cancelled) setError(e instanceof ApiError ? e.message : "Something went wrong"); })
        .finally(() => { if (!cancelled) setLoading(false); });
    }, 400);
    return () => { cancelled = true; clearTimeout(t); };
  }, [body]);

  if (!body) return <Navigate to="/find" replace />;

  async function send() {
    if (!body) return;
    setSending(true); setError(null);
    try {
      const r = await api.createRequest(body);
      update({ lastRequest: r });
      nav(`/request/${r.id}`, { replace: true });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Something went wrong");
      setSending(false);
    }
  }

  const count = preview?.matching_donors ?? 0;
  return (
    <div className="mx-auto max-w-4xl">
      <BackLink onClick={() => nav("/request/details")}>Edit patient details</BackLink>
      <StepDots step={4} total={4} />
      <PageHeader eyebrow="Donor request" title="Review and send" />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        {/* message bubble */}
        <section className="card bg-surface-2">
          <p className="eyebrow mb-3 flex items-center gap-1.5"><MessageCircle className="h-4 w-4" /> Message to donors</p>
          <div className="rounded-card rounded-tl-md bg-success-soft p-4 text-[15px] leading-relaxed text-ink shadow-card">
            {preview ? <p className="whitespace-pre-line">{preview.message}</p> : <p className="text-muted">Preparing message…</p>}
          </div>
        </section>

        <div className="space-y-6">
          <section className="card">
            <label className="label" htmlFor="extra">Add a note <span className="font-normal text-faint">(optional)</span></label>
            <textarea id="extra" className="input min-h-24" maxLength={300} value={extra} onChange={(e) => setExtra(e.target.value)}
                      placeholder="e.g. Surgery at 6 PM. Please come to Gate 2." />
            <p className="mt-1 text-right text-xs text-faint">{extra.length}/300</p>
          </section>

          <section className="card">
            <span className="label flex items-center gap-1.5"><Radar className="h-4 w-4" /> Search radius</span>
            <Segmented<Radius> label="Search radius" value={radius} onChange={setRadius}
              options={RADII.map((r) => ({ value: r, label: `${r} km` }))} />
          </section>

          {loading ? (
            <p className="flex items-center gap-2 text-sm text-muted"><LoaderCircle className="h-4 w-4 animate-spin" /> Counting eligible donors…</p>
          ) : preview && (
            count > 0 ? (
              <Notice tone="success" icon={CircleCheck}>
                <b>{count} eligible donor{count > 1 ? "s" : ""} will be notified.</b> Compatible groups: {preview.compatible_groups.join(", ")}. Only people who can donate today are contacted.
              </Notice>
            ) : (
              <Notice tone="warning" icon={TriangleAlert}>
                <b>No eligible donors within {radius} km.</b> Try a wider radius, or call nearby hospitals directly.
              </Notice>
            )
          )}

          {error && <ErrorNote message={error} />}
          <button onClick={send} disabled={sending || loading || count === 0} className="btn btn-primary w-full py-4 text-lg">
            <Send className="h-5 w-5" /> {sending ? "Sending…" : `Send to ${count || ""} donor${count === 1 ? "" : "s"}`}
          </button>
          <p className="text-center text-xs text-faint">Your number is shared only with donors who accept.</p>
        </div>
      </div>
    </div>
  );
}
