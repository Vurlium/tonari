import { activeUser, newUser } from "@/lib/fixtures/user";
import { normalizeLevel } from "@/lib/levels";
import type { UserProfile } from "@/lib/types";

const STORAGE_KEY = "tonari-profile";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function migrateProfile(raw: UserProfile): UserProfile {
  return {
    ...raw,
    level: normalizeLevel(raw.level),
  };
}

export function readStoredProfile(): UserProfile | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return migrateProfile(JSON.parse(raw) as UserProfile);
  } catch {
    return null;
  }
}

export function writeStoredProfile(profile: UserProfile): void {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

export function clearStoredProfile(): void {
  if (!isBrowser()) return;
  localStorage.removeItem(STORAGE_KEY);
}

export function defaultProfile(useNewUser: boolean): UserProfile {
  const base = useNewUser ? newUser : activeUser;
  return migrateProfile({ ...base });
}
