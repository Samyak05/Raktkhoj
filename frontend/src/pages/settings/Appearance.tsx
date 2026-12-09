import { Check, Monitor, Moon, RotateCcw, Rows3, Sun } from "lucide-react";
import { ACCENTS, usePrefs, type ThemeMode } from "../../lib/prefs";
import { BackLink, Group, PageHeader, Segmented, SettingRow, Switch } from "../../components/ui";

export default function Appearance() {
  const { prefs, set, reset } = usePrefs();
  return (
    <div>
      <BackLink to="/settings">Settings</BackLink>
      <PageHeader title="Appearance" subtitle="Make RaktKhoj comfortable to use. Saved on this device." />

      <Group title="Theme">
        <div className="p-4">
          <Segmented<ThemeMode> label="Theme" value={prefs.theme} onChange={(theme) => set({ theme })} options={[
            { value: "system", label: "System", icon: Monitor },
            { value: "light", label: "Light", icon: Sun },
            { value: "dark", label: "Dark", icon: Moon },
          ]} />
        </div>
      </Group>

      <Group title="Accent colour">
        <div role="radiogroup" aria-label="Accent colour" className="grid grid-cols-3 gap-3 p-4 sm:grid-cols-6">
          {ACCENTS.map(({ name, hue }) => {
            const on = prefs.accentHue === hue;
            return (
              <button key={hue} type="button" role="radio" aria-checked={on} onClick={() => set({ accentHue: hue })}
                className="flex flex-col items-center gap-2 rounded-field p-2 text-xs font-semibold text-muted hover:bg-surface-2">
                <span className={`flex h-11 w-11 items-center justify-center rounded-full text-white ring-offset-2 ring-offset-surface ${on ? "ring-2 ring-ink" : ""}`}
                      style={{ background: `linear-gradient(135deg, hsl(${hue} 78% 56%), hsl(${hue + 18} 80% 42%))` }}>
                  {on && <Check className="h-5 w-5" />}
                </span>
                {name}
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Layout">
        <SettingRow icon={Rows3} title="Compact mode" desc="Slightly smaller text to fit more on screen"
          control={<Switch label="Compact mode" checked={prefs.compact} onChange={(compact) => set({ compact })} />} />
      </Group>

      <button className="btn btn-ghost" onClick={reset}><RotateCcw className="h-4 w-4" /> Reset to defaults</button>
    </div>
  );
}
