import { useEffect, useState } from "react";
import * as authApi from "../api/auth.js";
import { AuthContext } from "./AuthContext.js";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  // Na het laden of verversen van de pagina: vraag de API wie er bij de cookie hoort.
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const current = await authApi.getMe();
        if (!cancelled) setUser(current);
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setChecking(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // Na inloggen opnieuw opvragen, zodat e-mail en rollen kloppen.
  async function refreshUser() {
    try {
      setUser(await authApi.getMe());
    } catch {
      setUser(null);
    }
  }

  async function login(credentials) {
    await authApi.login(credentials);
    await refreshUser();
  }

  async function logout() {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
    }
  }

  const register = (credentials) => authApi.register(credentials);

  const canEdit =
    user?.rollen.some((rol) => ["Editor", "Admin"].includes(rol)) ?? false;

  const value = { user, checking, canEdit, login, logout, register };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
