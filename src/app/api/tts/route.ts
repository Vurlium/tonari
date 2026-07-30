import { createHash } from "crypto";
import { NextResponse } from "next/server";
import {
  TTS_API_URL,
  TTS_TIMEOUT_MS,
  USE_LIVE_APIS,
} from "@/lib/api/server-config";

export const runtime = "nodejs";

/** In-memory cache — key includes voice when provided for session consistency. */
const ttsCache = new Map<string, ArrayBuffer>();

function cacheKey(text: string, speed: number, voice?: string): string {
  return createHash("sha256")
    .update(`${text}|${speed}|${voice ?? ""}`)
    .digest("hex");
}

export async function GET(request: Request) {
  if (!USE_LIVE_APIS) {
    return NextResponse.json(
      { error: "Live APIs disabled", code: "live_disabled" },
      { status: 503 },
    );
  }

  const { searchParams } = new URL(request.url);
  const text = searchParams.get("text")?.trim();
  const speed = Number(searchParams.get("speed") ?? "1");
  const voice = searchParams.get("voice")?.trim() || undefined;

  if (!text) {
    return NextResponse.json({ error: "Missing text" }, { status: 400 });
  }

  const key = cacheKey(text, speed, voice);
  const cached = ttsCache.get(key);
  if (cached) {
    return new NextResponse(cached, {
      headers: {
        "Content-Type": "audio/wav",
        "Cache-Control": "public, max-age=86400, immutable",
        "X-TTS-Cache": "hit",
      },
    });
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TTS_TIMEOUT_MS);

    const body: { input: string; speed: number; voice?: string } = {
      input: text,
      speed,
    };
    if (voice) body.voice = voice;

    const res = await fetch(`${TTS_API_URL}/v1/audio/speech`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "TTS failed" }));
      return NextResponse.json(err, { status: res.status });
    }

    const audio = await res.arrayBuffer();
    ttsCache.set(key, audio);

    return new NextResponse(audio, {
      headers: {
        "Content-Type": "audio/wav",
        "Cache-Control": "public, max-age=86400, immutable",
        "X-TTS-Cache": "miss",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error && err.name === "AbortError"
        ? "TTS timed out"
        : "TTS request failed";
    return NextResponse.json({ error: message, code: "network" }, { status: 502 });
  }
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    input?: string;
    speed?: number;
    voice?: string;
  };
  const text = body.input?.trim();
  if (!text) {
    return NextResponse.json({ error: "Missing input" }, { status: 400 });
  }

  const url = new URL(request.url);
  url.searchParams.set("text", text);
  url.searchParams.set("speed", String(body.speed ?? 1));
  if (body.voice) url.searchParams.set("voice", body.voice);
  return GET(new Request(url.toString()));
}
