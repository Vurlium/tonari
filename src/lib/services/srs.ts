import { MASTERY_PROFILE, SAVED_PHRASES } from "@/lib/fixtures";
import type { Score } from "@/lib/types";
import { delay, getDevDelay, maybeFail } from "./_mock";

/**
 * Procedure (not implemented):
 * Modified SM-2 / FSRS scheduler over phonemes and saved phrases.
 * Interval growth driven by score band: good multiplies, ok holds, poor resets to one day.
 * Phonemes carry interference weight (/θ/ reinforces /ð/; /r/ and /l/ scheduled together).
 * Cap daily new items so sessions never feel punitive.
 */
export async function nextReviewItems(limit: number): Promise<{
  phonemeSlugs: string[];
  phraseIds: string[];
}> {
  maybeFail();
  const { min, max } = getDevDelay(300, 600);
  await delay(min, max);

  const weakSlugs = MASTERY_PROFILE.filter((m) => m.status === "weak" || m.status === "practicing")
    .sort((a, b) => (a.score ?? 0) - (b.score ?? 0))
    .slice(0, limit)
    .map((m) => m.slug);

  const phraseIds = SAVED_PHRASES.slice(0, Math.min(3, limit)).map((p) => p.id);

  return {
    phonemeSlugs: weakSlugs.length > 0 ? weakSlugs : ["r-l", "th"],
    phraseIds,
  };
}

/** Record review outcome for SRS scheduling (mock: no-op). */
export async function recordReview(itemId: string, score: Score): Promise<void> {
  maybeFail();
  const { min, max } = getDevDelay(100, 200);
  await delay(min, max);
  void itemId;
  void score;
}
