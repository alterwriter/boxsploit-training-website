import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { fetchMe, login as loginApi, register as registerApi } from "../lib/api";
import type { AuthResponse, User } from "../types";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<string>;
  applyAuth: (auth: AuthResponse) => void;
  logout: () => void;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = "boxsploit_training_auth";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      setLoading(false);
      return;
    }

    try {
      const stored = JSON.parse(raw) as { token: string; user: User };
      setToken(stored.token);
      setUser(stored.user);
      refresh(stored.token);
    } catch {
      setLoading(false);
    }
  }, []);

  const persist = (nextToken: string, nextUser: User) => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        token: nextToken,
        user: nextUser,
      }),
    );
  };

  const applyAuth = (auth: AuthResponse) => {
    setToken(auth.token);
    setUser(auth.user);
    persist(auth.token, auth.user);
  };

  const login = async (email: string, password: string) => {
    const response = await loginApi({ email, password });
    applyAuth(response);
  };

  const register = async (name: string, email: string, password: string) => {
    const response = await registerApi({ name, email, password });
    return response.message;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const refresh = async (existingToken?: string) => {
    const activeToken = existingToken || token;
    if (!activeToken) {
      setLoading(false);
      return;
    }
    try {
      const response = await fetchMe(activeToken);
      setUser(response.user);
      persist(activeToken, response.user);
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && !user) {
      refresh(token);
    }
  }, [token]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      login,
      register,
      applyAuth,
      logout,
      refresh,
    }),
    [user, token, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
