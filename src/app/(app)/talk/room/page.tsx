"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { SessionShell } from "@/components/layout/SessionShell";
import {
  ChatTurn,
  LiveHintBar,
} from "@/components/conversation/ChatTurn";
import { TalkComposer } from "@/components/conversation/TalkComposer";
import { ConversationTranslationToggle } from "@/components/conversation/ConversationTranslationToggle";
import { Button } from "@/components/ui/button";
import { SessionEndOverlay } from "@/components/conversation/SessionEndOverlay";
import { useApp } from "@/providers/app-provider";
import { persistConversationSession } from "@/lib/storage/conversation-sessions";
import { sendTurn, startSession } from "@/lib/services/conversation";
import { getPersona, CONVERSATION_HINTS } from "@/lib/fixtures";
import { LEVELS } from "@/lib/levels";
import { DURATION, EASE_OUT } from "@/lib/motion";
import { NoSpeechError, NonEnglishSpeechError } from "@/lib/services/speech";
import type { ConversationSession } from "@/lib/types";

const EXIT_DELAY_MS = 1400;

function TalkRoomContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const personaId = searchParams.get("persona") ?? "emma";
  const topic = searchParams.get("topic") ?? "おまかせ";
  const minutes = Math.max(1, Number(searchParams.get("minutes") ?? 5) || 5);

  const [session, setSession] = useState<ConversationSession | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [turnError, setTurnError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [hintsOpen, setHintsOpen] = useState(false);
  const [exiting, setExiting] = useState(false);
  const sessionIdRef = useRef<string | null>(null);
  const exitStartedRef = useRef(false);
  const { profile } = useApp();
  const [showTranslation, setShowTranslation] = useState(
    profile.showTranslationsByDefault,
  );

  useEffect(() => {
    let cancelled = false;
    const tuning = LEVELS[profile.level].tuning;
    const personaForSession = getPersona(personaId);
    startSession({
      kind: "free-talk",
      personaId,
      topic,
      settings: {
        speed: personaForSession?.speed ?? 3,
        hints: tuning.hintPolicy,
        corrections: "silent",
        targetMinutes: minutes,
      },
    }).then((s) => {
      if (cancelled) return;
      sessionIdRef.current = s.id;
      setSession(s);
    });
    return () => {
      cancelled = true;
    };
  }, [personaId, topic, minutes, profile.level]);

  useEffect(() => {
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const persona = getPersona(personaId);
  const totalSeconds = minutes * 60;
  const remaining = Math.max(0, totalSeconds - elapsed);
  const timeUp = remaining <= 0;
  const userTurns =
    session?.turns.filter(
      (t) => t.speaker === "user" && (t.kind == null || t.kind === "speech"),
    ).length ?? 0;

  const beginExit = useCallback(() => {
    if (exitStartedRef.current) return;
    exitStartedRef.current = true;
    setExiting(true);
  }, []);

  useEffect(() => {
    if (!timeUp || !session) return;
    void persistConversationSession(session);
    beginExit();
  }, [timeUp, session, beginExit]);

  useEffect(() => {
    if (!exiting) return;
    const sessionId = sessionIdRef.current ?? session?.id;
    if (!sessionId) return;

    const timer = window.setTimeout(() => {
      router.push(`/talk/review?sessionId=${sessionId}`);
    }, EXIT_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [exiting, session?.id, router]);

  const handleEndEarly = useCallback(() => {
    if (!session || exiting || sending) return;

    const message =
      userTurns === 0
        ? "まだ話していません。終了して結果を見ますか？"
        : "会話を終了して結果を見ますか？";

    if (!confirm(message)) return;

    void persistConversationSession(session).then(() => {
      beginExit();
    });
  }, [session, exiting, sending, userTurns, beginExit]);

  const handleExit = useCallback(() => {
    if (
      confirm("保存して終了しますか？途中のセッションはホームから再開できます。")
    ) {
      router.push("/home");
    }
  }, [router]);

  const handleRecord = async (blob: Blob) => {
    if (!session || sending || timeUp || exiting) return;
    setSending(true);
    setTurnError(null);
    try {
      const result = await sendTurn(session.id, { audio: blob });
      setSession((prev) =>
        prev ? { ...prev, turns: result.turns, goals: result.goals } : prev,
      );
      if (result.pronunciationError) {
        setTurnError(result.pronunciationError);
      }
      if (result.shouldEnd || timeUp) {
        beginExit();
      }
    } catch (err) {
      setTurnError(
        err instanceof NoSpeechError || err instanceof NonEnglishSpeechError
          ? err.messageJa
          : err instanceof Error
            ? err.message
            : "送信に失敗しました。もう一度お試しください。",
      );
    } finally {
      setSending(false);
    }
  };

  const phaseLabel = timeUp
    ? "時間です"
    : `残り ${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;

  const lockedTtsRate = session?.settings.ttsRate ?? 1;
  const visibleTurns =
    session?.turns.filter(
      (t) => t.kind == null || t.kind === "speech",
    ) ?? [];

  return (
    <>
      <SessionEndOverlay show={exiting} />
      <SessionShell
        title={persona?.name}
        phaseLabel={phaseLabel}
        progressValue={Math.min(100, (elapsed / totalSeconds) * 100)}
        onExit={handleExit}
      >
        <motion.div
          animate={{
            opacity: exiting ? 0.35 : 1,
            scale: exiting ? 0.985 : 1,
          }}
          transition={{ duration: DURATION.normal, ease: EASE_OUT }}
        >
          {!session ? (
            <p className="py-16 text-center text-sm text-ink-3">読み込み中…</p>
          ) : (
            <>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <ConversationTranslationToggle
                  show={showTranslation}
                  onToggle={() => setShowTranslation((v) => !v)}
                />
                <span className="text-xs text-ink-3">
                  {userTurns} ターン
                </span>
              </div>

              <div className="min-h-[50vh] overflow-y-auto pb-4">
                {visibleTurns.map((turn) => (
                  <ChatTurn
                    key={turn.id}
                    turn={turn}
                    partnerName={persona?.name}
                    showTranslation={showTranslation}
                    personaSpeed={persona?.speed}
                    levelTtsSpeed={LEVELS[profile.level].tuning.ttsSpeed}
                    lockedTtsRate={lockedTtsRate}
                    lockedTtsVoice={session.settings.ttsVoice}
                  />
                ))}
              </div>

              <LiveHintBar
                hints={CONVERSATION_HINTS}
                expanded={hintsOpen}
                onToggle={() => setHintsOpen(!hintsOpen)}
              />

              <Button
                variant="secondary"
                className="mb-3 w-full"
                disabled={exiting || sending}
                onClick={handleEndEarly}
              >
                終了して結果を見る
              </Button>

              <TalkComposer
                disabled={sending || timeUp || exiting}
                busy={sending}
                onMicError={(messageJa) => setTurnError(messageJa)}
                onRecord={(blob) => {
                  void handleRecord(blob);
                }}
              />
            </>
          )}
          {turnError ? (
            <div className="mt-2 rounded-lg border border-vermilion/30 bg-vermilion-50 p-3">
              <p className="text-sm text-vermilion">{turnError}</p>
            </div>
          ) : null}
        </motion.div>
      </SessionShell>
    </>
  );
}

export default function TalkRoomPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">読み込み中…</div>}>
      <TalkRoomContent />
    </Suspense>
  );
}
