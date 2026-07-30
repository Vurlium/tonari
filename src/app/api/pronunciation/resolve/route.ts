import { NextResponse } from "next/server";
import {
  EVALUATE_TIMEOUT_MS,
  PRONUNCIATION_API_URL,
  USE_LIVE_APIS,
} from "@/lib/api/server-config";
import type { GopError, ResolveResult } from "@/lib/api/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!USE_LIVE_APIS) {
    return NextResponse.json(
      { error: "Live APIs disabled", code: "live_disabled" },
      { status: 503 },
    );
  }

  try {
    const { word } = (await request.json()) as { word?: string };

    if (!word?.trim()) {
      return NextResponse.json(
        { error: "Missing word", code: "missing_word" },
        { status: 400 },
      );
    }

    const body = new URLSearchParams({ word: word.trim() });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), EVALUATE_TIMEOUT_MS);

    const res = await fetch(`${PRONUNCIATION_API_URL}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));

    const data = (await res.json()) as ResolveResult | GopError;

    if (!res.ok || !("ok" in data) || !data.ok) {
      return NextResponse.json(
        "error" in data ? data : { error: { code: "upstream_error", message: "Resolve failed" } },
        { status: res.ok ? 502 : res.status },
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: { code: "network", message: "Resolve request failed" } },
      { status: 502 },
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const word = searchParams.get("word");
  if (!word) {
    return NextResponse.json({ error: "Missing word" }, { status: 400 });
  }

  const fakeRequest = new Request(request.url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ word }),
  });
  return POST(fakeRequest);
}
