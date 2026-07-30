import type { ConversationSession } from "@/lib/types";

const PREFIX = "tonari:conv:";

function writeLocal(session: ConversationSession): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(`${PREFIX}${session.id}`, JSON.stringify(session));
  } catch (err) {
    console.warn("[tonari:storage] persist session failed:", err);
  }
}

async function writeServer(session: ConversationSession): Promise<void> {
  try {
    const res = await fetch(`/api/conversation/${session.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(session),
    });
    if (!res.ok) {
      console.warn("[tonari:storage] server persist failed:", res.status);
    }
  } catch (err) {
    console.warn("[tonari:storage] server persist failed:", err);
  }
}

export async function persistConversationSession(
  session: ConversationSession,
): Promise<void> {
  writeLocal(session);
  await writeServer(session);
}

export function loadConversationSession(
  sessionId: string,
): ConversationSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(`${PREFIX}${sessionId}`);
    if (!raw) return null;
    return JSON.parse(raw) as ConversationSession;
  } catch {
    return null;
  }
}

export async function fetchConversationSession(
  sessionId: string,
): Promise<ConversationSession | null> {
  const local = loadConversationSession(sessionId);
  if (local) return local;

  try {
    const res = await fetch(`/api/conversation/${sessionId}`);
    if (!res.ok) return null;
    const session = (await res.json()) as ConversationSession;
    writeLocal(session);
    return session;
  } catch {
    return null;
  }
}

export function clearConversationSession(sessionId: string): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(`${PREFIX}${sessionId}`);
  } catch {
    /* ignore */
  }
}
