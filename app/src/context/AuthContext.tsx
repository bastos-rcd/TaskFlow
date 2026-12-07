import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  loginUser,
  registerUser,
  setUnauthorizedHandler,
} from "@/services/api";
import {
  clearSession,
  loadSession,
  saveSession,
  type Session,
} from "@/services/authStorage";
import { cancelAllReminders } from "@/services/notifications";

interface AuthContextValue {
  session: Session | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSession()
      .then(setSession)
      .catch(() => setSession(null))
      .finally(() => setLoading(false));
  }, []);

  const startSession = async (newSession: Session) => {
    await saveSession(newSession);
    setSession(newSession);
  };

  const login = async (email: string, password: string) =>
    startSession(await loginUser(email, password));

  const register = async (name: string, email: string, password: string) =>
    startSession(await registerUser(name, email, password));

  const logout = useCallback(async () => {
    await clearSession();
    setSession(null);
    cancelAllReminders().catch(() => {});
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  return (
    <AuthContext.Provider value={{ session, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context)
    throw new Error("useAuth doit être utilisé dans un AuthProvider");
  return context;
}
