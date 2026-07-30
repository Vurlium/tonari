import { NextResponse } from "next/server";
import {
  EVALUATE_TIMEOUT_MS,
  PRONUNCIATION_API_URL,
  USE_LIVE_APIS,
} from "@/lib/api/server-config";
import type { DecodeResult, GopError } from "@/lib/api/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!USE_LIVE_APIS) {
    return NextResponse.json(
      { error: "Live APIs disabled", code: "live_disabled" },
      { status: 503 },
    );
  }

  try {
    const incoming = await request.formData();
    const file = incoming.get("file");

    if (!(file instanceof Blob)) {
      return NextResponse.json(
        { error: "Missing audio file", code: "missing_file" },
        { status: 400 },
      );
    }

    const body = new FormData();
    body.append("file", file, "recording.wav");

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), EVALUATE_TIMEOUT_MS);

    const res = await fetch(`${PRONUNCIATION_API_URL}/decode`, {
      method: "POST",
      body,
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));

    const data = (await res.json()) as DecodeResult | GopError;

    if (!res.ok || !("ok" in data) || !data.ok) {
      return NextResponse.json(
        "error" in data ? data : { error: { code: "upstream_error", message: "Decode failed" } },
        { status: res.ok ? 502 : res.status },
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: { code: "network", message: "Decode request failed" } },
      { status: 502 },
    );
  }
}
