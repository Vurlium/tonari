import {
  DEFAULT_NATURALNESS,
  TEXTBOOK_NATURALNESS,
} from "@/lib/fixtures";
import type {
  ConversationTurn,
  NaturalnessReport,
  Register,
} from "@/lib/types";
import { DEV_FLAGS } from "@/lib/config";
import { delay, getDevDelay, maybeFail } from "./_mock";

/**
 * Procedure (not implemented):
 * 1. Send utterance plus conversational context plus target register to an LLM with a
 *    rubric prompt scoring only naturalness — ignore pronunciation and grammatical correctness.
 * 2. Rubric sub-criteria: lexical choice, register fit, idiomaticity/collocation, length/directness.
 * 3. Detect textbook pattern via checklist: full forms, would like to in casual contexts,
 *    absent discourse markers, no fillers, over-explicit subjects, over-polite formulas.
 * 4. Generate 1–3 rewrites with Japanese reason and impact rating; keep user intent identical.
 * 5. Cache by hash of (text, register, scenario).
 * 6. Optionally cross-check rewrite frequency against a corpus.
 */
export async function evaluateNaturalness(
  text: string,
  context: {
    scenarioSlug?: string;
    expectedRegister: Register;
    recentTurns?: ConversationTurn[];
  },
): Promise<NaturalnessReport> {
  maybeFail();
  const { min, max } = getDevDelay(800, 1200);
  await delay(min, max);

  void context;

  if (DEV_FLAGS.forceLowNaturalness) {
    return TEXTBOOK_NATURALNESS;
  }

  const lower = text.toLowerCase();
  const isTextbook =
    lower.includes("purchase") ||
    lower.includes("would like to") ||
    lower.includes("i am fine thank you and you");

  if (isTextbook) {
    return {
      ...TEXTBOOK_NATURALNESS,
      expectedRegister: context.expectedRegister,
    };
  }

  return {
    ...DEFAULT_NATURALNESS,
    expectedRegister: context.expectedRegister,
    detectedRegister: context.expectedRegister,
  };
}
