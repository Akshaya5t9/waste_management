import { createContext, useContext, useEffect, useState, useCallback } from "react";
import * as authLib from "./auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authLib.currentUser());

  const refresh = useCallback(() => setUser(authLib.currentUser()), []);

  useEffect(() => {
    function onStorage() {
      refresh();
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [refresh]);

  const login = (email, password) => {
    const u = authLib.login(email, password);
    setUser(u);
    return u;
  };

  const register = (payload) => {
    const u = authLib.register(payload);
    setUser(u);
    return u;
  };

  const logout = () => {
    authLib.logout();
    setUser(null);
  };

  const updateProfile = (patch) => {
    if (!user) return;
    const u = authLib.updateUser(user.id, patch);
    setUser(u);
    return u;
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateProfile, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
