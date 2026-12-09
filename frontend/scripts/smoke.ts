/**
 * End-to-end check of the whole flow through the SAME api.ts the UI uses.
 * Usage:  API_URL=http://localhost:8080 npm run smoke     (backend must be running)
 */
const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
};

import { api, setBaseUrl, setToken } from "../src/lib/api";

setBaseUrl(process.env.API_URL ?? "http://localhost:8080");

let failed = 0;
function check(name: string, ok: boolean, extra = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  if (!ok) failed++;
}
const phone = () => "9" + String(Math.floor(Math.random() * 1e9)).padStart(9, "0");

async function login(p: string): Promise<string> {
  const sent = await api.requestOtp(p);
  if (!sent.dev_otp) throw new Error("Backend is not in dev mode: no dev_otp returned");
  const t = await api.verifyOtp(p, sent.dev_otp);
  return t.access_token;
}

async function main() {
  const LAT = 12.9716, LNG = 77.5946;
  const tag = String(Math.floor(Math.random() * 1e6));
  const donorName = `Smoke Donor ${tag}`;

  const donorToken = await login(phone());
  setToken(donorToken);
  const donor = await api.registerDonor({
    name: donorName, blood_group: "O+", gender: "male", lat: LAT + 0.01, lng: LNG + 0.01, consent: true,
  });
  check("donor registers and is eligible", donor.eligible === true);

  const requesterToken = await login(phone());
  setToken(requesterToken);

  const banks = await api.nearbyBanks("B+", LAT, LNG);
  check("blood bank search works ('B+' survives URL encoding)", Array.isArray(banks.banks), `${banks.banks.length} banks`);
  const far = await api.nearbyBanks("B+", 14.2251, 76.398);
  check("far location suggests donor search", far.suggest_donor_search === true);

  const body = {
    patient_name: "Smoke Patient", patient_age: 40, patient_gender: "male" as const, blood_group: "B+" as const,
    units: 2, lat: LAT, lng: LNG, hospital_name: "City Hospital", radius_km: 25,
  };
  const preview = await api.previewRequest(body);
  check("preview returns message + matching donors", preview.message.includes("B+") && preview.matching_donors >= 1,
        `${preview.matching_donors} donors`);

  const created = await api.createRequest({ ...body, extra_message: "Gate 2 please" });
  check("request created", created.id > 0 && created.notified_count >= 1);

  let cards = await api.requestDonors(created.id);
  const mine = cards.find((c) => c.name === donorName);
  check("donor card shown, phone hidden before accept", !!mine && mine.status === "notified" && !mine.phone);

  setToken(donorToken);
  const inbox = await api.incoming();
  check("donor sees the request in inbox", inbox.some((r) => r.request_id === created.id));

  const resp = await api.respond(created.id, true, false);
  check("donor accepts and gets requester contact", resp.status === "accepted" && !!resp.requester_phone);

  setToken(requesterToken);
  cards = await api.requestDonors(created.id);
  const accepted = cards.find((c) => c.name === donorName);
  check("requester now sees phone + WhatsApp link", accepted?.status === "accepted" && !!accepted.phone && !!accepted.whatsapp_link);

  const done = await api.markFulfilled(created.id);
  check("request marked fulfilled", done.status === "fulfilled");

  setToken(null);
  try { await api.myDonor(); check("unauthenticated call is rejected", false); }
  catch (e: any) { check("unauthenticated call is rejected", e.status === 401 || e.status === 403, `status ${e.status}`); }

  console.log(failed ? `\n${failed} check(s) FAILED` : "\nAll checks passed");
  process.exit(failed ? 1 : 0);
}

main().catch((e) => { console.error("Smoke test crashed:", e.message ?? e); process.exit(1); });
