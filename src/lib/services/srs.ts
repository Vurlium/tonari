import { computeMasteryFromAttempts } from "@/lib/storage/attempts";
import { SAVED_PHRASES } from "@/lib/fixtures";
import type { Score } from "@/lib/types";
import { delay, getDevDelay, maybeFail } from "./_mock";

export async function nextReviewItems(limit: number): Promise<{
  phonemeSlugs: string[];
  phraseIds: string[];
}> {
  maybeFail();
  const { min, max } = getDevDelay(300, 600);
  await delay(min, max);

  const mastery =
    typeof window !== "undefined"
      ? computeMasteryFromAttempts()
      : [];

  const weakSlugs = mastery
    .filter((m) => m.status === "weak" || m.status === "practicing")
    .sort((a, b) => (a.score ?? 0) - (b.score ?? 0))
    .slice(0, limit)
    .map((m) => m.slug);

  const phraseIds = SAVED_PHRASES.slice(0, Math.min(3, limit)).map((p) => p.id);

  return {
    phonemeSlugs: weakSlugs.length > 0 ? weakSlugs : ["r-l", "th"],
    phraseIds,
  };
}

export async function recordReview(itemId: string, score: Score): Promise<void> {
  maybeFail();
  const { min, max } = getDevDelay(100, 200);
  await delay(min, max);
  void itemId;
  void score;
}
