import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { useDraft } from "../lib/draft";
import type { Gender } from "../lib/types";
import { BackLink, ErrorNote, PageHeader, StepDots } from "../components/ui";

export default function RequestDetails() {
  const nav = useNavigate();
  const { draft, update } = useDraft();
  const [error, setError] = useState<string | null>(null);

  if (!draft.bloodGroup || draft.lat == null) return <Navigate to="/find" replace />;

  const gender: Gender = draft.patientGender ?? "male";
  const units = draft.units ?? 1;

  function next(e: FormEvent) {
    e.preventDefault();
    const age = Number(draft.patientAge);
    if (!draft.patientName || draft.patientName.trim().length < 2) return setError("Enter the patient's name.");
    if (draft.patientAge === undefined || draft.patientAge === "" || Number.isNaN(age) || age < 0 || age > 120)
      return setError("Enter a valid age (0 to 120).");
    setError(null);
    nav("/request/message");
  }

  return (
    <form onSubmit={next} className="mx-auto max-w-2xl">
      <BackLink onClick={() => nav("/find")}>Back to blood banks</BackLink>
      <StepDots step={3} total={4} />
      <PageHeader eyebrow="Donor request" title="Patient details"
        subtitle={<>Needs <b className="text-accent">{draft.bloodGroup}</b> blood. This goes into the message to donors.</>} />

      <div className="space-y-6">
        <section className="card space-y-5">
          <div>
            <label className="label" htmlFor="pname">Patient name</label>
            <input id="pname" className="input" value={draft.patientName ?? ""} onChange={(e) => update({ patientName: e.target.value })} autoComplete="off" />
          </div>
          <div className="grid gap-4 sm:grid-cols-[7rem_1fr]">
            <div>
              <label className="label" htmlFor="age">Age</label>
              <input id="age" className="input" inputMode="numeric" value={draft.patientAge ?? ""}
                     onChange={(e) => update({ patientAge: e.target.value.replace(/\D/g, "").slice(0, 3) })} />
            </div>
            <div>
              <span className="label">Gender</span>
              <div className="grid grid-cols-3 gap-2">
                {(["male", "female", "other"] as Gender[]).map((g) => (
                  <button key={g} type="button" onClick={() => update({ patientGender: g })} className={`choice ${gender === g ? "choice-on" : ""}`}>{g}</button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="card flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-bold">Units of blood needed</p>
            <p className="text-sm text-muted">As written on the requisition slip</p>
          </div>
          <div className="flex items-center gap-3 rounded-full bg-surface-2 p-1.5">
            <button type="button" className="btn btn-secondary h-11 w-11 rounded-full p-0" disabled={units <= 1} onClick={() => update({ units: units - 1 })} aria-label="Fewer units"><Minus className="h-5 w-5" /></button>
            <span className="w-8 text-center text-2xl font-extrabold">{units}</span>
            <button type="button" className="btn btn-secondary h-11 w-11 rounded-full p-0" disabled={units >= 10} onClick={() => update({ units: units + 1 })} aria-label="More units"><Plus className="h-5 w-5" /></button>
          </div>
        </section>

        <section className="card space-y-5">
          <div>
            <label className="label" htmlFor="hospital">Hospital <span className="font-normal text-faint">(optional)</span></label>
            <input id="hospital" className="input" value={draft.hospitalName ?? ""} onChange={(e) => update({ hospitalName: e.target.value })} placeholder="e.g. City Hospital, MG Road" />
          </div>
          <div>
            <label className="label" htmlFor="contact">Contact number <span className="font-normal text-faint">(optional)</span></label>
            <input id="contact" className="input" inputMode="numeric" value={draft.contactPhone ?? ""} onChange={(e) => update({ contactPhone: e.target.value })} placeholder="Leave blank to use your login number" />
          </div>
        </section>

        {error && <ErrorNote message={error} />}
        <button className="btn btn-primary w-full">Continue <ArrowRight className="h-4 w-4" /></button>
      </div>
    </form>
  );
}
