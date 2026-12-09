import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getToken, setToken } from "./api";

interface AuthState {
  isLoggedIn: boolean;
  phone: string | null;          // remembered on this device for Settings > Account
  expiresAt: Date | null;        // read from the JWT `exp` claim (display only)
  login: (token: string, phone?: string) => void;
  logout: () => void;
}

const PHONE_KEY = "raktkhoj.phone";
const AuthContext = createContext<AuthState | null>(null);

function jwtExpiry(token: string | null): Date | null {
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" ? new Date(payload.exp * 1000) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTok] = useState<string | null>(() => getToken());
  const [phone, setPhone] = useState<string | null>(() => localStorage.getItem(PHONE_KEY));

  const login = useCallback((t: string, p?: string) => {
    setToken(t);
    setTok(t);
    if (p) { localStorage.setItem(PHONE_KEY, p); setPhone(p); }
  }, []);
  const logout = useCallback(() => {
    setToken(null);
    setTok(null);
    localStorage.removeItem(PHONE_KEY);
    setPhone(null);
    sessionStorage.removeItem("raktkhoj.draft");
  }, []);

  useEffect(() => {
    const onExpired = () => setTok(null);
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  const value = useMemo(
    () => ({ isLoggedIn: !!token, phone, expiresAt: jwtExpiry(token), login, logout }),
    [token, phone, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
