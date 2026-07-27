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
import {
  SESSION_STORAGE_KEY,
  TODAY_SESSION,
} from "@/lib/fixtures/session-data";
import type { PracticeSession } from "@/lib/types";

interface SessionContextValue {
  session: PracticeSession | null;
  hasResumableSession: boolean;
  loadSession: () => PracticeSession | null;
  saveSession: (session: PracticeSession) => void;
  clearSession: () => void;
  startSession: (session?: PracticeSession) => void;
  updateSession: (
    updater: (prev: PracticeSession) => PracticeSession,
  ) => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

function readStoredSession(): PracticeSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PracticeSession;
  } catch {
    return null;
  }
}

function writeStoredSession(session: PracticeSession | null) {
  if (typeof window === "undefined") return;
  if (session) {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } else {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  }
}

interface SessionProviderProps {
  children: ReactNode;
}

export function SessionProvider({ children }: SessionProviderProps) {
  const [session, setSession] = useState<PracticeSession | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSession(readStoredSession());
    setHydrated(true);
  }, []);

  const loadSession = useCallback(() => readStoredSession(), []);

  const saveSession = useCallback((next: PracticeSession) => {
    setSession(next);
    writeStoredSession(next);
  }, []);

  const clearSession = useCallback(() => {
    setSession(null);
    writeStoredSession(null);
  }, []);

  const startSession = useCallback(
    (template: PracticeSession = TODAY_SESSION) => {
      const next: PracticeSession = {
        ...template,
        id: `session-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        currentPhaseIndex: 0,
        currentItemIndex: 0,
        results: {},
        deferredItemIds: [],
        completedAt: null,
      };
      saveSession(next);
    },
    [saveSession],
  );

  const updateSession = useCallback(
    (updater: (prev: PracticeSession) => PracticeSession) => {
      setSession((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        writeStoredSession(next);
        return next;
      });
    },
    [],
  );

  const hasResumableSession = hydrated && session !== null && !session.completedAt;

  const value = useMemo(
    () => ({
      session,
      hasResumableSession,
      loadSession,
      saveSession,
      clearSession,
      startSession,
      updateSession,
    }),
    [
      session,
      hasResumableSession,
      loadSession,
      saveSession,
      clearSession,
      startSession,
      updateSession,
    ],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error("useSession must be used within SessionProvider");
  }
  return ctx;
}
