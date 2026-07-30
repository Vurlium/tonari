import { normalizeTargetText, ttsApiUrl } from "@/lib/api/phoneme-map";
import type { GopResult, ResolveResult } from "@/lib/api/types";
import { ensureWavFilename } from "@/lib/audio/toWav";
import type { Accent, AppError, PronunciationReport } from "@/lib/types";
import { adaptGopResult, isNoSpeechDetected } from "./adapters";

export class PronunciationApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public recoverable = true,
  ) {
    super(message);
    this.name = "PronunciationApiError";
  }

  toAppError(): AppError {
    const code =
      this.code === "no-speech-detected"
        ? "no-speech-detected"
        : this.code === "network"
          ? "network"
          : "unknown";
    return {
      code,
      messageJa: this.message,
      recoverable: this.recoverable,
    };
  }
}

export async function evaluateAudio(
  audio: Blob,
  targetText: string,
  filename = "recording.wav",
): Promise<GopResult> {
  const { blob, filename: wavName } = await ensureWavFilename(audio, filename);
  const word = normalizeTargetText(targetText);

  const form = new FormData();
  form.append("file", blob, wavName);
  form.append("word", word);

  const res = await fetch("/api/pronunciation/evaluate", {
    method: "POST",
    body: form,
  });

  const data = await res.json();

  if (!res.ok) {
    const code =
      data?.error?.code === "missing_target"
        ? "missing_target"
        : data?.error?.code === "unsupported_audio"
          ? "unsupported_audio"
          : data?.code ?? "network";
    throw new PronunciationApiError(
      data?.error?.message ?? data?.error ?? "発音評価に失敗しました",
      code,
    );
  }

  if (!data.ok) {
    throw new PronunciationApiError(
      data.error?.message ?? "発音評価に失敗しました",
      data.error?.code ?? "unknown",
    );
  }

  if (isNoSpeechDetected(data as GopResult)) {
    throw new PronunciationApiError(
      "音声が聞き取れませんでした。もう一度話してみてください。",
      "no-speech-detected",
    );
  }

  return data as GopResult;
}

export async function resolveWord(word: string): Promise<ResolveResult> {
  const res = await fetch("/api/pronunciation/resolve", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ word: normalizeTargetText(word) }),
  });

  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new PronunciationApiError(
      data?.error?.message ?? "発音記号の取得に失敗しました",
      data?.error?.code ?? "unknown",
    );
  }

  return data as ResolveResult;
}

export async function evaluateToReport(
  audio: Blob,
  targetText: string,
  referenceAccent: Accent,
  userAudioUrl?: string | null,
): Promise<PronunciationReport> {
  const gop = await evaluateAudio(audio, targetText);
  return adaptGopResult(gop, {
    targetText,
    referenceAccent,
    userAudioUrl,
    nativeAudioUrl: ttsApiUrl(targetText),
  });
}

export { normalizeTargetText };
