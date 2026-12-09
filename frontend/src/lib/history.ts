/**
 * Donation history kept ON THIS DEVICE (localStorage `raktkhoj.history`).
 * The backend only stores `last_donation_date` on the donor, so older donations,
 * places and notes live here until a history endpoint exists.
 */
export interface DonationEntry {
  id: string;
  date: string;      // YYYY-MM-DD
  place?: string;
  note?: string;
}

const KEY = "raktkhoj.history";

export function loadHistory(): DonationEntry[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? "[]") as DonationEntry[];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function save(list: DonationEntry[]) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage blocked */ }
}

export function addDonation(e: Omit<DonationEntry, "id">): DonationEntry[] {
  const list = loadHistory();
  if (list.some((x) => x.date === e.date && !e.place && !e.note)) return list; // same-day duplicate
  const next = [...list, { ...e, id: `${e.date}-${Math.random().toString(36).slice(2, 8)}` }];
  save(next);
  return next;
}

export function removeDonation(id: string): DonationEntry[] {
  const next = loadHistory().filter((x) => x.id !== id);
  save(next);
  return next;
}

/** Local entries plus the server's last_donation_date (if it isn't already logged), newest first. */
export function mergedHistory(serverLast?: string): (DonationEntry & { synced?: boolean })[] {
  const list: (DonationEntry & { synced?: boolean })[] = loadHistory().map((x) => ({ ...x, synced: x.date === serverLast }));
  if (serverLast && !list.some((x) => x.date === serverLast)) list.push({ id: "server", date: serverLast, synced: true });
  return list.sort((a, b) => b.date.localeCompare(a.date));
}
