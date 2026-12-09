import { BLOOD_GROUPS, type BloodGroup } from "../lib/types";

export default function BloodGroupPicker({ value, onChange }: { value?: BloodGroup; onChange: (g: BloodGroup) => void }) {
  return (
    <div className="grid max-w-md grid-cols-4 gap-2.5 sm:gap-3" role="radiogroup" aria-label="Blood group">
      {BLOOD_GROUPS.map((g) => {
        const on = value === g;
        return (
          <button key={g} type="button" role="radio" aria-checked={on} onClick={() => onChange(g)}
            className={`aspect-square rounded-card text-xl font-extrabold transition active:scale-95 sm:text-2xl ${
              on ? "text-white shadow-pop" : "bg-surface text-accent shadow-card ring-1 ring-line hover:ring-accent"}`}
            style={on ? { background: "var(--accent-gradient)" } : undefined}>
            {g}
          </button>
        );
      })}
    </div>
  );
}
