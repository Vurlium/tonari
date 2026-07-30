import type { ConversationSession } from "@/lib/types";

const TTL_MS = 24 * 60 * 60 * 1000;

interface StoreEntry {
  session: ConversationSession;
  updatedAt: number;
}

const sessions = new Map<string, StoreEntry>();

function pruneExpired(): void {
  const now = Date.now();
  for (const [id, entry] of sessions) {
    if (now - entry.updatedAt > TTL_MS) {
      sessions.delete(id);
    }
  }
}

export function putConversationSession(session: ConversationSession): void {
  pruneExpired();
  sessions.set(session.id, { session, updatedAt: Date.now() });
}

export function getConversationSession(
  sessionId: string,
): ConversationSession | null {
  pruneExpired();
  const entry = sessions.get(sessionId);
  if (!entry) return null;
  if (Date.now() - entry.updatedAt > TTL_MS) {
    sessions.delete(sessionId);
    return null;
  }
  return entry.session;
}
