import { PROGRESS_STATS, SESSION_SUMMARIES } from "@/lib/fixtures";
import type { ProgressStats, SessionSummary } from "@/lib/types";
import { delay, getDevDelay, maybeFail } from "./_mock";

/**
 * Procedure (not implemented):
 * Aggregate from stored session results. Streak counts a day as practised at 60+ seconds
 * of speaking or one completed session, in user's local timezone, with one-day grace token
 * per week. XP is a function of speaking seconds and score improvement, not raw session count.
 */
export async function getStats(
  range: "7d" | "30d" | "90d" | "all",
): Promise<ProgressStats> {
  maybeFail();
  const { min, max } = getDevDelay(600, 1000);
  await delay(min, max);

  const stats = PROGRESS_STATS;

  if (range === "7d") {
    return {
      ...stats,
      clarityTrend: stats.clarityTrend.slice(-7),
      naturalnessTrend: stats.naturalnessTrend.slice(-7),
    };
  }

  if (range === "30d") {
    return {
      ...stats,
      clarityTrend: stats.clarityTrend.slice(-30),
      naturalnessTrend: stats.naturalnessTrend.slice(-30),
    };
  }

  return stats;
}

/** Fetch summary for a completed session by id. */
export async function getSummary(sessionId: string): Promise<SessionSummary> {
  maybeFail();
  const { min, max } = getDevDelay(400, 700);
  await delay(min, max);

  const found = SESSION_SUMMARIES.find((s) => s.sessionId === sessionId);
  if (found) return found;

  return {
    ...SESSION_SUMMARIES[0],
    sessionId,
  };
}
