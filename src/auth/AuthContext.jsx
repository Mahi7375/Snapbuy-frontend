import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import API from "../axios";
import {
  clearStoredSession,
  clearExpiredSessionFlag,
  consumeExpiredSessionFlag,
  getStoredSession,
  saveSessionFromResponse,
} from "./session";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(getStoredSession);
  const [sessionExpired, setSessionExpired] = useState(consumeExpiredSessionFlag);
  const [authPrompt, setAuthPrompt] = useState(null);
  const user = session ? session.user : null;

  useEffect(() => {
    const handleExpired = () => {
      setSession(null);
      setSessionExpired(true);
    };
    window.addEventListener("snapbuy:session-expired", handleExpired);
    return () => window.removeEventListener("snapbuy:session-expired", handleExpired);
  }, []);

  const login = useCallback(async (email, password) => {
    const response = await API.post(
      "/api/auth/login",
      { email: email.trim(), password },
      { skipAuthHandling: true }
    );
    const nextSession = saveSessionFromResponse(response.data, email.trim());
    setSession(nextSession);
    setSessionExpired(false);
    return nextSession.user;
  }, []);

  const register = useCallback(async ({ fullName, email, password }) => {
    const response = await API.post(
      "/api/auth/register",
      { fullName: fullName.trim(), email: email.trim(), password },
      { skipAuthHandling: true }
    );
    if (response.data.role !== "USER") {
      throw new Error("The registration response did not confirm the USER role.");
    }
    return { authenticated: false, fullName: response.data.fullName, email: response.data.email };
  }, []);

  const logout = useCallback(() => {
    clearStoredSession();
    clearExpiredSessionFlag();
    setSession(null);
    setSessionExpired(false);
    setAuthPrompt(null);
  }, []);

  const requireAuth = useCallback(({ destination = "/cart", intent = null } = {}) => {
    setAuthPrompt({ destination, intent });
  }, []);

  const dismissAuthPrompt = useCallback(() => setAuthPrompt(null), []);
  const clearSessionExpired = useCallback(() => {
    clearExpiredSessionFlag();
    setSessionExpired(false);
  }, []);

  const value = useMemo(() => ({
    user,
    login,
    register,
    logout,
    requireAuth,
    authPrompt,
    dismissAuthPrompt,
    sessionExpired,
    clearSessionExpired,
  }), [user, login, register, logout, requireAuth, authPrompt, dismissAuthPrompt, sessionExpired, clearSessionExpired]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
