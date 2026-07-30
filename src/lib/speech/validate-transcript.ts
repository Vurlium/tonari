/** Strip and collapse whitespace for STT output. */
export function normalizeTranscript(text: string): string {
  return text
    .trim()
    .replace(/[\u00B7\u2022\u2219]/g, "") // middle dots / bullets
    .replace(/\s+/g, " ")
    .trim();
}

/** Whisper / browser STT junk on silence or noise-only clips. */
const SILENCE_HALLUCINATIONS = new Set([
  ".",
  "..",
  "...",
  "you",
  "the",
  "a",
  "i",
  "oh",
  "um",
  "uh",
  "hmm",
  "hi",
  "hey",
  "hello",
  "hello hello",
  "hello, hello",
  "hello.",
  "hello, hello.",
  "thank you",
  "thanks",
  "thanks for watching",
  "subtitle by",
  "please subscribe",
  "bye",
  "goodbye",
]);

const CJK_PATTERN = /[\u3040-\u309F\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/;

/** Reject Japanese / CJK script — Whisper forced to `en` often garbles this into fake English. */
export function looksLikeEnglish(text: string): boolean {
  const normalized = normalizeTranscript(text);
  if (!normalized) return false;
  if (CJK_PATTERN.test(normalized)) return false;

  const letters = normalized.match(/[a-zA-Z]/g) ?? [];
  const other = normalized.replace(/[a-zA-Z\s.,!?'"-]/g, "");
  if (letters.length < 2) return false;
  if (other.length > 0) return false;

  return true;
}

/**
 * True when the transcript looks like real spoken English (not silence artifacts).
 */
export function isValidSpeechTranscript(text: string): boolean {
  const normalized = normalizeTranscript(text);
  if (!normalized) return false;

  if (!looksLikeEnglish(normalized)) return false;

  const lower = normalized.toLowerCase().replace(/[.!?,…]+$/g, "").trim();
  if (SILENCE_HALLUCINATIONS.has(lower)) return false;

  // Reject punctuation-only leftovers
  if (/^[^a-zA-Z0-9]+$/.test(normalized)) return false;

  return true;
}

export class NoSpeechError extends Error {
  readonly code = "no-speech-detected" as const;
  readonly messageJa =
    "音声が聞き取れませんでした。もう一度はっきり話してください。";
  readonly recoverable = true;

  constructor(message = "No speech detected") {
    super(message);
    this.name = "NoSpeechError";
  }
}

export class NonEnglishSpeechError extends Error {
  readonly code = "non-english-speech" as const;
  readonly messageJa = "英語で話してください。";
  readonly recoverable = true;

  constructor(message = "Non-English speech detected") {
    super(message);
    this.name = "NonEnglishSpeechError";
  }
}

export function assertValidSpeechTranscript(text: string): string {
  const normalized = normalizeTranscript(text);
  if (!normalized) {
    throw new NoSpeechError();
  }
  if (CJK_PATTERN.test(normalized) || !looksLikeEnglish(normalized)) {
    throw new NonEnglishSpeechError();
  }
  if (!isValidSpeechTranscript(normalized)) {
    throw new NoSpeechError();
  }
  return normalized;
}
