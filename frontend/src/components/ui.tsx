import { useEffect, type ComponentType, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronRight, CircleExclamationPoint, LoaderCircle } from "lucide-react";

type Icon = ComponentType<{ className?: string; strokeWidth?: number }>;

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-12 text-muted" role="status">
      <LoaderCircle className="h-5 w-5 animate-spin text-accent" />
      {label}
    </div>
  );
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex items-start gap-2 rounded-field bg-danger-soft p-3 text-sm text-danger" role="alert">
      <CircleExclamationPoint className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="flex-1">{message}</span>
      {onRetry && <button onClick={onRetry} className="font-semibold underline">Try again</button>}
    </div>
  );
}

export function StepDots({ step, total = 3 }: { step: number; total?: number }) {
  return (
    <div className="mb-5 flex items-center gap-1.5" aria-label={`Step ${step} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i < step ? "bg-accent" : "bg-surface-2"}`} />
      ))}
    </div>
  );
}

export function BackLink({ onClick, to, children }: { onClick?: () => void; to?: string; children: ReactNode }) {
  const cls = "mb-4 inline-flex items-center gap-1.5 rounded-full py-1 pr-3 text-sm font-semibold text-muted hover:text-ink";
  const inner = <><ArrowLeft className="h-4 w-4" /> {children}</>;
  return to ? <Link to={to} className={cls}>{inner}</Link> : <button type="button" onClick={onClick} className={cls}>{inner}</button>;
}

export function PageHeader({ title, subtitle, eyebrow, action }: {
  title: ReactNode; subtitle?: ReactNode; eyebrow?: ReactNode; action?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

export function Switch({ checked, onChange, disabled, label }: {
  checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; label: string;
}) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition disabled:opacity-50 ${checked ? "bg-accent" : "bg-line"}`}>
      <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

/** A row in a settings list. Pass `to` for navigation rows, `control` for inline switches. */
export function SettingRow({ icon: I, title, desc, to, control, tone }: {
  icon?: Icon; title: ReactNode; desc?: ReactNode; to?: string; control?: ReactNode; tone?: "danger";
}) {
  const body = (
    <>
      {I && (
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-field ${tone === "danger" ? "bg-danger-soft text-danger" : "bg-accent-soft text-accent"}`}>
          <I className="h-5 w-5" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className={`block font-semibold ${tone === "danger" ? "text-danger" : ""}`}>{title}</span>
        {desc && <span className="block text-sm text-muted">{desc}</span>}
      </span>
      {control}
      {to && <ChevronRight className="h-5 w-5 shrink-0 text-faint" />}
    </>
  );
  const cls = "flex items-center gap-3 px-4 py-3.5";
  return to ? <Link to={to} className={`${cls} transition hover:bg-surface-2`}>{body}</Link> : <div className={cls}>{body}</div>;
}

export function Group({ title, children, footer }: { title?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <section className="mb-6">
      {title && <h2 className="eyebrow mb-2 px-1">{title}</h2>}
      <div className="divide-y divide-line overflow-hidden rounded-card bg-surface shadow-card ring-1 ring-line">{children}</div>
      {footer && <p className="mt-2 px-1 text-xs text-faint">{footer}</p>}
    </section>
  );
}

export function Avatar({ name, size = "md" }: { name?: string | null; size?: "sm" | "md" | "lg" }) {
  const s = size === "lg" ? "h-20 w-20 text-2xl" : size === "sm" ? "h-9 w-9 text-sm" : "h-12 w-12 text-base";
  const initials = (name ?? "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white ${s}`}
          style={{ background: "var(--accent-gradient)" }} aria-hidden>
      {initials}
    </span>
  );
}

export function BloodBadge({ group, size = "md" }: { group: string; size?: "sm" | "md" | "lg" }) {
  const s = size === "lg" ? "h-16 w-16 text-2xl" : size === "sm" ? "h-10 w-10 text-sm" : "h-12 w-12 text-lg";
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-field bg-accent-soft font-extrabold text-accent ${s}`}>
      {group}
    </span>
  );
}

export function Segmented<T extends string>({ value, onChange, options, label }: {
  value: T; onChange: (v: T) => void; options: { value: T; label: string; icon?: Icon }[]; label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-field bg-surface-2 p-1">
      {options.map(({ value: v, label: l, icon: I }) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}
          className={`flex items-center justify-center gap-1.5 rounded-[10px] px-3 py-2 text-sm font-semibold transition ${
            value === v ? "bg-surface text-ink shadow-card" : "text-muted hover:text-ink"}`}>
          {I && <I className="h-4 w-4" />} {l}
        </button>
      ))}
    </div>
  );
}

/** Circular progress (0..1). Children render in the middle. */
export function ProgressRing({ value, size = 132, stroke = 10, children, track = "var(--border)", color = "var(--accent)" }: {
  value: number; size?: number; stroke?: number; children?: ReactNode; track?: string; color?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, Math.max(0, value)))}
          style={{ transition: "stroke-dashoffset .8s ease" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

export function StatCard({ icon: I, label, value, hint }: { icon: Icon; label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="card flex flex-col gap-3 p-4">
      <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-accent-soft text-accent"><I className="h-[18px] w-[18px]" /></span>
      <div>
        <p className="text-xl font-extrabold tracking-tight">{value}</p>
        <p className="text-sm text-muted">{label}</p>
        {hint && <p className="mt-0.5 text-xs text-faint">{hint}</p>}
      </div>
    </div>
  );
}

export function EmptyState({ icon: I, title, children, action }: { icon: Icon; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-2 py-10 text-center">
      <span className="mb-1 flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-accent"><I className="h-7 w-7" /></span>
      <p className="text-lg font-bold">{title}</p>
      {children && <div className="max-w-sm text-sm text-muted">{children}</div>}
      {action && <div className="mt-3 w-full max-w-xs">{action}</div>}
    </div>
  );
}

export function Notice({ tone = "info", icon: I, children }: { tone?: "info" | "success" | "warning"; icon?: Icon; children: ReactNode }) {
  const t = tone === "success" ? "bg-success-soft text-success" : tone === "warning" ? "bg-warning-soft text-warning" : "bg-accent-soft text-accent";
  return (
    <div className={`flex items-start gap-3 rounded-card p-4 ${t}`}>
      {I && <I className="mt-0.5 h-5 w-5 shrink-0" />}
      <div className="flex-1 text-sm font-medium text-ink [&_b]:font-bold">{children}</div>
    </div>
  );
}

/** Bottom sheet on phones, centred dialog on larger screens. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px] sm:items-center sm:p-6"
         role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="w-full max-w-md space-y-4 rounded-t-sheet bg-surface p-6 shadow-pop sm:rounded-sheet"
           style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }} onClick={(e) => e.stopPropagation()}>
        <span className="mx-auto block h-1.5 w-10 rounded-full bg-line sm:hidden" />
        <h2 className="text-xl font-extrabold">{title}</h2>
        {children}
      </div>
    </div>
  );
}
