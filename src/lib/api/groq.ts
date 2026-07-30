import { debugLog } from "@/lib/api/debug-log";
import {
  isValidSpeechTranscript,
  looksLikeEnglish,
  normalizeTranscript,
  NoSpeechError,
  NonEnglishSpeechError,
} from "@/lib/speech/validate-transcript";
import {
  GROQ_API_KEY,
  GROQ_BASE_URL,
  GROQ_STT_MODEL,
  GROQ_TIMEOUT_MS,
  USE_GROQ_STT,
} from "@/lib/api/server-config";

/** Only Whisper models available on Groq's permanent free tier. */
const ALLOWED_FREE_STT_MODELS = new Set([
  "whisper-large-v3-turbo",
  "whisper-large-v3",
]);

export class GroqSttError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly body?: unknown,
  ) {
    super(message);
    this.name = "GroqSttError";
  }
}

export function isGroqSttEnabled(): boolean {
  return USE_GROQ_STT;
}

function assertFreeModel(model: string): void {
  if (!ALLOWED_FREE_STT_MODELS.has(model)) {
    throw new GroqSttError(
      `STT model "${model}" is not on Groq's free tier. Use whisper-large-v3-turbo.`,
      400,
    );
  }
}

/**
 * Transcribe audio via Groq's free-tier Whisper API (OpenAI-compatible multipart).
 */
export async function transcribeWithGroq(
  file: Blob,
  filename: string,
  language = "en",
): Promise<string> {
  if (!USE_GROQ_STT) {
    throw new GroqSttError("Groq STT is not configured", 503);
  }

  assertFreeModel(GROQ_STT_MODEL);

  debugLog("groq-stt", "request", {
    model: GROQ_STT_MODEL,
    bytes: file.size,
    type: file.type,
    language,
  });

  const form = new FormData();
  form.append("file", file, filename);
  form.append("model", GROQ_STT_MODEL);
  form.append("language", language);
  form.append("response_format", "json");
  form.append("temperature", "0");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GROQ_TIMEOUT_MS);

  try {
    const res = await fetch(`${GROQ_BASE_URL}/audio/transcriptions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: form,
      signal: controller.signal,
    });

    const body = await res.json().catch(() => ({}));

    if (!res.ok) {
      debugLog("groq-stt", "error", { status: res.status, body });
      throw new GroqSttError(
        (body as { error?: { message?: string } })?.error?.message ??
          "Groq transcription failed",
        res.status,
        body,
      );
    }

    const raw = normalizeTranscript((body as { text?: string }).text ?? "");
    if (isValidSpeechTranscript(raw)) {
      debugLog("groq-stt", "ok", { text: raw.slice(0, 120) });
      return raw;
    }
    if (raw && !looksLikeEnglish(raw)) {
      throw new NonEnglishSpeechError();
    }
    throw new NoSpeechError();
  } finally {
    clearTimeout(timer);
  }
}
