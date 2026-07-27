import {
  SESSION_STORAGE_KEY,
  SESSION_SUMMARIES,
  TODAY_SESSION,
} from "@/lib/fixtures";
import type {
  PracticeSession,
  SessionSummary,
  UtteranceResult,
} from "@/lib/types";
import { delay, getDevDelay, maybeFail } from "./_mock";

function readStoredSession(): PracticeSession | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PracticeSession;
  } catch {
    return null;
  }
}

function writeStoredSession(session: PracticeSession): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

function clearStoredSession(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
}

/**
 * Procedure (not implemented):
 * 1. Read mastery profile; pull two highest-priority sounds from srs.nextReviewItems().
 * 2. Pick today's theme from goals and interests, avoiding last five themes.
 * 3. Select items covering target sounds and theme.
 * 4. Prepend deferred items from yesterday.
 * 5. Cap estimated time at dailyGoalMinutes, trimming from end of each phase.
 * 6. In silent mode, substitute listening variants at selection time.
 */
export async function buildTodaySession(): Promise<PracticeSession> {
  maybeFail();
  const { min, max } = getDevDelay(900, 1400);
  await delay(min, max);

  const existing = readStoredSession();
  if (existing && !existing.completedAt) {
    return existing;
  }

  const session: PracticeSession = {
    ...TODAY_SESSION,
    id: `session-${Date.now()}`,
    date: new Date().toISOString().slice(0, 10),
  };

  writeStoredSession(session);
  return session;
}

/** Persist item result into the in-progress session. */
export async function submitItem(
  sessionId: string,
  itemId: string,
  result: UtteranceResult | { skipped: true },
): Promise<void> {
  maybeFail();
  const { min, max } = getDevDelay(200, 400);
  await delay(min, max);

  const session = readStoredSession();
  if (!session || session.id !== sessionId) return;

  session.results[itemId] = result;
  if ("skipped" in result) {
    if (!session.deferredItemIds.includes(itemId)) {
      session.deferredItemIds.push(itemId);
    }
  }

  writeStoredSession(session);
}

/**
 * Procedure (not implemented):
 * Finalise session, compute SessionSummary, update progress stats and streak.
 */
export async function completeSession(sessionId: string): Promise<SessionSummary> {
  maybeFail();
  const { min, max } = getDevDelay(800, 1200);
  await delay(min, max);

  const session = readStoredSession();
  if (session && session.id === sessionId) {
    session.completedAt = new Date().toISOString();
    writeStoredSession(session);
    clearStoredSession();
  }

  const summary = SESSION_SUMMARIES[0];
  return { ...summary, sessionId };
}

/** Return resumable in-progress session from sessionStorage, if any. */
export async function getResumableSession(): Promise<PracticeSession | null> {
  maybeFail();
  const { min, max } = getDevDelay(100, 300);
  await delay(min, max);

  const session = readStoredSession();
  if (session && !session.completedAt) {
    return session;
  }
  return null;
}
