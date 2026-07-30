import { fetchTranscription } from "@/lib/api/openrouter-client";
import {
  assertValidSpeechTranscript,
  isValidSpeechTranscript,
  looksLikeEnglish,
  normalizeTranscript,
  NoSpeechError,
  NonEnglishSpeechError,
} from "@/lib/speech/validate-transcript";

export type UtteranceTextSource =
  | "typed"
  | "stt"
  | "browser-stt"
  | "fallback";

export { NoSpeechError, NonEnglishSpeechError };

export interface ResolvedUtterance {
  text: string;
  source: UtteranceTextSource;
}

/**
 * Resolve what the learner said:
 * typed → Groq Whisper → browser SpeechRecognition → fallback.
 * Invalid / silence transcripts are rejected (throws NoSpeechError).
 */
export async function resolveUtteranceText(input: {
  audio: Blob | null;
  text?: string;
  browserTranscript?: string;
  fallbackText?: string;
  language?: string;
  /** When false, skip sending junk audio to Groq (e.g. silence detected locally). */
  allowStt?: boolean;
}): Promise<ResolvedUtterance> {
  const typed = input.text?.trim();
  if (typed) {
    return { text: assertValidSpeechTranscript(typed), source: "typed" };
  }

  const hasAudio = Boolean(input.audio && input.audio.size > 0);
  const allowStt = input.allowStt !== false;

  if (hasAudio && input.audio && allowStt) {
    try {
      const raw = await fetchTranscription(input.audio, input.language);
      const transcript = normalizeTranscript(raw);
      if (isValidSpeechTranscript(transcript)) {
        console.log("[tonari:speech] Groq STT:", transcript);
        return { text: transcript, source: "stt" };
      }
      if (transcript && !looksLikeEnglish(transcript)) {
        console.warn("[tonari:speech] Groq STT rejected (non-English):", raw);
        throw new NonEnglishSpeechError();
      }
      console.warn("[tonari:speech] Groq STT rejected (silence/junk):", raw);
    } catch (err) {
      if (err instanceof NonEnglishSpeechError) throw err;
      console.warn("[tonari:speech] Groq STT failed:", err);
    }
  }

  const browser = normalizeTranscript(input.browserTranscript ?? "");
  if (browser && isValidSpeechTranscript(browser)) {
    console.log("[tonari:speech] browser STT:", browser);
    return { text: browser, source: "browser-stt" };
  }

  const fallback = input.fallbackText?.trim();
  if (fallback && isValidSpeechTranscript(fallback)) {
    return { text: assertValidSpeechTranscript(fallback), source: "fallback" };
  }

  throw new NoSpeechError();
}
