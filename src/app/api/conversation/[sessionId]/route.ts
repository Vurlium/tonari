import { NextResponse } from "next/server";
import {
  getConversationSession,
  putConversationSession,
} from "@/lib/server/conversation-store";
import type { ConversationSession } from "@/lib/types";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ sessionId: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { sessionId } = await context.params;
  const session = getConversationSession(sessionId);
  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  return NextResponse.json(session);
}

export async function PUT(request: Request, context: RouteContext) {
  const { sessionId } = await context.params;
  let session: ConversationSession;
  try {
    session = (await request.json()) as ConversationSession;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (session.id !== sessionId) {
    return NextResponse.json({ error: "Session id mismatch" }, { status: 400 });
  }

  putConversationSession(session);
  return NextResponse.json({ ok: true });
}
