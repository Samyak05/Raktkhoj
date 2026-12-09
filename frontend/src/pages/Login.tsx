import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, KeyRound, LoaderCircle, Smartphone } from "lucide-react";
import { api, ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useDonor } from "../lib/donor";
import { ErrorNote, StepDots } from "../components/ui";

/**
 * Phone + OTP. The backend creates the account on first verify, so "Log in" and
 * "Create account" share this flow; register mode continues to donor setup.
 */
export default function Login({ mode = "login" }: { mode?: "login" | "register" }) {
  const { login } = useAuth();
  const { reload } = useDonor();
  const nav = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from;
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isRegister = mode === "register";

  async function sendOtp(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const r = await api.requestOtp(phone);
      setDevOtp(r.dev_otp ?? null);
      setSent(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally { setBusy(false); }
  }

  async function verify(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const t = await api.verifyOtp(phone, otp);
      login(t.access_token, phone.replace(/\D/g, "").slice(-10));
      reload();
      const dest = from ?? (isRegister && !t.has_donor_profile ? "/profile/setup" : "/");
      nav(dest, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally { setBusy(false); }
  }

  return (
    <div>
      {isRegister && <StepDots step={sent ? 2 : 1} total={3} />}
      <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-card bg-accent-soft text-accent">
        {sent ? <KeyRound className="h-6 w-6" /> : <Smartphone className="h-6 w-6" />}
      </span>
      <h1 className="text-3xl font-extrabold tracking-tight">
        {sent ? "Check your phone" : isRegister ? "Create your account" : "Welcome back"}
      </h1>
      <p className="mb-8 mt-2 text-muted">
        {sent
          ? <>We sent a 6-digit code to <b className="text-ink">+91 {phone}</b>.</>
          : isRegister
            ? "Start with your mobile number. Next you'll add your blood group to become a donor."
            : "Log in with your mobile number. No password needed."}
      </p>

      {!sent ? (
        <form onSubmit={sendOtp} className="space-y-5">
          <div>
            <label className="label" htmlFor="phone">Mobile number</label>
            <div className="flex items-center gap-2">
              <span className="rounded-field bg-surface-2 px-3.5 py-3 font-semibold text-muted">+91</span>
              <input id="phone" className="input" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210"
                     value={phone} onChange={(e) => setPhone(e.target.value)} required autoFocus />
            </div>
          </div>
          {error && <ErrorNote message={error} />}
          <button className="btn btn-primary w-full" disabled={busy || phone.replace(/\D/g, "").length < 10}>
            {busy ? <LoaderCircle className="h-5 w-5 animate-spin" /> : null}
            {busy ? "Sending…" : <>Send OTP <ArrowRight className="h-4 w-4" /></>}
          </button>
        </form>
      ) : (
        <form onSubmit={verify} className="space-y-5">
          {devOtp && (
            <div className="rounded-field bg-warning-soft p-3.5 text-sm">
              <p className="font-bold text-warning">Demo mode</p>
              <p className="text-ink">No SMS is sent. Your OTP is <b className="tracking-widest">{devOtp}</b>.</p>
              <button type="button" onClick={() => setOtp(devOtp)} className="mt-1 font-semibold text-warning underline">Fill it in for me</button>
            </div>
          )}
          <div>
            <label className="label" htmlFor="otp">6-digit code</label>
            <input id="otp" className="input text-center text-2xl font-bold tracking-[0.5em]" inputMode="numeric"
                   autoComplete="one-time-code" maxLength={6} value={otp} autoFocus
                   onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} required />
          </div>
          {error && <ErrorNote message={error} />}
          <button className="btn btn-primary w-full" disabled={busy || otp.length !== 6}>
            {busy ? "Verifying…" : "Verify and continue"}
          </button>
          <button type="button" onClick={() => { setSent(false); setOtp(""); setError(null); }}
                  className="btn btn-ghost w-full text-sm">
            Use a different number
          </button>
        </form>
      )}

      <p className="mt-8 text-center text-sm text-muted">
        {isRegister
          ? <>Already have an account? <Link to="/login" className="font-semibold text-accent">Log in</Link></>
          : <>New to RaktKhoj? <Link to="/register" className="font-semibold text-accent">Create an account</Link></>}
      </p>
    </div>
  );
}
