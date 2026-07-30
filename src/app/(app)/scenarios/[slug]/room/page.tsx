"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SessionShell } from "@/components/layout/SessionShell";
import {
  ChatTurn,
  ChatComposer,
  LiveHintBar,
  TurnFeedbackPopover,
} from "@/components/conversation/ChatTurn";
import { ConversationTranslationToggle } from "@/components/conversation/ConversationTranslationToggle";
import { startSession, sendTurn } from "@/lib/services/conversation";
import { getScenario } from "@/lib/services/scenarios";
import { getPersona, CONVERSATION_HINTS } from "@/lib/fixtures";
import { LEVELS } from "@/lib/levels";
import { useApp } from "@/providers/app-provider";
import type { ConversationSession, ScenarioGoal } from "@/lib/types";

export default function ScenarioRoomPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const [session, setSession] = useState<ConversationSession | null>(null);
  const [goals, setGoals] = useState<ScenarioGoal[]>([]);
  const [hintsOpen, setHintsOpen] = useState(false);
  const [feedbackWord, setFeedbackWord] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const { profile } = useApp();
  const [showTranslation, setShowTranslation] = useState(
    profile.showTranslationsByDefault,
  );

  useEffect(() => {
    const tuning = LEVELS[profile.level].tuning;
    getScenario(slug).then((scenario) => {
      startSession({
        kind: "scenario",
        personaId: scenario.personaId,
        scenarioSlug: slug,
        settings: {
          speed: 3,
          hints: tuning.hintPolicy,
          corrections: "inline",
        },
      }).then((s) => {
        setSession(s);
        setGoals(s.goals);
      });
    });
  }, [slug, profile.level]);

  const persona = session ? getPersona(session.personaId) : null;
  const userTurns = session?.turns.filter((t) => t.speaker === "user").length ?? 0;

  const handleSend = async (
    blob: Blob,
    text?: string,
    browserTranscript?: string,
  ) => {
    if (!session || sending) return;
    setSending(true);
    try {
      const result = await sendTurn(session.id, {
        audio: blob,
        text,
        browserTranscript,
      });
      // Use canonical turns from the service — do not re-append (causes duplicate React keys).
      setSession((prev) =>
        prev ? { ...prev, turns: result.turns, goals: result.goals } : prev,
      );
      setGoals(result.goals);
      if (result.shouldEnd) {
        router.push(`/scenarios/${slug}/review?sessionId=${session.id}`);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <SessionShell
      title={persona?.name}
      phaseLabel={`${userTurns} / ${session?.turns.length ? 8 : 8} ターン`}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {goals.map((g) => (
          <span
            key={g.id}
            className={`rounded-full px-2 py-0.5 text-xs ${
              g.status === "met"
                ? "bg-moss-50 text-moss"
                : "bg-surface-sunk text-ink-3"
            }`}
          >
            {g.labelJa}
          </span>
        ))}
        <ConversationTranslationToggle
          show={showTranslation}
          onToggle={() => setShowTranslation((v) => !v)}
        />
      </div>
      <div className="min-h-[50vh] space-y-2 overflow-y-auto pb-4">
        {session?.turns.map((turn) => (
          <ChatTurn
            key={turn.id}
            turn={turn}
            partnerName={persona?.name}
            personaSpeed={persona?.speed}
            levelTtsSpeed={LEVELS[profile.level].tuning.ttsSpeed}
            onWordClick={setFeedbackWord}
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
        disabled={sending}
        onSend={(blob, text, browserTranscript) =>
          handleSend(blob, text, browserTranscript)
        }
        onTextSend={(text) => handleSend(new Blob(), text)}
      />
      <TurnFeedbackPopover
        open={!!feedbackWord}
        phoneme="th"
        onClose={() => setFeedbackWord(null)}
      />
    </SessionShell>
  );
}
