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
  normalizeLevel,
  partnerPromptConstraints,
  type Level,
} from "@/lib/levels";
import type { ConversationTurn } from "@/lib/types";

export const runtime = "nodejs";

type ChatAction = "opening" | "reply" | "hints" | "infer" | "placement" | "nudge";

interface ChatPayload {
  action: ChatAction;
  level?: Level | string;
  persona?: {
    name: string;
    city: string;
    personalityJa: string;
    registerDefault: string;
    accent?: string;
    speed?: number;
    patience?: number;
  };
  topic?: string;
  scenarioSlug?: string;
  situationEn?: string;
  turns?: ConversationTurn[];
  userText?: string;
  userIntentJa?: string;
  placementPrompt?: string;
  placementStep?: number;
  nudgeTier?: number;
}

interface ReplyJson {
  text: string;
  translationJa: string;
}

interface HintsJson {
  hints: string[];
}

interface InferJson {
  transcript: string;
}

interface PlacementJson {
  band: Level;
  rangeScore: number;
  fluencyScore: number;
  complexityScore: number;
  reasonJa: string;
}

function turnsToContext(turns: ConversationTurn[] = []): string {
  return turns
    .slice(-10)
    .map((t) => `${t.speaker === "partner" ? "Partner" : "User"}: ${t.text}`)
    .join("\n");
}

function resolveLevel(payload: ChatPayload): Level {
  return normalizeLevel(payload.level ?? "A2H");
}

function personaStyleBlock(persona: ChatPayload["persona"]): string {
  if (!persona) return "";
  const speed = persona.speed ?? 3;
  const patience = persona.patience ?? 3;
  const speedHint =
    speed >= 4
      ? "Speak quickly in text: short sentences, contractions, casual fillers."
      : speed <= 2
        ? "Speak slowly and clearly: simpler words, full forms, patient tone."
        : "Natural conversational pace.";
  const patienceHint =
    patience <= 2
      ? "You are slightly impatient — steer to the point, don't over-explain."
      : patience >= 4
        ? "You are patient and encouraging — give the learner room."
        : "Balanced patience.";
  const accentHint = persona.accent
    ? `Use ${persona.accent} English vocabulary/spelling in your word choices (text only — audio accent is not available).`
    : "";
  return [speedHint, patienceHint, accentHint].filter(Boolean).join("\n");
}

