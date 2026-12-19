import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getAuthToken, setAuthToken } from "../api/client";
import type { AdminUser } from "../types";

interface AuthContextValue {
  admin: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  const verifySession = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setAdmin(null);
      setLoading(false);
      return;
    }
    try {
      const profile = await api.get<AdminUser>("/api/auth/me");
      setAdmin(profile);
    } catch {
      setAuthToken(null);
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  const login = async (email: string, password: string) => {
    const res = await api.post<{ access_token: string; admin: AdminUser }>("/api/auth/login", {
      email,
      password,
    });
    setAuthToken(res.access_token);
    setAdmin(res.admin);
  };

  const logout = () => {
    setAuthToken(null);
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
