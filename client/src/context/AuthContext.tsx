import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { User } from "../lib/types";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  isReady: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem("workflow_token");
    const u = localStorage.getItem("workflow_user");
    if (t && u) {
      setToken(t);
      setUser(JSON.parse(u));
    }
    setIsReady(true);
  }, []);

  const login = (t: string, u: User) => {
    localStorage.setItem("workflow_token", t);
    localStorage.setItem("workflow_user", JSON.stringify(u));
    setToken(t);
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem("workflow_token");
    localStorage.removeItem("workflow_user");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isReady }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
