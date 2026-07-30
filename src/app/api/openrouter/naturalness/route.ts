import { NextResponse } from "next/server";
import { debugLog } from "@/lib/api/debug-log";
import {
  chatCompletion,
  isOpenRouterEnabled,
  OpenRouterError,
  parseModelJson,
} from "@/lib/api/openrouter";
import {
  LEVELS,
  LEVEL_ORDER,
  nextLevel,
  normalizeLevel,
  type Level,
} from "@/lib/levels";
import type { ConversationTurn, NaturalnessReport, Register } from "@/lib/types";

export const runtime = "nodejs";

interface NaturalnessPayload {
  text: string;
  level?: Level | string;
  scenarioSlug?: string;
  expectedRegister: Register;
  recentTurns?: ConversationTurn[];
}

interface ModelNaturalness {
  naturalness: number;
  cefrEstimate: Level | string;
  isTextbook: boolean;
  detectedRegister: Register;
  rewrites: Array<{
    original: string;
    natural: string;
    reasonJa: string;
    register: Register;
    impact: "high" | "medium" | "low";
  }>;
}

function clampScore(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

export async function POST(request: Request) {
  if (!isOpenRouterEnabled()) {
    return NextResponse.json(
      { error: "OpenRouter not configured", code: "openrouter_disabled" },
      { status: 503 },
    );
  }

  let payload: NaturalnessPayload;
  try {
    payload = (await request.json()) as NaturalnessPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const text = payload.text?.trim();
  if (!text) {
    return NextResponse.json({ error: "Missing text" }, { status: 400 });
  }

  const level = normalizeLevel(payload.level ?? "A2H");
  const levelMeta = LEVELS[level];
  const targetUp = nextLevel(level);

  debugLog("naturalness", "evaluate", {
    text: text.slice(0, 80),
    register: payload.expectedRegister,
    level,
  });

  const contextLines =
    payload.recentTurns
      ?.slice(-6)
      .map((t) => `${t.speaker}: ${t.text}`)
      .join("\n") ?? "";

  try {
    const raw = await chatCompletion(
      [
        {
          role: "system",
          content: `You score English naturalness for Japanese learners practicing spoken English.
Ignore pronunciation and grammar mistakes. Focus on: word choice, register fit, idiomaticity, collocations, directness.

IMPORTANT: Return TWO scores:
- "naturalness": 0-100 relative to what is EXPECTED at the learner's assigned band (${levelMeta.cefrJ}). A simple but appropriate utterance at A1 should score 85+. Grade against their band, not native fluency.
- "cefrEstimate": absolute band demonstrated by this utterance (one of: ${LEVEL_ORDER.join(", ")})

Detect textbook English (would like to, purchase, I am fine thank you and you, overly formal in casual settings).

Rewrites should target ONE band above (${targetUp ?? level}), not native-level perfection.

Return ONLY valid JSON:
{
  "naturalness": 0-100,
  "cefrEstimate": "${LEVEL_ORDER.join("|")}",
  "isTextbook": boolean,
  "detectedRegister": "casual"|"polite"|"formal"|"slang",
  "rewrites": [{"original": string, "natural": string, "reasonJa": string (Japanese), "register": "casual"|"polite"|"formal"|"slang", "impact": "high"|"medium"|"low"}]
}
Provide 1-2 rewrites when naturalness < 80 or isTextbook is true. Keep user intent identical.`,
        },
        {
          role: "user",
          content: `Utterance: "${text}"
Learner assigned band: ${level} (${levelMeta.cefrJ} — ${levelMeta.nicknameJa})
Expected register: ${payload.expectedRegister}
Scenario: ${payload.scenarioSlug ?? "general conversation"}
Recent context:
${contextLines || "(none)"}`,
        },
      ],
      { json: true, tag: "naturalness", temperature: 0.3 },
    );

    const parsed = parseModelJson<ModelNaturalness>(raw);
    const report: NaturalnessReport = {
      naturalness: clampScore(parsed.naturalness),
      cefrEstimate: normalizeLevel(String(parsed.cefrEstimate ?? level)),
      isTextbook: Boolean(parsed.isTextbook),
      detectedRegister: parsed.detectedRegister ?? payload.expectedRegister,
      expectedRegister: payload.expectedRegister,
      rewrites: (parsed.rewrites ?? []).slice(0, 3).map((rw, i) => ({
        id: `rw-or-${Date.now()}-${i}`,
        original: rw.original || text,
        natural: rw.natural,
        reasonJa: rw.reasonJa,
        register: rw.register ?? payload.expectedRegister,
        impact: rw.impact ?? "medium",
      })),
    };

    debugLog("naturalness", "result", {
      score: report.naturalness,
      cefrEstimate: report.cefrEstimate,
      isTextbook: report.isTextbook,
      rewrites: report.rewrites.length,
    });

    return NextResponse.json(report);
  } catch (err) {
    const message =
      err instanceof OpenRouterError ? err.message : "Naturalness evaluation failed";
    debugLog("naturalness", "failed", { message });
    return NextResponse.json(
      { error: message, code: "openrouter_error" },
      { status: err instanceof OpenRouterError ? (err.status ?? 502) : 502 },
    );
  }
}
