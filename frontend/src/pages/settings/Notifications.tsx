import { useState } from "react";
import { BellRing, CalendarCheck, Inbox, Smartphone } from "lucide-react";
import { usePrefs } from "../../lib/prefs";
import { BackLink, Group, Notice, PageHeader, SettingRow, Switch } from "../../components/ui";

const supported = typeof window !== "undefined" && "Notification" in window;

export default function Notifications() {
  const { prefs, setNotify } = usePrefs();
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">(supported ? Notification.permission : "unsupported");

  async function toggleBrowser(on: boolean) {
    if (!on) return setNotify({ browser: false });
    if (!supported) return;
    const p = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
    setPerm(p);
    setNotify({ browser: p === "granted" });
  }

  return (
    <div>
      <BackLink to="/settings">Settings</BackLink>
      <PageHeader title="Notifications" subtitle="These preferences are saved on this device." />

      <Group title="Blood requests">
        <SettingRow icon={Inbox} title="In-app alerts" desc="Check for new matching requests every 30 seconds and show a badge"
          control={<Switch label="In-app alerts" checked={prefs.notify.inApp} onChange={(v) => setNotify({ inApp: v })} />} />
        <SettingRow icon={BellRing} title="Browser notifications" desc="Pop-up when a request arrives while RaktKhoj is open in the background"
          control={<Switch label="Browser notifications" checked={prefs.notify.browser && perm === "granted"}
            disabled={perm === "unsupported" || perm === "denied" || !prefs.notify.inApp} onChange={toggleBrowser} />} />
      </Group>
      {perm === "denied" && (
        <div className="-mt-3 mb-6"><Notice tone="warning" icon={BellRing}>Notifications are blocked for this site. Allow them in your browser's site settings, then try again.</Notice></div>
      )}

      <Group title="Reminders">
        <SettingRow icon={CalendarCheck} title="Eligibility reminder" desc="Show a banner on Home when you can donate again"
          control={<Switch label="Eligibility reminder" checked={prefs.notify.eligibleReminder} onChange={(v) => setNotify({ eligibleReminder: v })} />} />
      </Group>

      <Notice icon={Smartphone}>SMS alerts to donors are sent by the server when a request is created. They can't be changed here yet.</Notice>
    </div>
  );
}
