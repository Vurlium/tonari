import { activeUser, newUser } from "@/lib/fixtures/user";
import type { UserProfile } from "@/lib/types";
import { DEV_FLAGS } from "@/lib/config";
import { delay, getDevDelay, maybeFail } from "./_mock";
import { getAuthUser } from "./auth";

let profileOverride: UserProfile | null = null;

/**
 * Procedure (not implemented):
 * Fetch user profile from backend / auth provider.
 */
export async function getProfile(): Promise<UserProfile> {
  maybeFail();
  const { min, max } = getDevDelay(300, 600);
  await delay(min, max);

  if (profileOverride) return profileOverride;
  if (DEV_FLAGS.useNewUser) return newUser;
  return getAuthUser();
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

  const base = profileOverride ?? getAuthUser();
  profileOverride = { ...base, ...patch };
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

  const base = profileOverride ?? getAuthUser();
  profileOverride = {
    ...base,
    ...data,
    onboardingCompleted: true,
  };
  return profileOverride;
}

/** Reset profile override (for dev/testing). */
export function resetProfileFixture(): void {
  profileOverride = DEV_FLAGS.useNewUser ? { ...newUser } : { ...activeUser };
}
