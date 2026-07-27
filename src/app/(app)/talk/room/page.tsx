"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SessionShell } from "@/components/layout/SessionShell";
import {
  ChatTurn,
  ChatComposer,
  LiveHintBar,
} from "@/components/conversation/ChatTurn";
import { ConversationTranslationToggle } from "@/components/conversation/ConversationTranslationToggle";
import { Button } from "@/components/ui/button";
import { useApp } from "@/providers/app-provider";
import { startSession, sendTurn } from "@/lib/services/conversation";
import { getPersona, CONVERSATION_HINTS, REPAIR_PHRASES } from "@/lib/fixtures";
import type { ConversationSession } from "@/lib/types";

function TalkRoomContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const personaId = searchParams.get("persona") ?? "emma";
  const topic = searchParams.get("topic") ?? "おまかせ";
  const minutes = Number(searchParams.get("minutes") ?? 5);

  const [session, setSession] = useState<ConversationSession | null>(null);
  const [hintsOpen, setHintsOpen] = useState(false);
  const [repairOpen, setRepairOpen] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const { profile } = useApp();
  const [showTranslation, setShowTranslation] = useState(
    profile.showTranslationsByDefault,
  );

  useEffect(() => {
    startSession({
      kind: "free-talk",
      personaId,
      topic,
      settings: {
        speed: 3,
        hints: "when-stuck",
        corrections: "silent",
        targetMinutes: minutes,
      },
    }).then(setSession);
  }, [personaId, topic, minutes]);

  useEffect(() => {
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const persona = getPersona(personaId);
  const remaining = Math.max(0, minutes * 60 - elapsed);

  const handleSend = async (blob: Blob, text?: string) => {
    if (!session) return;
    const result = await sendTurn(session.id, { audio: blob, text });
    setSession({
      ...session,
      turns: [...session.turns, result.userTurn, result.partnerTurn],
    });
    if (result.shouldEnd || remaining <= 0) {
      router.push(`/talk/review?sessionId=${session.id}`);
    }
  };

  return (
    <SessionShell title={persona?.name} phaseLabel={`残り ${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" onClick={() => setRepairOpen(!repairOpen)}>
          わからない
        </Button>
        <Button size="sm" variant="ghost">話題を変える</Button>
        <ConversationTranslationToggle
          show={showTranslation}
          onToggle={() => setShowTranslation((v) => !v)}
        />
      </div>
      {repairOpen ? (
        <div className="mb-4 rounded-lg border border-indigo/30 bg-indigo-50 p-3">
          {REPAIR_PHRASES.map((p) => (
            <p key={p.en} className="font-en text-sm" lang="en">{p.en}</p>
          ))}
        </div>
      ) : null}
      <div className="min-h-[50vh] overflow-y-auto pb-4">
        {session?.turns.map((turn) => (
          <ChatTurn
            key={turn.id}
            turn={turn}
            partnerName={persona?.name}
            showTranslation={showTranslation}
          />
        ))}
      </div>
      <LiveHintBar
        hints={CONVERSATION_HINTS}
        expanded={hintsOpen}
        onToggle={() => setHintsOpen(!hintsOpen)}
      />
      <ChatComposer
        onSend={(blob) => handleSend(blob)}
        onTextSend={(text) => handleSend(new Blob(), text)}
      />
    </SessionShell>
  );
}

export default function TalkRoomPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">読み込み中…</div>}>
      <TalkRoomContent />
    </Suspense>
  );
}
