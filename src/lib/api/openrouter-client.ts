import type { ConversationTurn, NaturalnessReport, Register } from "@/lib/types";
import type { Level } from "@/lib/levels";
import { NoSpeechError, NonEnglishSpeechError } from "@/lib/speech/validate-transcript";

const DEBUG =
  typeof process !== "undefined" &&
  process.env.NODE_ENV === "development";

function clientLog(message: string, data?: Record<string, unknown>): void {
  if (!DEBUG) return;
  console.log(`[tonari:api-client] ${message}`, data ?? "");
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  clientLog(`POST ${path}`, { body });
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    clientLog(`POST ${path} failed`, { status: res.status, data });
    throw new Error(
      (data as { error?: string }).error ?? `Request failed (${res.status})`,
    );
  }
  clientLog(`POST ${path} ok`, { keys: Object.keys(data as object) });
  return data as T;
}

export async function fetchNaturalnessReport(
  text: string,
  context: {
    level?: Level;
    scenarioSlug?: string;
    expectedRegister: Register;
    recentTurns?: ConversationTurn[];
  },
): Promise<NaturalnessReport> {
  return postJson<NaturalnessReport>("/api/openrouter/naturalness", {
    text,
    ...context,
  });
}

export async function fetchPartnerOpening(input: {
  level?: Level;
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
}): Promise<{ text: string; translationJa: string }> {
  return postJson("/api/openrouter/chat", { action: "opening", ...input });
}

export async function fetchPartnerReply(input: {
  level?: Level;
  persona?: {
    name: string;
    city: string;
    personalityJa: string;
    registerDefault: string;
    accent?: string;
    speed?: number;
    patience?: number;
  };
  turns: ConversationTurn[];
  userText: string;
  userIntentJa?: string;
  topic?: string;
  scenarioSlug?: string;
}): Promise<{ text: string; translationJa: string }> {
  return postJson("/api/openrouter/chat", { action: "reply", ...input });
}

export async function fetchPartnerNudge(input: {
  level?: Level;
  nudgeTier: number;
  persona?: {
    name: string;
    city: string;
    personalityJa: string;
    registerDefault: string;
    accent?: string;
    speed?: number;
    patience?: number;
  };
  turns: ConversationTurn[];
  topic?: string;
  scenarioSlug?: string;
}): Promise<{ text: string; translationJa: string }> {
  return postJson("/api/openrouter/chat", { action: "nudge", ...input });
}

export async function fetchConversationHints(input: {
  level?: Level;
  turns: ConversationTurn[];
  topic?: string;
  scenarioSlug?: string;
}): Promise<string[]> {
  const data = await postJson<{ hints: string[] }>("/api/openrouter/chat", {
    action: "hints",
    ...input,
  });
  return data.hints;
}

export async function inferUserTranscript(input: {
  level?: Level;
  turns: ConversationTurn[];
  userIntentJa?: string;
  topic?: string;
}): Promise<string> {
  const data = await postJson<{ transcript: string }>("/api/openrouter/chat", {
    action: "infer",
    ...input,
  });
  return data.transcript?.trim() ?? "";
}

export interface PlacementRating {
  band: Level;
  rangeScore: number;
  fluencyScore: number;
  complexityScore: number;
  reasonJa: string;
}

export async function fetchPlacementRating(input: {
  userText: string;
  placementPrompt: string;
  placementStep: number;
}): Promise<PlacementRating> {
  return postJson<PlacementRating>("/api/openrouter/chat", {
    action: "placement",
    ...input,
  });
}

/** Free STT via Groq Whisper (server proxy — key never sent to browser). */
export async function fetchTranscription(
  audio: Blob,
  language = "en",
): Promise<string> {
  const form = new FormData();
  const ext = audio.type.includes("wav")
    ? "wav"
    : audio.type.includes("mp4")
      ? "m4a"
      : "webm";
  form.append("file", audio, `recording.${ext}`);
  form.append("language", language);

  clientLog("POST /api/transcribe", {
    bytes: audio.size,
    type: audio.type,
    language,
  });

  const res = await fetch("/api/transcribe", {
    method: "POST",
    body: form,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    clientLog("POST /api/transcribe failed", { status: res.status, data });
    const code = (data as { code?: string }).code;
    if (res.status === 422 || code === "no_speech") {
      throw new NoSpeechError(
        (data as { error?: string }).error ?? "No speech detected",
      );
    }
    if (code === "non_english") {
      throw new NonEnglishSpeechError(
        (data as { error?: string }).error ?? "Non-English speech detected",
      );
    }
    throw new Error(
      (data as { error?: string }).error ?? `Transcription failed (${res.status})`,
    );
  }
  const text = (data as { text?: string }).text?.trim() ?? "";
  clientLog("POST /api/transcribe ok", { text: text.slice(0, 80) });
  return text;
}
