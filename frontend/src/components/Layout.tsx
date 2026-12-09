import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { CalendarHeart, Droplet, House, Inbox, LogIn, Search, Settings, User } from "lucide-react";
import { useAuth } from "../lib/auth";
import { useDonor } from "../lib/donor";
import { Avatar } from "./ui";

/*
 * Responsive shell:
 *   < md (phones)       top bar + bottom tab bar
 *   md .. lg (tablets)  84px icon rail on the left
 *   >= lg (desktop)     248px sidebar with labels and a profile card
 */
const NAV = [
  { to: "/", label: "Home", icon: House, end: true, tab: true },
  { to: "/find", label: "Find blood", icon: Search, end: false, tab: true },
  { to: "/inbox", label: "Requests", icon: Inbox, end: false, tab: true, badge: true },
  { to: "/history", label: "History", icon: CalendarHeart, end: false, tab: true },
  { to: "/profile", label: "Profile", icon: User, end: false, tab: true },
  { to: "/settings", label: "Settings", icon: Settings, end: false, tab: false },
];

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 font-extrabold tracking-tight" aria-label="RaktKhoj home">
      <span className="flex h-9 w-9 items-center justify-center rounded-[12px] text-white shadow-card" style={{ background: "var(--accent-gradient)" }}>
        <Droplet className="h-5 w-5" fill="currentColor" />
      </span>
      {!compact && <span className="text-lg">RaktKhoj</span>}
    </Link>
  );
}

export default function Layout() {
  const { isLoggedIn } = useAuth();
  const { donor, incoming } = useDonor();
  const { pathname } = useLocation();
  const pending = incoming.filter((r) => r.status === "notified").length;

  const badge = (show?: boolean) =>
    show && pending > 0 ? (
      <span className="absolute -right-1.5 -top-1 min-w-[18px] rounded-full bg-accent px-1 text-center text-[11px] font-bold leading-[18px] text-white ring-2 ring-surface">
        {pending}
      </span>
    ) : null;

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[84px_1fr] lg:grid-cols-[248px_1fr]">
      {/* ---------- rail / sidebar (md+) ---------- */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-surface px-3 py-5 md:flex lg:px-4">
        <div className="mb-8 flex justify-center lg:justify-start lg:px-2">
          <span className="lg:hidden"><Brand compact /></span>
          <span className="hidden lg:block"><Brand /></span>
        </div>
        <nav className="flex flex-1 flex-col gap-1" aria-label="Main">
          {NAV.map(({ to, label, icon: I, end, badge: b }) => (
            <NavLink key={to} to={to} end={end} title={label}
              className={({ isActive }) =>
                `group flex items-center justify-center gap-3 rounded-field px-3 py-2.5 text-[0.95rem] font-semibold transition lg:justify-start ${
                  isActive ? "bg-accent-soft text-accent" : "text-muted hover:bg-surface-2 hover:text-ink"}`}>
              <span className="relative"><I className="h-[22px] w-[22px]" />{badge(b)}</span>
              <span className="hidden lg:inline">{label}</span>
            </NavLink>
          ))}
        </nav>
        {isLoggedIn ? (
          <Link to="/profile" className="flex items-center justify-center gap-3 rounded-field p-2 transition hover:bg-surface-2 lg:justify-start">
            <Avatar name={donor?.name ?? "Me"} size="sm" />
            <span className="hidden min-w-0 lg:block">
              <span className="block truncate text-sm font-bold">{donor?.name ?? "Your account"}</span>
              <span className="block text-xs text-muted">{donor ? `${donor.blood_group} donor` : "Set up donor profile"}</span>
            </span>
          </Link>
        ) : (
          <Link to="/login" className="btn btn-primary px-3 py-2.5" title="Log in">
            <LogIn className="h-5 w-5" /><span className="hidden lg:inline">Log in</span>
          </Link>
        )}
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* ---------- top bar (phones) ---------- */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-bg/85 px-4 py-3 backdrop-blur-md md:hidden"
                style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}>
          <Brand />
          {isLoggedIn ? (
            <Link to="/settings" aria-label="Settings"
              className={`rounded-full p-2 transition hover:bg-surface-2 ${pathname.startsWith("/settings") ? "text-accent" : "text-muted"}`}>
              <Settings className="h-[22px] w-[22px]" />
            </Link>
          ) : (
            <Link to="/login" className="btn btn-secondary px-4 py-2 text-sm">Log in</Link>
          )}
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-6 sm:px-6 md:pb-12 md:pt-10 lg:px-10">
          <Outlet />
        </main>
      </div>

      {/* ---------- bottom tabs (phones) ---------- */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface/90 backdrop-blur-md md:hidden"
           style={{ paddingBottom: "env(safe-area-inset-bottom)" }} aria-label="Main">
        {NAV.filter((n) => n.tab).map(({ to, label, icon: I, end, badge: b }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 pb-2 pt-2.5 text-[11px] font-semibold transition ${isActive ? "text-accent" : "text-faint"}`}>
            {({ isActive }) => (
              <>
                <span className={`relative rounded-full px-4 py-1 transition ${isActive ? "bg-accent-soft" : ""}`}>
                  <I className="h-[22px] w-[22px]" />{badge(b)}
                </span>
                {label === "Find blood" ? "Find" : label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
