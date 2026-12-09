import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Bell, ChevronRight, LogOut, Palette, ShieldCheck, UserCog } from "lucide-react";
import { useAuth } from "../../lib/auth";
import { useDonor } from "../../lib/donor";
import { Avatar, PageHeader } from "../../components/ui";

const SECTIONS = [
  { to: "account", icon: UserCog, title: "Account & security", desc: "Phone, session, sign out" },
  { to: "notifications", icon: Bell, title: "Notifications", desc: "Request alerts and reminders" },
  { to: "appearance", icon: Palette, title: "Appearance", desc: "Theme, accent colour, density" },
  { to: "privacy", icon: ShieldCheck, title: "Privacy & donor visibility", desc: "Availability and location" },
] as const;

/** List on phones; list + detail split view from `lg`. */
export default function Settings() {
  const { pathname } = useLocation();
  const { phone, logout } = useAuth();
  const { donor } = useDonor();
  const atIndex = /\/settings\/?$/.test(pathname);

  return (
    <div className="lg:grid lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-8">
      <aside className={atIndex ? "" : "hidden lg:block"}>
        <PageHeader title="Settings" />
        <div className="card mb-6 flex items-center gap-3 p-4">
          <Avatar name={donor?.name ?? phone} />
          <div className="min-w-0">
            <p className="truncate font-bold">{donor?.name ?? "Your account"}</p>
            <p className="text-sm text-muted">{phone ? `+91 ${phone}` : "Signed in"}</p>
          </div>
        </div>
        <nav className="divide-y divide-line overflow-hidden rounded-card bg-surface shadow-card ring-1 ring-line">
          {SECTIONS.map(({ to, icon: I, title, desc }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) => `flex items-center gap-3 px-4 py-3.5 transition hover:bg-surface-2 ${isActive ? "lg:bg-accent-soft" : ""}`}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-field bg-accent-soft text-accent"><I className="h-5 w-5" /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{title}</span>
                <span className="block text-sm text-muted">{desc}</span>
              </span>
              <ChevronRight className="h-5 w-5 text-faint" />
            </NavLink>
          ))}
        </nav>
        <button onClick={logout} className="btn btn-ghost mt-4 w-full text-danger"><LogOut className="h-4 w-4" /> Log out</button>
      </aside>

      <div className={atIndex ? "hidden lg:block" : ""}>
        {atIndex
          ? <div className="card mt-[72px] flex h-64 items-center justify-center text-muted">Choose a section</div>
          : <Outlet />}
      </div>
    </div>
  );
}
