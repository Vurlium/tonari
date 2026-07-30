import { NextResponse } from "next/server";
import {
  EVALUATE_TIMEOUT_MS,
  PRONUNCIATION_API_URL,
  USE_LIVE_APIS,
} from "@/lib/api/server-config";
import type { GopResponse } from "@/lib/api/types";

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
    const word = incoming.get("word");

    if (!(file instanceof Blob)) {
      return NextResponse.json(
        { error: "Missing audio file", code: "missing_file" },
        { status: 400 },
      );
    }

    if (typeof word !== "string" || !word.trim()) {
      return NextResponse.json(
        { error: "Missing target word", code: "missing_target" },
        { status: 400 },
      );
    }

    const body = new FormData();
    body.append("file", file, "recording.wav");
    body.append("word", word.trim());

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), EVALUATE_TIMEOUT_MS);

    const res = await fetch(`${PRONUNCIATION_API_URL}/evaluate`, {
      method: "POST",
      body,
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));

    const data = (await res.json()) as GopResponse | { detail?: unknown };

    if (!res.ok) {
      const err =
        "error" in data && data.error
          ? data
          : { error: { code: "upstream_error", message: "Evaluation failed" } };
      return NextResponse.json(err, { status: res.status });
    }

    return NextResponse.json(data);
  } catch (err) {
    const message =
      err instanceof Error && err.name === "AbortError"
        ? "Evaluation timed out"
        : "Evaluation request failed";
    return NextResponse.json({ error: message, code: "network" }, { status: 502 });
  }
}
