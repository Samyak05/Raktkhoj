import { Link, Outlet } from "react-router-dom";
import { Droplet, HeartHandshake, MapPin, ShieldCheck } from "lucide-react";

/** Split screen on desktop (brand panel + form), single column on phones. Used by /login and /register. */
export default function AuthLayout() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden p-12 text-white lg:flex lg:flex-col" style={{ background: "var(--accent-gradient)" }}>
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-[28rem] w-[28rem] rounded-full bg-black/10 blur-3xl" />
        <Link to="/" className="relative flex items-center gap-2.5 text-xl font-extrabold">
          <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-white/20 backdrop-blur"><Droplet className="h-5 w-5" fill="currentColor" /></span>
          RaktKhoj
        </Link>
        <div className="relative mt-auto max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">Every drop finds its way faster.</h2>
          <p className="mt-3 text-lg text-white/80">Compatible, eligible donors near the patient, reached in minutes instead of WhatsApp-forward hours.</p>
          <ul className="mt-8 space-y-3">
            {[
              [MapPin, "Matched by distance and blood compatibility"],
              [ShieldCheck, "Your number is shared only after you accept"],
              [HeartHandshake, "Eligibility gaps respected automatically"],
            ].map(([I, t], i) => {
              const Icon = I as typeof MapPin;
              return (
                <li key={i} className="flex items-center gap-3 rounded-field bg-white/12 px-4 py-3 backdrop-blur" style={{ background: "rgb(255 255 255 / .12)" }}>
                  <Icon className="h-5 w-5 shrink-0" /> <span className="font-medium">{t as string}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      <main className="flex flex-col px-5 py-6 sm:px-10" style={{ paddingTop: "max(1.5rem, env(safe-area-inset-top))" }}>
        <Link to="/" className="mb-10 flex items-center gap-2.5 font-extrabold lg:hidden">
          <span className="flex h-9 w-9 items-center justify-center rounded-[12px] text-white" style={{ background: "var(--accent-gradient)" }}>
            <Droplet className="h-5 w-5" fill="currentColor" />
          </span>
          RaktKhoj
        </Link>
        <div className="mx-auto my-auto w-full max-w-sm">
          <Outlet />
        </div>
        <p className="mt-10 text-center text-xs text-faint">Buying or selling blood is illegal in India. RaktKhoj only connects people.</p>
      </main>
    </div>
  );
}
