"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { PracticeSession } from "@/lib/types";
import { SESSION_STORAGE_KEY } from "@/lib/fixtures";

interface SessionContextValue {
  silentMode: boolean;
  setSilentMode: (on: boolean) => void;
  resumableSession: PracticeSession | null;
  setResumableSession: (session: PracticeSession | null) => void;
  refreshResumable: () => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [silentMode, setSilentModeState] = useState(false);
  const [resumableSession, setResumableSession] =
    useState<PracticeSession | null>(null);

  const refreshResumable = useCallback(() => {
    if (typeof window === "undefined") return;
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      setResumableSession(null);
      return;
    }
    try {
      const session = JSON.parse(raw) as PracticeSession;
      setResumableSession(session.completedAt ? null : session);
    } catch {
      setResumableSession(null);
    }
  }, []);

  useEffect(() => {
    refreshResumable();
    const stored = localStorage.getItem("tonari-silent-mode");
    if (stored === "true") setSilentModeState(true);
  }, [refreshResumable]);

  const setSilentMode = useCallback((on: boolean) => {
    setSilentModeState(on);
    localStorage.setItem("tonari-silent-mode", String(on));
  }, []);

  const value = useMemo(
    () => ({
      silentMode,
      setSilentMode,
      resumableSession,
      setResumableSession,
      refreshResumable,
    }),
    [silentMode, setSilentMode, resumableSession, refreshResumable],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}
