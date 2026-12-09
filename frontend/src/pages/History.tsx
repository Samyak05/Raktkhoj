import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Award, CalendarHeart, CalendarPlus, Droplet, HandHeart, MapPin, Smartphone, Trash } from "lucide-react";
import { useDonor } from "../lib/donor";
import { addDonation, mergedHistory, removeDonation } from "../lib/history";
import { formatDate, todayISO } from "../lib/format";
import { EmptyState, ErrorNote, Notice, PageHeader, Sheet, Spinner, StatCard } from "../components/ui";

const MILESTONES = [1, 3, 5, 10, 25, 50];

export default function History() {
  const { status, donor } = useDonor();
  const [rev, setRev] = useState(0); // bump to re-read localStorage
  const [adding, setAdding] = useState(false);
  const [date, setDate] = useState("");
  const [place, setPlace] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const list = useMemo(() => mergedHistory(donor?.last_donation_date), [donor?.last_donation_date, rev]);

  if (status === "loading") return <Spinner />;

  const count = list.length;
  const next = MILESTONES.find((m) => m > count);
  const lastYear = list.filter((x) => x.date >= new Date(Date.now() - 365 * 864e5).toLocaleDateString("en-CA")).length;

  function save(e: FormEvent) {
    e.preventDefault();
    if (!date) return setError("Pick the donation date.");
    addDonation({ date, place: place.trim() || undefined, note: note.trim() || undefined });
    setDate(""); setPlace(""); setNote(""); setError(null); setAdding(false);
    setRev((r) => r + 1);
  }

  return (
    <div>
      <PageHeader title="Donation history" subtitle="Every donation can help up to three people."
        action={<button className="btn btn-primary px-4 py-2.5 text-sm" onClick={() => setAdding(true)}><CalendarPlus className="h-4 w-4" /> Add past donation</button>} />

      <section className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={Droplet} label="Donations" value={count} />
        <StatCard icon={HandHeart} label="Lives helped (est.)" value={count * 3} />
        <StatCard icon={CalendarHeart} label="Last 12 months" value={lastYear} />
        <StatCard icon={Award} label="Next milestone" value={next ?? "Legend"} hint={next ? `${next - count} to go` : "50+ donations"} />
      </section>

      <Notice icon={Smartphone}>
        <b>Saved on this device.</b> RaktKhoj's server only keeps your latest donation date, so older entries live in this browser.
        {!donor && status !== "anon" && <> <Link to="/profile/setup" className="font-bold text-accent underline">Create a donor profile</Link> to sync your latest date.</>}
      </Notice>

      <div className="mt-6">
        {list.length === 0 ? (
          <EmptyState icon={CalendarHeart} title="No donations yet"
            action={<button className="btn btn-secondary w-full" onClick={() => setAdding(true)}>Log a past donation</button>}>
            When you donate, tap "I donated today" on your profile, or add past donations here.
          </EmptyState>
        ) : (
          <ol className="relative space-y-4 border-l-2 border-line pl-6 sm:ml-2">
            {list.map((x, i) => (
              <li key={x.id} className="relative">
                <span className={`absolute -left-[33px] top-5 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-bg ${i === 0 ? "bg-accent" : "bg-line"}`} />
                <div className="card flex items-start gap-4 p-4">
                  <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-field bg-accent-soft text-accent">
                    <span className="text-lg font-extrabold leading-none">{new Date(x.date + "T00:00:00").getDate()}</span>
                    <span className="text-[10px] font-bold uppercase">{new Date(x.date + "T00:00:00").toLocaleDateString("en-IN", { month: "short" })}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{formatDate(x.date)}</p>
                    {x.place && <p className="flex items-center gap-1 text-sm text-muted"><MapPin className="h-3.5 w-3.5" /> {x.place}</p>}
                    {x.note && <p className="mt-1 text-sm text-muted">{x.note}</p>}
                    {x.synced && <span className="chip mt-2 bg-success-soft text-success">Synced to profile</span>}
                  </div>
                  {x.id !== "server" && (
                    <button aria-label="Remove entry" className="rounded-full p-2 text-faint hover:bg-danger-soft hover:text-danger"
                      onClick={() => { removeDonation(x.id); setRev((r) => r + 1); }}>
                      <Trash className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      <Sheet open={adding} onClose={() => setAdding(false)} title="Add a past donation">
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="label" htmlFor="hdate">Date</label>
            <input id="hdate" type="date" className="input" max={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="hplace">Where <span className="font-normal text-faint">(optional)</span></label>
            <input id="hplace" className="input" placeholder="e.g. AIIMS blood bank" value={place} onChange={(e) => setPlace(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="hnote">Note <span className="font-normal text-faint">(optional)</span></label>
            <input id="hnote" className="input" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          {error && <ErrorNote message={error} />}
          <div className="grid grid-cols-2 gap-3">
            <button type="button" className="btn btn-secondary" onClick={() => setAdding(false)}>Cancel</button>
            <button className="btn btn-primary">Save</button>
          </div>
        </form>
      </Sheet>
    </div>
  );
}
