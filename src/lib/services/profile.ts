import { activeUser, newUser } from "@/lib/fixtures/user";
import type { UserProfile } from "@/lib/types";
import { DEV_FLAGS } from "@/lib/config";
import {
  defaultProfile,
  readStoredProfile,
  writeStoredProfile,
} from "@/lib/storage/profile";
import { delay, getDevDelay, maybeFail } from "./_mock";
import { getAuthUser } from "./auth";

let profileOverride: UserProfile | null = null;

function resolveBaseProfile(): UserProfile {
  if (profileOverride) return profileOverride;
  const stored = readStoredProfile();
  if (stored) return stored;
  if (DEV_FLAGS.useNewUser) return defaultProfile(true);
  return getAuthUser();
}

/**
 * Procedure (not implemented):
 * Fetch user profile from backend / auth provider.
 */
export async function getProfile(): Promise<UserProfile> {
  maybeFail();
  const { min, max } = getDevDelay(300, 600);
  await delay(min, max);
  return resolveBaseProfile();
}

/**
 * Procedure (not implemented):
 * PATCH user profile fields to backend; validate and persist preferences.
 */
export async function updateProfile(
  patch: Partial<UserProfile>,
): Promise<UserProfile> {
  maybeFail();
  const { min, max } = getDevDelay(400, 700);
  await delay(min, max);

  const base = resolveBaseProfile();
  profileOverride = { ...base, ...patch };
  writeStoredProfile(profileOverride);
  return profileOverride;
}

/**
 * Procedure (not implemented):
 * Finalise onboarding wizard data; set onboardingCompleted and seed initial mastery profile.
 */
export async function completeOnboarding(
  data: Partial<UserProfile>,
): Promise<UserProfile> {
  maybeFail();
  const { min, max } = getDevDelay(600, 900);
  await delay(min, max);

  const base = resolveBaseProfile();
  profileOverride = {
    ...base,
    ...data,
    onboardingCompleted: true,
  };
  writeStoredProfile(profileOverride);
  return profileOverride;
}

/** Reset profile override (for dev/testing). */
export function resetProfileFixture(): void {
  profileOverride = DEV_FLAGS.useNewUser ? { ...newUser } : { ...activeUser };
}
