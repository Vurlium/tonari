import { activeUser } from "@/lib/fixtures/user";
import type { UserProfile } from "@/lib/types";
import { delay, getDevDelay, maybeFail } from "./_mock";

let currentUser: UserProfile = { ...activeUser };

/** Mock sign-in — never real authentication. */
export async function signIn(
  email: string,
  password: string,
): Promise<UserProfile> {
  maybeFail();
  const { min, max } = getDevDelay(900, 1100);
  await delay(min, max);

  void email;
  void password;

  currentUser = {
    ...activeUser,
    isGuest: false,
    onboardingCompleted: true,
  };
  return currentUser;
}

/** Mock sign-up — never real authentication. */
export async function signUp(
  email: string,
  password: string,
): Promise<UserProfile> {
  maybeFail();
  const { min, max } = getDevDelay(900, 1100);
  await delay(min, max);

  void password;

  currentUser = {
    ...activeUser,
    id: `user-${Date.now()}`,
    isGuest: false,
    onboardingCompleted: false,
    joinedAt: new Date().toISOString(),
  };
  void email;
  return currentUser;
}

/** Mock sign-out — clears in-memory user to guest state. */
export async function signOut(): Promise<void> {
  maybeFail();
  const { min, max } = getDevDelay(300, 500);
  await delay(min, max);

  currentUser = {
    ...activeUser,
    isGuest: true,
    displayName: "ゲスト",
  };
}

/** Exposed for profile service to read current mock auth state. */
export function getAuthUser(): UserProfile {
  return currentUser;
}