export async function POST(request: Request) {
  if (!isOpenRouterEnabled()) {
    return NextResponse.json(
      { error: "OpenRouter not configured", code: "openrouter_disabled" },
      { status: 503 },
    );
  }

  let payload: ChatPayload;
  try {
    payload = (await request.json()) as ChatPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const level = resolveLevel(payload);

  debugLog("chat", payload.action, {
    persona: payload.persona?.name,
    topic: payload.topic,
    level,
    turns: payload.turns?.length ?? 0,
  });

  try {
    if (payload.action === "opening") {
      const constraints = partnerPromptConstraints(level);
      const style = personaStyleBlock(payload.persona);
      const raw = await chatCompletion(
        [
          {
            role: "system",
            content: `You are an English conversation partner for a Japanese learner using the Tonari app.
Stay in character. Use natural spoken English adapted to the learner's level.
${style}
${constraints}
Return ONLY JSON: {"text": string, "translationJa": string (Japanese translation)}`,
          },
          {
            role: "user",
            content: `Start a conversation.
Partner: ${payload.persona?.name ?? "Emma"} from ${payload.persona?.city ?? "Portland"}
Personality: ${payload.persona?.personalityJa ?? "friendly barista"}
Topic: ${payload.topic ?? "free talk"}
Scenario: ${payload.scenarioSlug ?? "casual chat"}
Situation: ${payload.situationEn ?? "coffee shop"}
Learner level: ${LEVELS[level].cefrJ} (${LEVELS[level].nicknameJa})`,
          },
        ],
        { json: true, tag: "chat-opening", temperature: 0.8 },
      );
      return NextResponse.json(parseModelJson<ReplyJson>(raw));
    }

    if (payload.action === "reply") {
      const userText = payload.userText?.trim();
      if (!userText) {
        return NextResponse.json({ error: "Missing userText" }, { status: 400 });
      }

      const constraints = partnerPromptConstraints(level);
      const style = personaStyleBlock(payload.persona);
      const raw = await chatCompletion(
        [
          {
            role: "system",
            content: `You are ${payload.persona?.name ?? "Emma"}, an English conversation partner for a Japanese learner.
Reply naturally. Stay on topic. Do not lecture about English.
${style}
${constraints}
Return ONLY JSON: {"text": string, "translationJa": string}`,
          },
          {
            role: "user",
            content: `Conversation so far:
${turnsToContext(payload.turns)}

The learner just said: "${userText}"
${payload.userIntentJa ? `Their intent (Japanese note): ${payload.userIntentJa}` : ""}
Learner level: ${LEVELS[level].cefrJ}
Respond as the partner.`,
          },
        ],
        { json: true, tag: "chat-reply", temperature: 0.75 },
      );
      return NextResponse.json(parseModelJson<ReplyJson>(raw));
    }

    if (payload.action === "nudge") {
      const tier = payload.nudgeTier ?? 2;
      const style = personaStyleBlock(payload.persona);
      const tierInstruction =
        tier >= 3
          ? `The learner has been silent a long time. Briefly answer your own last question OR gently change topic, then hand the floor back with a simple question. One or two short sentences max.`
          : `The learner has been quiet. Rephrase your last question more simply, or offer an either/or choice. One short sentence. Do not scold.`;

      const raw = await chatCompletion(
        [
          {
            role: "system",
            content: `You are ${payload.persona?.name ?? "Emma"}, a conversation partner. The learner hasn't responded yet.
${style}
${tierInstruction}
Stay in character. Do not lecture about English.
Return ONLY JSON: {"text": string, "translationJa": string}`,
          },
          {
            role: "user",
            content: `Conversation:
${turnsToContext(payload.turns)}
Topic: ${payload.topic ?? "free talk"}
Learner level: ${LEVELS[level].cefrJ}
Generate a gentle nudge (tier ${tier}).`,
          },
        ],
        { json: true, tag: "chat-nudge", temperature: 0.7 },
      );
      return NextResponse.json(parseModelJson<ReplyJson>(raw));
    }

    if (payload.action === "hints") {
      const tuning = LEVELS[level].tuning;
      const raw = await chatCompletion(
        [
          {
            role: "system",
            content: `Suggest 3 short English phrases a Japanese learner could say next.
Progression: safe/basic → natural → native-casual. Same intent, increasing naturalness.
Target learner level: ${LEVELS[level].cefrJ}. Phrases should be achievable at this level.
Return ONLY JSON: {"hints": [string, string, string]}`,
          },
          {
            role: "user",
            content: `Conversation:
${turnsToContext(payload.turns)}
Scenario: ${payload.scenarioSlug ?? payload.topic ?? "conversation"}
Hint complexity: ${tuning.partnerVocabHint}`,
          },
        ],
        { json: true, tag: "chat-hints", temperature: 0.6 },
      );
      const parsed = parseModelJson<HintsJson>(raw);
      return NextResponse.json({ hints: parsed.hints?.slice(0, 3) ?? [] });
    }

    if (payload.action === "infer") {
      const raw = await chatCompletion(
        [
          {
            role: "system",
            content: `The learner spoke aloud but we have no transcript (no STT).
Guess ONE short casual English sentence they likely tried to say, matching the conversation context.
Target level: ${LEVELS[level].cefrJ}.
Return ONLY JSON: {"transcript": string}`,
          },
          {
            role: "user",
            content: `Conversation:
${turnsToContext(payload.turns)}
${payload.userIntentJa ? `Intent hint (Japanese): ${payload.userIntentJa}` : ""}
${payload.topic ? `Topic: ${payload.topic}` : ""}`,
          },
        ],
        { json: true, tag: "chat-infer", temperature: 0.5 },
      );
      return NextResponse.json(parseModelJson<InferJson>(raw));
    }

    if (payload.action === "placement") {
      const userText = payload.userText?.trim();
      if (!userText) {
        return NextResponse.json({ error: "Missing userText" }, { status: 400 });
      }

      const bandList = LEVEL_ORDER.join("|");
      const raw = await chatCompletion(
        [
          {
            role: "system",
            content: `You rate spoken English for a Japanese learner placement test.
Ignore pronunciation/accent. Focus on: vocabulary range, sentence complexity, fluency markers, interaction ability.
Return ONLY JSON:
{
  "band": "${bandList}" (one of these exact ids),
  "rangeScore": 0-100,
  "fluencyScore": 0-100,
  "complexityScore": 0-100,
  "reasonJa": string (Japanese, one sentence explaining the band)
}
Bands: A1=words only, A2L=set phrases, A2H=half gets through, B1L=gets point across, B1H=keeps conversation going, B2=work-ready, C1=fluent`,
          },
          {
            role: "user",
            content: `Placement step ${payload.placementStep ?? 1}/5
Prompt given: ${payload.placementPrompt ?? "(none)"}
Learner said: "${userText}"`,
          },
        ],
        { json: true, tag: "chat-placement", temperature: 0.3 },
      );
      const parsed = parseModelJson<PlacementJson>(raw);
      const band = normalizeLevel(parsed.band);
      return NextResponse.json({ ...parsed, band });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    const message =
      err instanceof OpenRouterError ? err.message : "Chat request failed";
    debugLog("chat", "failed", { action: payload.action, message });
    return NextResponse.json(
      { error: message, code: "openrouter_error" },
      { status: err instanceof OpenRouterError ? (err.status ?? 502) : 502 },
    );
  }
}
