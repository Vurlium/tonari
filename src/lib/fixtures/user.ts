import { DEFAULT_TARGET_ACCENT } from "@/lib/accents";
import type { UserProfile } from "@/lib/types";

export const newUser: UserProfile = {
  id: "user-new",
  displayName: "ゲスト",
  isGuest: true,
  homeCity: "",
  targetCity: "",
  targetAccent: DEFAULT_TARGET_ACCENT,
  level: "A2H",
  goals: [],
  interests: [],
  dailyGoalMinutes: 5,
  reminderTime: null,
  practiceWeekdays: [1, 2, 3, 4, 5],
  locale: "ja",
  theme: "system",
  silentModeDefault: false,
  showIpaByDefault: false,
  showTranslationsByDefault: true,
  plan: "free",
  joinedAt: new Date().toISOString(),
  onboardingCompleted: false,
};

export const activeUser: UserProfile = {
  id: "user-yuki",
  displayName: "Yuki",
  isGuest: false,
  homeCity: "東京",
  targetCity: "Seattle",
  targetAccent: "us-west",
    level: "B1H",
  goals: ["work", "living-abroad"],
  interests: ["tech", "coffee", "running", "cooking"],
  dailyGoalMinutes: 5,
  reminderTime: "22:00",
  practiceWeekdays: [1, 2, 3, 4, 5, 6, 0],
  locale: "ja",
  theme: "system",
  silentModeDefault: false,
  showIpaByDefault: true,
  showTranslationsByDefault: true,
  plan: "standard",
  joinedAt: "2026-04-01T00:00:00.000Z",
  onboardingCompleted: true,
};

export const USERS = {
  newUser,
  activeUser,
} as const;

/** Returns the active demo user (Yuki). Swap via dev panel in a real app. */
export function getCurrentUser(): UserProfile {
  return activeUser;
}
