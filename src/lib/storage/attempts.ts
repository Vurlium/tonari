import { MASTERY_PROFILE } from "@/lib/fixtures";
import type { PhonemeMastery, PronunciationReport, Score } from "@/lib/types";

const STORAGE_KEY = "tonari-pronunciation-attempts";
const EWMA_ALPHA = 0.35;
const MAX_ATTEMPTS = 500;

export interface StoredAttempt {
  id: string;
  targetText: string;
  clarity: Score;
  detail: Score;
  timestamp: string;
  phonemeScores: {
    groupSlug: string;
    ipa: string;
    score: Score;
    producedAs?: string;
  }[];
}

export interface ConfusionInsight {
  expectedIpa: string;
  producedIpa: string;
  groupSlug: string;
  count: number;
  messageJa: string;
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function readAttempts(): StoredAttempt[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as StoredAttempt[];
  } catch {
    return [];
  }
}

function writeAttempts(attempts: StoredAttempt[]): void {
  if (!isBrowser()) return;
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(attempts.slice(-MAX_ATTEMPTS)),
  );
}

export function recordAttempt(report: PronunciationReport): void {
  const attempt: StoredAttempt = {
    id: report.id,
    targetText: report.targetText,
    clarity: report.clarity,
    detail: report.detail ?? report.clarity,
    timestamp: report.createdAt,
    phonemeScores: report.words.flatMap((w) =>
      w.phonemes.map((p) => ({
        groupSlug: p.groupSlug,
        ipa: p.ipa,
        score: p.score,
        producedAs: p.producedAs,
      })),
    ),
  };

  const attempts = readAttempts();
  attempts.push(attempt);
  writeAttempts(attempts);
}

function masteryStatus(score: Score | null): PhonemeMastery["status"] {
  if (score === null) return "untested";
  if (score >= 85) return "mastered";
  if (score >= 65) return "practicing";
  return "weak";
}

export function computeMasteryFromAttempts(): PhonemeMastery[] {
  const attempts = readAttempts();
  const bySlug = new Map<
    string,
    {
      score: number | null;
      attempts: number;
      trend: { date: string; score: Score }[];
      last: string | null;
    }
  >();

  for (const seed of MASTERY_PROFILE) {
    bySlug.set(seed.slug, {
      score: null,
      attempts: 0,
      trend: [],
      last: null,
    });
  }

  for (const attempt of attempts) {
    const date = attempt.timestamp.slice(0, 10);
    const byGroup = new Map<string, number[]>();

    for (const ps of attempt.phonemeScores) {
      if (!byGroup.has(ps.groupSlug)) byGroup.set(ps.groupSlug, []);
      byGroup.get(ps.groupSlug)!.push(ps.score);
    }

    for (const [slug, scores] of byGroup) {
      const avg = Math.round(
        scores.reduce((a, b) => a + b, 0) / scores.length,
      );
      const entry = bySlug.get(slug) ?? {
        score: null,
        attempts: 0,
        trend: [],
        last: null,
      };

      entry.score =
        entry.score === null
          ? avg
          : Math.round(EWMA_ALPHA * avg + (1 - EWMA_ALPHA) * entry.score);
      entry.attempts += 1;
      entry.last = attempt.timestamp;
      entry.trend.push({ date, score: avg });
      bySlug.set(slug, entry);
    }
  }

  return MASTERY_PROFILE.map((seed) => {
    const computed = bySlug.get(seed.slug);
    if (!computed || computed.attempts === 0) {
      return { ...seed };
    }

    return {
      slug: seed.slug,
      score: computed.score,
      attempts: computed.attempts,
      lastPracticedAt: computed.last,
      trend: computed.trend.slice(-14),
      status: masteryStatus(computed.score),
    };
  });
}

export function getConfusionInsights(limit = 5): ConfusionInsight[] {
  const attempts = readAttempts();
  const pairs = new Map<string, ConfusionInsight>();

  for (const attempt of attempts) {
    for (const ps of attempt.phonemeScores) {
      if (!ps.producedAs) continue;
      const key = `${ps.ipa}->${ps.producedAs}`;
      const existing = pairs.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        pairs.set(key, {
          expectedIpa: ps.ipa,
          producedIpa: ps.producedAs,
          groupSlug: ps.groupSlug,
          count: 1,
          messageJa: `/${ps.ipa}/ を /${ps.producedAs}/ と発音しがちです`,
        });
      }
    }
  }

  return [...pairs.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function getAttemptHistory(): StoredAttempt[] {
  return readAttempts();
}

export function clearAttemptHistory(): void {
  if (!isBrowser()) return;
  localStorage.removeItem(STORAGE_KEY);
}
