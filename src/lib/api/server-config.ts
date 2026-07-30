/** Server-only config for external pronunciation/TTS APIs. */
export const PRONUNCIATION_API_URL =
  process.env.PRONUNCIATION_API_URL ?? "http://31.59.138.209:8000";

export const TTS_API_URL =
  process.env.TTS_API_URL ?? "http://31.59.138.209:8001";

export const USE_LIVE_APIS = process.env.USE_LIVE_APIS !== "false";

export const EVALUATE_TIMEOUT_MS = 25_000;
export const TTS_TIMEOUT_MS = 90_000;

export const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY ?? "";
export const OPENROUTER_MODEL =
  process.env.OPENROUTER_MODEL ?? "openrouter/free";
/** Dedicated STT model (cheapest token-priced). Falls back to free audio chat model. */
export const OPENROUTER_STT_MODEL =
  process.env.OPENROUTER_STT_MODEL ?? "qwen/qwen3-asr-flash-2026-02-10";
/** Free-tier multimodal model used for audio transcription when STT quota is exhausted. */
export const OPENROUTER_STT_FREE_MODEL =
  process.env.OPENROUTER_STT_FREE_MODEL ??
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free";
export const OPENROUTER_BASE_URL =
  process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1";
export const OPENROUTER_TIMEOUT_MS = 60_000;
export const OPENROUTER_SITE_URL =
  process.env.OPENROUTER_SITE_URL ?? "http://localhost:3000";

export const USE_OPENROUTER =
  process.env.USE_OPENROUTER !== "false" &&
  USE_LIVE_APIS &&
  OPENROUTER_API_KEY.length > 0;

/** Groq Whisper — permanent free-tier STT (server-only). */
export const GROQ_API_KEY = process.env.GROQ_API_KEY ?? "";
export const GROQ_BASE_URL =
  process.env.GROQ_BASE_URL ?? "https://api.groq.com/openai/v1";
/** Must stay on Groq free-tier Whisper: whisper-large-v3-turbo | whisper-large-v3 */
export const GROQ_STT_MODEL =
  process.env.GROQ_STT_MODEL ?? "whisper-large-v3-turbo";
export const GROQ_TIMEOUT_MS = 30_000;
export const USE_GROQ_STT =
  process.env.USE_GROQ_STT !== "false" &&
  USE_LIVE_APIS &&
  GROQ_API_KEY.length > 0;
