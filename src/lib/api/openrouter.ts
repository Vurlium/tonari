import { debugLog } from "@/lib/api/debug-log";
import {
  OPENROUTER_API_KEY,
  OPENROUTER_BASE_URL,
  OPENROUTER_MODEL,
  OPENROUTER_SITE_URL,
  OPENROUTER_STT_FREE_MODEL,
  OPENROUTER_STT_MODEL,
  OPENROUTER_TIMEOUT_MS,
  USE_OPENROUTER,
} from "@/lib/api/server-config";

export class OpenRouterError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly body?: unknown,
  ) {
    super(message);
    this.name = "OpenRouterError";
  }
}

export function isOpenRouterEnabled(): boolean {
  return USE_OPENROUTER;
}

export function parseModelJson<T>(content: string): T {
  const trimmed = content.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)```$/i);
  const raw = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(raw) as T;
}

export type ChatContentPart =
  | { type: "text"; text: string }
  | { type: "input_audio"; input_audio: { data: string; format: string } };

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string | ChatContentPart[];
};

export async function chatCompletion(
  messages: ChatMessage[],
  options?: {
    json?: boolean;
    tag?: string;
    temperature?: number;
    model?: string;
  },
): Promise<string> {
  if (!USE_OPENROUTER) {
    throw new OpenRouterError("OpenRouter is not configured", 503);
  }

  const tag = options?.tag ?? "openrouter";
  const model = options?.model ?? OPENROUTER_MODEL;
  debugLog(tag, "request", {
    model,
    messages: messages.length,
    json: options?.json ?? false,
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), OPENROUTER_TIMEOUT_MS);

  try {
    const res = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": OPENROUTER_SITE_URL,
        "X-Title": "Tonari",
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: options?.temperature ?? 0.7,
        ...(options?.json
          ? { response_format: { type: "json_object" } }
          : {}),
      }),
      signal: controller.signal,
    });

    const body = await res.json().catch(() => ({}));

    if (!res.ok) {
      debugLog(tag, "error", { status: res.status, body });
      throw new OpenRouterError(
        (body as { error?: { message?: string } })?.error?.message ??
          "OpenRouter request failed",
        res.status,
        body,
      );
    }

    const content = (body as { choices?: { message?: { content?: string } }[] })
      ?.choices?.[0]?.message?.content;

    if (!content) {
      debugLog(tag, "empty response", { body });
      throw new OpenRouterError("Empty model response", res.status, body);
    }

    debugLog(tag, "response", {
      chars: content.length,
      preview: content.slice(0, 120),
    });

    return content;
  } finally {
    clearTimeout(timer);
  }
}

function mimeToSttFormat(mime: string, filename?: string): string {
  const lower = mime.toLowerCase();
  if (lower.includes("wav")) return "wav";
  if (lower.includes("webm")) return "webm";
  if (lower.includes("mp4") || lower.includes("m4a")) return "m4a";
  if (lower.includes("mpeg") || lower.includes("mp3")) return "mp3";
  if (lower.includes("ogg")) return "ogg";
  if (lower.includes("flac")) return "flac";
  const ext = filename?.split(".").pop()?.toLowerCase();
  if (ext && ["wav", "webm", "m4a", "mp3", "ogg", "flac", "aac"].includes(ext)) {
    return ext;
  }
  return "webm";
}

function normalizeTranscript(text: string): string {
  return text
    .trim()
    .replace(/^["'`]+|["'`]+$/g, "")
    .replace(/\s+/g, " ");
}

/**
 * Transcribe audio via OpenRouter.
 * 1. Dedicated /audio/transcriptions (best accuracy)
 * 2. Free multimodal chat model with input_audio (demo / zero-credit fallback)
 */
export async function transcribeAudio(
  audioBase64: string,
  format: string,
  options?: { language?: string; tag?: string },
): Promise<string> {
  if (!USE_OPENROUTER) {
    throw new OpenRouterError("OpenRouter is not configured", 503);
  }

  const tag = options?.tag ?? "stt";
  const language = options?.language ?? "en";

  async function dedicatedStt(model: string): Promise<string> {
    debugLog(tag, "transcribe.request", { model, format, language });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), OPENROUTER_TIMEOUT_MS);

    try {
      const res = await fetch(`${OPENROUTER_BASE_URL}/audio/transcriptions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": OPENROUTER_SITE_URL,
          "X-Title": "Tonari",
        },
        body: JSON.stringify({
          model,
          input_audio: { data: audioBase64, format },
          language,
          temperature: 0,
        }),
        signal: controller.signal,
      });

      const body = await res.json().catch(() => ({}));

      if (!res.ok) {
        debugLog(tag, "transcribe.error", { model, status: res.status, body });
        throw new OpenRouterError(
          (body as { error?: { message?: string } })?.error?.message ??
            "Transcription failed",
          res.status,
          body,
        );
      }

      const text = normalizeTranscript(
        (body as { text?: string }).text ?? "",
      );
      if (!text) {
        throw new OpenRouterError("Empty transcription", res.status, body);
      }

      debugLog(tag, "transcribe.ok", { model, text: text.slice(0, 120) });
      return text;
    } finally {
      clearTimeout(timer);
    }
  }

  async function freeChatStt(): Promise<string> {
    debugLog(tag, "transcribe.free-chat", {
      model: OPENROUTER_STT_FREE_MODEL,
      format,
    });

    const content = await chatCompletion(
      [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Transcribe the English speech in this audio. Reply with ONLY the spoken words, no quotes or commentary.",
            },
            {
              type: "input_audio",
              input_audio: { data: audioBase64, format },
            },
          ],
        },
      ],
      {
        tag: `${tag}-free`,
        temperature: 0,
        model: OPENROUTER_STT_FREE_MODEL,
      },
    );

    const text = normalizeTranscript(content);
    if (!text) {
      throw new OpenRouterError("Empty free-model transcription");
    }
    return text;
  }

  try {
    return await dedicatedStt(OPENROUTER_STT_MODEL);
  } catch (err) {
    const status = err instanceof OpenRouterError ? err.status : undefined;
    // Quota / billing — try free multimodal path
    if (status === 402 || status === 403 || status === 429) {
      debugLog(tag, "transcribe.fallback-free", { status });
      return freeChatStt();
    }
    throw err;
  }
}
