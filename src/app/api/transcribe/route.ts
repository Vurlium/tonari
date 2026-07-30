import { NextResponse } from "next/server";
import { debugLog } from "@/lib/api/debug-log";
import { GroqSttError, isGroqSttEnabled, transcribeWithGroq } from "@/lib/api/groq";
import { GROQ_STT_MODEL } from "@/lib/api/server-config";
import { NoSpeechError, NonEnglishSpeechError } from "@/lib/speech/validate-transcript";

export const runtime = "nodejs";

function recordingFilename(mime: string, name?: string): string {
  if (name?.includes(".")) return name;
  if (mime.includes("wav")) return "recording.wav";
  if (mime.includes("mp4") || mime.includes("m4a")) return "recording.m4a";
  if (mime.includes("mpeg") || mime.includes("mp3")) return "recording.mp3";
  return "recording.webm";
}

/** Free STT via Groq Whisper (whisper-large-v3-turbo on free tier). */
export async function POST(request: Request) {
  if (!isGroqSttEnabled()) {
    return NextResponse.json(
      { error: "Groq STT not configured", code: "groq_disabled" },
      { status: 503 },
    );
  }

  try {
    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof Blob) || file.size === 0) {
      return NextResponse.json(
        { error: "Missing audio file", code: "missing_file" },
        { status: 400 },
      );
    }

    const language = String(form.get("language") ?? "en");
    const blob = file as Blob;
    const filename =
      file instanceof File
        ? file.name
        : String(form.get("filename") ?? recordingFilename(blob.type));

    debugLog("transcribe", "groq.upload", {
      bytes: blob.size,
      type: blob.type,
      filename,
      language,
    });

    const text = await transcribeWithGroq(blob, filename, language);

    return NextResponse.json({
      text,
      language,
      provider: "groq",
      model: GROQ_STT_MODEL,
    });
  } catch (err) {
    if (err instanceof NoSpeechError) {
      debugLog("transcribe", "groq.no-speech", {});
      return NextResponse.json(
        { error: err.messageJa, code: "no_speech" },
        { status: 422 },
      );
    }
    if (err instanceof NonEnglishSpeechError) {
      debugLog("transcribe", "groq.non-english", {});
      return NextResponse.json(
        { error: err.messageJa, code: "non_english" },
        { status: 422 },
      );
    }
    const message =
      err instanceof GroqSttError ? err.message : "Transcription failed";
    const status = err instanceof GroqSttError ? (err.status ?? 502) : 502;
    debugLog("transcribe", "groq.failed", { message, status });
    return NextResponse.json(
      { error: message, code: "stt_error" },
      { status },
    );
  }
}
