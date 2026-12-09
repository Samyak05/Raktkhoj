import { Link } from "react-router-dom";
import {
  ArrowRight, CalendarCheck, CalendarHeart, Droplet, HandHeart, Inbox, MapPin, Search, Settings,
  ShieldCheck, Sparkles, UserPlus, Zap,
} from "lucide-react";
import { useAuth } from "../lib/auth";
import { daysUntil, eligibilityProgress, useDonor } from "../lib/donor";
import { usePrefs } from "../lib/prefs";
import { loadHistory } from "../lib/history";
import { formatDate, timeAgo } from "../lib/format";
import { BloodBadge, Notice, ProgressRing, Spinner, StatCard } from "../components/ui";

export default function Home() {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? <Dashboard /> : <Landing />;
}

/* ------------------------------------------------------------------ */
function Landing() {
  return (
    <div className="space-y-12">
      <section className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <span className="chip mb-4 bg-accent-soft text-accent"><Zap className="h-3.5 w-3.5" /> Emergency? Start here</span>
          <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
            Find blood donors near you, <span className="text-accent">in minutes.</span>
          </h1>
          <p className="mt-4 max-w-lg text-lg text-muted">No more forwarding messages in WhatsApp groups and hoping someone replies.</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link to="/find" className="btn btn-primary px-7 py-4 text-lg"><Droplet className="h-5 w-5" fill="currentColor" /> Find blood now</Link>
            <Link to="/register" className="btn btn-secondary px-7 py-4 text-lg"><UserPlus className="h-5 w-5" /> Become a donor</Link>
          </div>
        </div>
        <div className="relative hidden overflow-hidden rounded-sheet p-8 text-white shadow-pop sm:block" style={{ background: "var(--accent-gradient)" }}>
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
          <p className="text-sm font-semibold uppercase tracking-widest text-white/70">How a request travels</p>
          <ol className="relative mt-5 space-y-4">
            {[
              [Search, "Tell us the blood group", "One question. No forms to fight with."],
              [MapPin, "We check nearby blood banks", "And if they're too far, we find donors for you."],
              [HandHeart, "Eligible donors get your request", "Contacts are shared only when a donor accepts."],
            ].map(([I, t, d], i) => {
              const Icon = I as typeof Search;
              return (
                <li key={i} className="flex gap-4 rounded-card p-4" style={{ background: "rgb(255 255 255 / .12)" }}>
                  <Icon className="mt-0.5 h-6 w-6 shrink-0" />
                  <div><p className="font-bold">{t as string}</p><p className="text-sm text-white/80">{d as string}</p></div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          [ShieldCheck, "Private by default", "Your number stays hidden until you accept a request."],
          [CalendarCheck, "Safe gaps enforced", "3 months for men, 4 for women. We pause you automatically."],
          [Sparkles, "Compatible matches", "Requests reach every compatible group, not just exact matches."],
        ].map(([I, t, d], i) => {
          const Icon = I as typeof Search;
          return (
            <div key={i} className="card">
              <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-field bg-accent-soft text-accent"><Icon className="h-5 w-5" /></span>
              <p className="font-bold">{t as string}</p>
              <p className="text-sm text-muted">{d as string}</p>
            </div>
          );
        })}
      </section>

      <p className="text-center text-xs text-faint">
        RaktKhoj only connects people. Buying or selling blood is illegal in India. Always confirm with the hospital.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function Dashboard() {
  const { status, donor, incoming } = useDonor();
  const { prefs } = usePrefs();
  if (status === "loading") return <Spinner />;

  const open = incoming.filter((r) => r.status === "notified");
  const logged = loadHistory().length;
  const firstName = donor?.name.split(" ")[0];

  return (
    <div className="space-y-6">
      <header>
        <p className="text-muted">{greeting()}{firstName ? "," : ""}</p>
        <h1 className="text-3xl font-extrabold tracking-tight">{firstName ?? "Welcome to RaktKhoj"}</h1>
      </header>

      {status === "none" && (
        <Notice icon={UserPlus}>
          <b>Finish setting up your donor profile.</b> Add your blood group and area so patients nearby can reach you.
          <Link to="/profile/setup" className="mt-2 flex items-center gap-1 font-bold text-accent">Set up now <ArrowRight className="h-4 w-4" /></Link>
        </Notice>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {/* hero: eligibility */}
        <section className="relative overflow-hidden rounded-sheet p-6 text-white shadow-pop sm:p-8" style={{ background: "var(--accent-gradient)" }}>
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10" />
          <div className="relative flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            {donor ? (
              <ProgressRing value={eligibilityProgress(donor)} track="rgb(255 255 255 / .22)" color="#fff">
                {donor.eligible
                  ? <><Droplet className="h-7 w-7" fill="currentColor" /><span className="mt-1 text-xs font-bold uppercase tracking-wider">Ready</span></>
                  : <><span className="text-3xl font-extrabold">{daysUntil(donor.next_eligible_date)}</span><span className="text-xs font-semibold uppercase tracking-wider text-white/80">days left</span></>}
              </ProgressRing>
            ) : (
              <span className="flex h-[132px] w-[132px] items-center justify-center rounded-full" style={{ background: "rgb(255 255 255 / .15)" }}>
                <Droplet className="h-12 w-12" fill="currentColor" />
              </span>
            )}
            <div className="flex-1">
              <p className="text-sm font-semibold uppercase tracking-widest text-white/70">
                {donor ? (donor.eligible ? (donor.available ? "You can donate" : "Eligible · paused") : "Recovering") : "Need blood?"}
              </p>
              <h2 className="mt-1 text-2xl font-extrabold leading-tight">
                {donor
                  ? donor.eligible
                    ? donor.available ? "Matching requests will reach you." : "Switch availability on to get requests."
                    : `Eligible again on ${formatDate(donor.next_eligible_date)}`
                  : "Find compatible donors near the patient."}
              </h2>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link to="/find" className="btn bg-white px-5 py-2.5 text-accent-strong hover:bg-white/90"><Search className="h-4 w-4" /> Find blood</Link>
                {donor && !donor.available && donor.eligible && (
                  <Link to="/settings/privacy" className="btn px-5 py-2.5 text-white ring-1 ring-white/50 hover:bg-white/10">Turn on</Link>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* requests for me */}
        <section className="card flex flex-col">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">Requests for you</h2>
            <Link to="/inbox" className="text-sm font-semibold text-accent">See all</Link>
          </div>
          {!donor ? (
            <p className="text-sm text-muted">Become a donor to receive requests that match your blood group.</p>
          ) : open.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-6 text-center text-muted">
              <Inbox className="mb-2 h-8 w-8 text-faint" />
              <p className="text-sm">No open requests nearby right now.</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {open.slice(0, 3).map((r) => (
                <li key={r.request_id}>
                  <Link to="/inbox" className="flex items-center gap-3 rounded-field p-2 transition hover:bg-surface-2">
                    <BloodBadge group={r.blood_group} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{r.units} unit{r.units > 1 ? "s" : ""}{r.hospital_name ? ` · ${r.hospital_name}` : ""}</span>
                      <span className="block text-xs text-muted">{r.distance_km} km · {timeAgo(r.created_at)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {prefs.notify.eligibleReminder && donor && donor.eligible && donor.last_donation_date && !donor.available && (
        <Notice tone="success" icon={CalendarCheck}>You're eligible to donate again. Turn availability on in <Link to="/settings/privacy" className="font-bold underline">Privacy</Link> to start getting requests.</Notice>
      )}

      {donor && (
        <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard icon={Droplet} label="Blood group" value={donor.blood_group} />
          <StatCard icon={CalendarHeart} label="Last donation" value={donor.last_donation_date ? formatDate(donor.last_donation_date) : "None yet"} />
          <StatCard icon={HandHeart} label="Donations logged" value={logged || (donor.last_donation_date ? 1 : 0)} hint="On this device" />
          <StatCard icon={Inbox} label="Open requests" value={open.length} />
        </section>
      )}

      <section>
        <h2 className="eyebrow mb-3">Quick actions</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["/find", Search, "Find blood"],
            ["/inbox", Inbox, "Requests"],
            ["/history", CalendarHeart, "History"],
            ["/settings", Settings, "Settings"],
          ].map(([to, I, l]) => {
            const Icon = I as typeof Search;
            return (
              <Link key={to as string} to={to as string} className="card flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-pop">
                <span className="flex h-10 w-10 items-center justify-center rounded-field bg-accent-soft text-accent"><Icon className="h-5 w-5" /></span>
                <span className="font-semibold">{l as string}</span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
