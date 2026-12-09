import type {
  BankSearch, BloodGroup, DonorCard, DonorCreate, DonorOut, DonorUpdate, IncomingRequest,
  MessagePreview, OtpSent, RequestBody, RequestOut, RespondOut, TokenOut,
} from "./types";

// Set VITE_API_URL at build time. `setBaseUrl` exists so scripts/tests can point elsewhere.
let baseUrl: string = ((import.meta as any).env?.VITE_API_URL ?? "http://localhost:8080").replace(/\/$/, "");
export const setBaseUrl = (url: string) => { baseUrl = url.replace(/\/$/, ""); };

const TOKEN_KEY = "raktkhoj.token";
export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setToken = (t: string | null) => {
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

interface Options {
  method?: string;
  body?: unknown;
  query?: Record<string, string | number>;
}

async function request<T>(path: string, { method = "GET", body, query }: Options = {}): Promise<T> {
  let url = baseUrl + path;
  if (query) {
    const qs = new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)]));
    url += "?" + qs.toString(); // URLSearchParams encodes "+" as %2B, so "B+" survives
  }
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your internet connection and try again.");
  }

  const text = await res.text();
  let data: any = null;
  let parsed = true;
  try { data = text ? JSON.parse(text) : null; } catch { parsed = false; /* non-JSON error page */ }
  if (res.ok && !parsed) {
    // e.g. VITE_API_URL is wrong and the dev server answered with index.html
    throw new ApiError(0, "The server sent an unexpected response. Check VITE_API_URL.");
  }

  if (res.status === 401 && token) {
    setToken(null); // expired or invalid token
    if (typeof window !== "undefined") window.dispatchEvent(new Event("auth:expired"));
  }
  if (!res.ok) {
    const d = data?.detail;
    const msg = Array.isArray(d) ? d.join("; ") : typeof d === "string" ? d : `Something went wrong (${res.status})`;
    throw new ApiError(res.status, msg);
  }
  return data as T;
}

export const api = {
  requestOtp: (phone: string) => request<OtpSent>("/auth/request-otp", { method: "POST", body: { phone } }),
  verifyOtp: (phone: string, otp: string) =>
    request<TokenOut>("/auth/verify-otp", { method: "POST", body: { phone, otp } }),

  nearbyBanks: (blood_group: BloodGroup, lat: number, lng: number, radius_km = 100) =>
    request<BankSearch>("/blood-banks/nearby", { query: { blood_group, lat, lng, radius_km } }),

  registerDonor: (b: DonorCreate) => request<DonorOut>("/donors", { method: "POST", body: b }),
  myDonor: () => request<DonorOut>("/donors/me"),
  updateDonor: (b: DonorUpdate) => request<DonorOut>("/donors/me", { method: "PATCH", body: b }),
  incoming: () => request<IncomingRequest[]>("/donors/me/requests"),

  previewRequest: (b: RequestBody) => request<MessagePreview>("/requests/preview", { method: "POST", body: b }),
  createRequest: (b: RequestBody) => request<RequestOut>("/requests", { method: "POST", body: b }),
  requestDonors: (id: number) => request<DonorCard[]>(`/requests/${id}/donors`),
  respond: (id: number, accept: boolean, donated_recently?: boolean) =>
    request<RespondOut>(`/requests/${id}/respond`, { method: "POST", body: { accept, donated_recently } }),
  markFulfilled: (id: number) => request<RequestOut>(`/requests/${id}/fulfilled`, { method: "PATCH" }),
};
