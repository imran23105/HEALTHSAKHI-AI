import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  fetchCsrfToken,
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../services/authService";

const AuthContext = createContext(null);

/**
 * AuthContext manages authenticated session state backed by HttpOnly JWT cookies.
 * Never persists auth tokens in localStorage or sessionStorage.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);

  const isAuthenticated = Boolean(user);
  const isAdmin = user?.role === "admin";

  const restoreSession = useCallback(async () => {
    setInitializing(true);
    try {
      const response = await fetchCurrentUser();
      setUser(response?.user || null);
    } catch {
      setUser(null);
      try {
        await fetchCsrfToken();
      } catch {
        // Ignore if backend is offline
      }
    } finally {
      setInitializing(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const login = useCallback(async (credentials) => {
    setAuthLoading(true);
    try {
      const response = await loginUser(credentials);
      setUser(response?.user || null);
      return response;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const register = useCallback(async (payload) => {
    setAuthLoading(true);
    try {
      const response = await registerUser(payload);
      setUser(response?.user || null);
      return response;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      setUser,
      isAuthenticated,
      isAdmin,
      initializing,
      authLoading,
      login,
      register,
      logout,
      refreshUser: restoreSession,
    }),
    [user, isAuthenticated, isAdmin, initializing, authLoading, login, register, logout, restoreSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}
