import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, Eraser, LogOut, Phone, UserX } from "lucide-react";
import { useAuth } from "../../lib/auth";
import { BackLink, Group, PageHeader, SettingRow, Sheet } from "../../components/ui";

const LOCAL_KEYS = ["raktkhoj.prefs", "raktkhoj.history"];

export default function Account() {
  const { phone, expiresAt, logout } = useAuth();
  const nav = useNavigate();
  const [confirm, setConfirm] = useState(false);

  function clearDevice() {
    LOCAL_KEYS.forEach((k) => { try { localStorage.removeItem(k); } catch { /* ignore */ } });
    logout();
    nav("/", { replace: true });
    window.location.reload();
  }

  return (
    <div>
      <BackLink to="/settings">Settings</BackLink>
      <PageHeader title="Account & security" />

      <Group title="Sign-in">
        <SettingRow icon={Phone} title="Mobile number" desc={phone ? `+91 ${phone}` : "Not available on this device"} />
        <SettingRow icon={Clock} title="Session"
          desc={expiresAt ? `Signed in until ${expiresAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}` : "Active"} />
      </Group>
      <p className="-mt-4 mb-6 px-1 text-xs text-faint">RaktKhoj uses one-time codes, so there is no password to change.</p>

      <Group title="This device">
        <button className="block w-full text-left" onClick={() => { logout(); nav("/login", { replace: true }); }}>
          <SettingRow icon={LogOut} title="Log out" desc="You can log back in with an OTP" />
        </button>
        <button className="block w-full text-left" onClick={() => setConfirm(true)}>
          <SettingRow icon={Eraser} tone="danger" title="Clear data on this device" desc="Logs out and removes local history and preferences" />
        </button>
      </Group>

      <Group title="Danger zone" footer="Account deletion isn't available in the app yet. Contact support to delete your account and donor data.">
        <SettingRow icon={UserX} tone="danger" title="Delete account" desc="Not available yet" />
      </Group>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Clear this device?">
        <p className="text-muted">Your donation history saved in this browser and your appearance settings will be removed. Your donor profile on the server stays.</p>
        <div className="grid grid-cols-2 gap-3">
          <button className="btn btn-secondary" onClick={() => setConfirm(false)}>Cancel</button>
          <button className="btn bg-danger text-white" onClick={clearDevice}>Clear</button>
        </div>
      </Sheet>
    </div>
  );
}
