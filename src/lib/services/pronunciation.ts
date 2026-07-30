import {
  findUtteranceResult,
  getPhonemeGroupBySlug,
  MASTERY_PROFILE,
  toPronunciationReport,
} from "@/lib/fixtures";
import {
  evaluateToReport,
  PronunciationApiError,
  resolveWord,
} from "@/lib/api/client";
import { ttsApiUrl } from "@/lib/api/phoneme-map";
import type { ResolveResult } from "@/lib/api/types";
import { USE_LIVE_APIS } from "@/lib/config";
import {
  computeMasteryFromAttempts,
  recordAttempt,
} from "@/lib/storage/attempts";
import type {
  PhonemeGroup,
  PhonemeMastery,
  PronunciationReport,
  UtteranceInput,
} from "@/lib/types";
import { delay, getDevDelay, maybeFail } from "./_mock";
import { getProfile } from "./profile";

export { PronunciationApiError };

export async function analyzeUtterance(
  input: UtteranceInput,
): Promise<PronunciationReport> {
  maybeFail();

  const referenceAccent =
    input.targetAccent ?? (await getProfile()).targetAccent;

  const userAudioUrl =
    input.audio && input.audio.size > 0
      ? URL.createObjectURL(input.audio)
      : null;

  if (USE_LIVE_APIS && input.audio && input.audio.size > 0) {
    try {
      const report = await evaluateToReport(
        input.audio,
        input.targetText,
        referenceAccent,
        userAudioUrl,
      );
      recordAttempt(report);
      return report;
    } catch (err) {
      if (err instanceof PronunciationApiError) {
        throw err;
      }
      // Fall through to fixture on unexpected errors
    }
  }

  const { min, max } = getDevDelay(1200, 1800);
  await delay(min, max);

  const result = findUtteranceResult(input.targetText);
  const report = toPronunciationReport(result);
  return {
    ...report,
    targetText: input.targetText,
    userAudioUrl: userAudioUrl ?? report.userAudioUrl,
    createdAt: new Date().toISOString(),
    referenceAccent,
  };
}

export async function resolvePronunciation(
  word: string,
): Promise<ResolveResult> {
  if (USE_LIVE_APIS) {
    return resolveWord(word);
  }

  maybeFail();
  const { min, max } = getDevDelay(300, 600);
  await delay(min, max);

  return {
    ok: true,
    mode: "resolve",
    target: {
      word,
      arpabet: word.toUpperCase(),
      ipa: `/${word}/`,
      resolved_words: [{ text: word, arpabet: word.toUpperCase(), ipa: `/${word}/` }],
    },
  };
}

export function getNativeAudioUrl(text: string, speed = 1.0): string {
  return ttsApiUrl(text, speed);
}

export async function getMastery(): Promise<PhonemeMastery[]> {
  maybeFail();
  const { min, max } = getDevDelay();
  await delay(min, max);

  if (typeof window !== "undefined") {
    const computed = computeMasteryFromAttempts();
    if (computed.some((m) => m.attempts > 0)) {
      return computed;
    }
  }

  return MASTERY_PROFILE;
}

export async function getPhonemeGroup(slug: string): Promise<PhonemeGroup> {
  maybeFail();
  const { min, max } = getDevDelay(300, 600);
  await delay(min, max);

  const group = getPhonemeGroupBySlug(slug);
  if (!group) {
    throw new Error(`Phoneme group not found: ${slug}`);
  }
  return group;
}

export async function runDiagnostic(
  reps: UtteranceInput[],
): Promise<PhonemeMastery[]> {
  maybeFail();
  const { min, max } = getDevDelay(1500, 2500);
  await delay(min, max);

  for (const rep of reps) {
    if (rep.audio) {
      try {
        await analyzeUtterance(rep);
      } catch {
        // continue with remaining reps
      }
    }
  }

  return getMastery();
}
