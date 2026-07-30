import {
  DEFAULT_NATURALNESS,
  TEXTBOOK_NATURALNESS,
} from "@/lib/fixtures";
import { fetchNaturalnessReport } from "@/lib/api/openrouter-client";
import type { Level } from "@/lib/levels";
import type {
  ConversationTurn,
  NaturalnessReport,
  Register,
} from "@/lib/types";
import { DEV_FLAGS } from "@/lib/config";
import { delay, getDevDelay, maybeFail } from "./_mock";

export async function evaluateNaturalness(
  text: string,
  context: {
    level?: Level;
    scenarioSlug?: string;
    expectedRegister: Register;
    recentTurns?: ConversationTurn[];
  },
): Promise<NaturalnessReport> {
  maybeFail();

  if (DEV_FLAGS.forceLowNaturalness) {
    return TEXTBOOK_NATURALNESS;
  }

  try {
    const report = await fetchNaturalnessReport(text, context);
    return report;
  } catch (err) {
    console.warn("[tonari:naturalness] OpenRouter fallback:", err);
  }

  const { min, max } = getDevDelay(300, 500);
  await delay(min, max);

  const lower = text.toLowerCase();
  const isTextbook =
    lower.includes("purchase") ||
    lower.includes("would like to") ||
    lower.includes("i am fine thank you and you");

  if (isTextbook) {
    return {
      ...TEXTBOOK_NATURALNESS,
      expectedRegister: context.expectedRegister,
      cefrEstimate: context.level ?? "A2H",
    };
  }

  return {
    ...DEFAULT_NATURALNESS,
    expectedRegister: context.expectedRegister,
    detectedRegister: context.expectedRegister,
    cefrEstimate: context.level ?? "A2H",
  };
}
