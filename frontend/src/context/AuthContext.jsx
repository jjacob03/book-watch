import { createContext, useCallback, useContext, useState } from "react";
import { login as loginRequest } from "../api/auth";
import { getToken, setToken } from "../api/client";

const SESSION_STORAGE_KEY = "book-watch:session";

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => (getToken() ? loadSession() : null));

  const login = useCallback(async (email, password) => {
    const result = await loginRequest(email, password);
    const nextSession = {
      email: result.email,
      role: result.role,
      tenantId: result.tenantId,
      tenantName: result.tenantName,
    };
    setToken(result.token);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    return nextSession;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    localStorage.removeItem(SESSION_STORAGE_KEY);
    setSession(null);
  }, []);

  return <AuthContext.Provider value={{ session, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
