import { SCENARIOS, getScenarioBySlug } from "@/lib/fixtures";
import { levelRank, scenarioFit, type Level } from "@/lib/levels";
import type { Register, Scenario } from "@/lib/types";
import { delay, getDevDelay, maybeFail } from "./_mock";
import { getProfile } from "./profile";

/** Real client-side filter over scenario fixtures. */
export async function listScenarios(filter?: {
  category?: Scenario["category"];
  register?: Register;
  level?: Level;
  q?: string;
}): Promise<Scenario[]> {
  maybeFail();
  const { min, max } = getDevDelay(300, 600);
  await delay(min, max);

  let results = [...SCENARIOS];

  if (filter?.category) {
    results = results.filter((s) => s.category === filter.category);
  }

  if (filter?.register) {
    results = results.filter((s) => s.register === filter.register);
  }

  if (filter?.level) {
    results = results.filter(
      (s) =>
        levelRank(s.minLevel) <= levelRank(filter.level!) &&
        levelRank(s.maxLevel) >= levelRank(filter.level!),
    );
  }

  if (filter?.q) {
    const q = filter.q.toLowerCase();
    results = results.filter(
      (s) =>
        s.titleJa.includes(filter.q!) ||
        s.situationEn.toLowerCase().includes(q) ||
        s.slug.includes(q),
    );
  }

  return results;
}

export async function getScenario(slug: string): Promise<Scenario> {
  maybeFail();
  const { min, max } = getDevDelay(200, 400);
  await delay(min, max);

  const scenario = getScenarioBySlug(slug);
  if (!scenario) {
    throw new Error(`Scenario not found: ${slug}`);
  }
  return scenario;
}

/** Recommend scenarios from user goals, level, and interests. */
export async function getRecommended(): Promise<Scenario[]> {
  maybeFail();
  const { min, max } = getDevDelay(400, 700);
  await delay(min, max);

  const user = await getProfile();
  const goalCategoryMap: Record<string, Scenario["category"][]> = {
    work: ["work"],
    "living-abroad": ["daily", "admin", "dining"],
    "study-abroad": ["social", "daily"],
    friends: ["social", "daily"],
    travel: ["travel", "dining"],
  };

  const preferredCategories = new Set<Scenario["category"]>();
  for (const goal of user.goals) {
    for (const cat of goalCategoryMap[goal] ?? []) {
      preferredCategories.add(cat);
    }
  }

  const featured = SCENARIOS.filter((s) => s.featured);
  const byGoal = SCENARIOS.filter((s) => preferredCategories.has(s.category));
  const byLevel = SCENARIOS.filter(
    (s) => scenarioFit(user.level, s.minLevel, s.maxLevel) === "in-range",
  );

  const seen = new Set<string>();
  const merged: Scenario[] = [];

  for (const list of [featured, byGoal, byLevel, SCENARIOS]) {
    for (const s of list) {
      if (!seen.has(s.slug)) {
        seen.add(s.slug);
        merged.push(s);
      }
    }
  }

  return merged.slice(0, 6);
}

export { scenarioFit };
