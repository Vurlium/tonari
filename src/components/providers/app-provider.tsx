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
import { DEV_FLAGS } from "@/lib/config";
import { activeUser } from "@/lib/fixtures/user";
import { readStoredProfile, writeStoredProfile } from "@/lib/storage/profile";
import type { UserProfile } from "@/lib/types";

type DevFlags = typeof DEV_FLAGS;

interface AppContextValue {
  profile: UserProfile;
  setProfile: (profile: UserProfile) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  silentMode: boolean;
  setSilentMode: (enabled: boolean) => void;
  toggleSilentMode: () => void;
  devFlags: DevFlags;
  setDevFlag: <K extends keyof DevFlags>(key: K, value: DevFlags[K]) => void;
  isDev: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

interface AppProviderProps {
  children: ReactNode;
  initialProfile?: UserProfile;
  isDev?: boolean;
}

export function AppProvider({
  children,
  initialProfile = activeUser,
  isDev = process.env.NODE_ENV === "development",
}: AppProviderProps) {
  const [profile, setProfileState] = useState<UserProfile>(initialProfile);
  const [silentMode, setSilentModeState] = useState(
    initialProfile.silentModeDefault,
  );
  const [devFlags, setDevFlags] = useState<DevFlags>({ ...DEV_FLAGS });

  useEffect(() => {
    const stored = readStoredProfile();
    if (stored) {
      setProfileState(stored);
      setSilentModeState(stored.silentModeDefault);
    }
  }, []);

  const setProfile = useCallback((next: UserProfile) => {
    setProfileState(next);
    writeStoredProfile(next);
  }, []);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setProfileState((prev) => {
      const next = { ...prev, ...patch };
      writeStoredProfile(next);
      return next;
    });
  }, []);

  const setSilentMode = useCallback((enabled: boolean) => {
    setSilentModeState(enabled);
  }, []);

  const toggleSilentMode = useCallback(() => {
    setSilentModeState((prev) => !prev);
  }, []);

  const setDevFlag = useCallback(
    <K extends keyof DevFlags>(key: K, value: DevFlags[K]) => {
      setDevFlags((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const value = useMemo(
    () => ({
      profile,
      setProfile,
      updateProfile,
      silentMode,
      setSilentMode,
      toggleSilentMode,
      devFlags,
      setDevFlag,
      isDev,
    }),
    [
      profile,
      setProfile,
      updateProfile,
      silentMode,
      setSilentMode,
      toggleSilentMode,
      devFlags,
      setDevFlag,
      isDev,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within AppProvider");
  }
  return ctx;
}
