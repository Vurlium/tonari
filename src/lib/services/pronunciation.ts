import {
  findUtteranceResult,
  getPhonemeGroupBySlug,
  MASTERY_PROFILE,
  toPronunciationReport,
} from "@/lib/fixtures";
import type {
  PhonemeGroup,
  PhonemeMastery,
  PronunciationReport,
  UtteranceInput,
} from "@/lib/types";
import { delay, getDevDelay, maybeFail } from "./_mock";
import { getProfile } from "./profile";

/**
 * Procedure (not implemented):
 * 1. Capture audio client-side as webm/opus via MediaRecorder; downsample to 16 kHz mono PCM.
 * 2. Resolve the reference variety: input.targetAccent, else the profile's targetAccent.
 * 3. Look up the target text's phoneme sequence in the lexicon *for that variety*, not a
 *    single General American canon. The sequences genuinely differ and scoring the wrong
 *    one produces false negatives:
 *      - non-rhotic targets (uk, au) drop /r/ with no following vowel, so "car" is /kɑː/;
 *        scoring it as /kɑɹ/ penalises a correct British production
 *      - the BATH set is /ɑː/ in uk/au and /æ/ in us/ca
 *      - NURSE is /ɜː/ in uk/au and rhotic /ɝ/ in us/ca
 *      - /t/ flapping is expected in us/ca and marked in uk
 *    See lib/accents.ts variantNotesJa for the learner-facing version of this list.
 * 4. Upload to the scoring endpoint with target text and reference accent attached.
 * 5. Server runs ASR, then forced alignment against the variety's expected sequence.
 * 6. For each aligned phoneme compute Goodness of Pronunciation with per-phoneme,
 *    per-variety calibration (a GA-calibrated model over-penalises non-rhotic speech).
 * 7. When best competing phoneme is a known L1 substitution (θ→s, ɹ→ɾ, v→b, f→h),
 *    record as producedAs and derive producedKatakanaised. Do NOT flag cross-variety
 *    differences as errors — if the learner produced a valid realisation in another
 *    native variety, score it as correct and surface it as a consistency note instead.
 * 8. Extract prosody: syllable boundaries, duration, energy, F0; detect rhythm issues.
 * 9. Aggregate word scores from phoneme scores; aggregate clarity weighted by
 *    information content.
 * 10. Persist report with referenceAccent and update PhonemeMastery via EWMA.
 *     Mastery must be keyed by (phonemeGroup, accent) so switching target variety
 *     does not corrupt history — or history must be invalidated on switch.
 * 11. Feed updated weak profile into srs.nextReviewItems().
 */
export async function analyzeUtterance(
  input: UtteranceInput,
): Promise<PronunciationReport> {
  maybeFail();
  const { min, max } = getDevDelay(1200, 1800);
  await delay(min, max);

  const referenceAccent =
    input.targetAccent ?? (await getProfile()).targetAccent;

  const result = findUtteranceResult(input.targetText);
  const report = toPronunciationReport(result);
  return {
    ...report,
    targetText: input.targetText,
    userAudioUrl: input.audio ? URL.createObjectURL(input.audio) : report.userAudioUrl,
    createdAt: new Date().toISOString(),
    referenceAccent,
  };
}

/**
 * Procedure (not implemented):
 * Aggregate PhonemeMastery from stored pronunciation reports using EWMA per phoneme group.
 */
export async function getMastery(): Promise<PhonemeMastery[]> {
  maybeFail();
  const { min, max } = getDevDelay();
  await delay(min, max);
  return MASTERY_PROFILE;
}

/**
 * Procedure (not implemented):
 * Fetch phoneme group content (articulation, minimal pairs, examples) from CMS or static seed.
 */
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

/**
 * Procedure (not implemented):
 * 1. Pick minimal sentence set whose phoneme coverage spans all 18 groups (offline set-cover).
 * 2. Score each rep via analyzeUtterance.
 * 3. Produce provisional mastery profile with wide confidence intervals flagged as 暫定 in UI.
 */
export async function runDiagnostic(
  reps: UtteranceInput[],
): Promise<PhonemeMastery[]> {
  maybeFail();
  const { min, max } = getDevDelay(1500, 2500);
  await delay(min, max);

  void reps;
  return MASTERY_PROFILE.map((m) => ({
    ...m,
    status: m.score === null ? ("untested" as const) : m.score < 50 ? ("weak" as const) : ("practicing" as const),
  }));
}
