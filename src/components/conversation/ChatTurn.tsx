"use client";

import React, { useRef, useState } from "react";
import { cn, formatScore } from "@/lib/utils";
import type { ConversationTurn } from "@/lib/types";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RecordWithPreview } from "@/components/practice/VoiceRecordControl";
import { usePlayback } from "@/lib/audio/usePlayback";
import { personaSpeedToTtsRate, isStaticFixtureAudioUrl } from "@/lib/api/phoneme-map";

interface ChatTurnProps {
  turn: ConversationTurn;
  partnerName?: string;
  onWordClick?: (word: string) => void;
  showTranslation?: boolean;
  /** Persona speech rate 1–5 for TTS reference audio. */
  personaSpeed?: 1 | 2 | 3 | 4 | 5;
  /** Level-based TTS rate multiplier (from LEVELS[].tuning.ttsSpeed). */
  levelTtsSpeed?: number;
  /** Session-locked rate — takes precedence over personaSpeed × levelTtsSpeed. */
  lockedTtsRate?: number;
  lockedTtsVoice?: string;
}

export function ChatTurn({
  turn,
  partnerName,
  onWordClick,
  showTranslation = false,
  personaSpeed = 3,
  levelTtsSpeed = 1,
  lockedTtsRate,
  lockedTtsVoice,
}: ChatTurnProps) {
  const isUser = turn.speaker === "user";
  const { playText } = usePlayback({ preferLiveTtsOnly: Boolean(lockedTtsRate) });

  const play = () => {
    const baseRate =
      lockedTtsRate ?? personaSpeedToTtsRate(personaSpeed) * levelTtsSpeed;
    void playText(
      turn.text,
      turn.id,
      turn.audioUrl && !isStaticFixtureAudioUrl(turn.audioUrl)
        ? turn.audioUrl
        : undefined,
      {
        ttsRate: baseRate,
        ttsVoice: lockedTtsVoice,
        preferLiveTtsOnly: lockedTtsRate != null,
      },
    );
  };

  return (
    <div
      className={cn(
        "mb-4 flex",
        isUser ? "justify-end" : "justify-start",
      )}
    >
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-3",
          isUser
            ? "rounded-br-md bg-indigo text-white"
            : "rounded-bl-md border border-border bg-surface",
        )}
      >
        {!isUser && partnerName ? (
          <p className="mb-1 text-xs text-ink-3">{partnerName}</p>
        ) : null}
        <p className="font-en text-base leading-relaxed" lang="en">
          {turn.text.split(" ").map((word, i) => {
            const wordScore = turn.pronunciation?.words.find(
              (w) => w.word.replace(/[.,!?]/, "") === word.replace(/[.,!?]/, ""),
            );
            const low = wordScore && wordScore.score < 65;
            return (
              <span
                key={i}
                className={cn(
                  low && isUser && "underline decoration-vermilion decoration-wavy",
                  low && isUser && "cursor-pointer",
                )}
                onClick={() => low && onWordClick?.(word)}
              >
                {word}{" "}
              </span>
            );
          })}
        </p>
        {showTranslation && turn.translationJa ? (
          <p
            className={cn(
              "mt-1.5 text-sm leading-relaxed",
              isUser ? "text-white/75" : "text-ink-2",
            )}
          >
            {turn.translationJa}
          </p>
        ) : null}
        <div className="mt-2 flex items-center gap-2">
          {!isUser ? (
            <Button variant="ghost" size="sm" className="h-7 px-2" onClick={play}>
              <Volume2 className="h-3 w-3" />
            </Button>
          ) : null}
          {isUser && turn.pronunciation ? (
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">
              通じる {formatScore(turn.pronunciation.clarity)}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function ChatComposer({
  onSend,
  onTextSend,
  disabled,
  voiceOnly = false,
  placeholder = voiceOnly ? "長押しで話す" : "長押しで話す、またはテキスト入力",
}: {
  onSend: (
    blob: Blob,
    text?: string,
    browserTranscript?: string,
  ) => void | Promise<void>;
  onTextSend?: (text: string) => void | Promise<void>;
  disabled?: boolean;
  /** When true, hide text input — mic-only (Talk). */
  voiceOnly?: boolean;
  placeholder?: string;
}) {
  const [text, setText] = useState("");
  const [pendingBlob, setPendingBlob] = useState<Blob | null>(null);
  const [sending, setSending] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const sendingRef = useRef(false);

  const submit = async (
    blob: Blob,
    typed?: string,
    browserTranscript?: string,
  ) => {
    if (disabled || sendingRef.current) return;
    if (voiceOnly && blob.size === 0) return;
    if (blob.size === 0 && !typed?.trim() && !text.trim()) return;

    sendingRef.current = true;
    setSending(true);
    setMicError(null);
    try {
      const trimmed = voiceOnly
        ? undefined
        : typed?.trim() || text.trim() || undefined;
      console.log("[tonari:ChatComposer] send", {
        blobSize: blob.size,
        text: trimmed,
        browserTranscript: browserTranscript?.slice(0, 80),
      });
      await Promise.resolve(onSend(blob, trimmed, browserTranscript));
      setText("");
      setPendingBlob(null);
    } catch (err) {
      console.warn("[tonari:ChatComposer] send failed:", err);
      setMicError(
        err instanceof Error ? err.message : "送信に失敗しました",
      );
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  return (
    <div className="space-y-2 border-t border-border bg-surface p-3">
      {!voiceOnly ? (
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          disabled={disabled || sending}
          className="w-full rounded-lg border border-border bg-washi px-3 py-2 text-sm font-en"
          lang="en"
          onKeyDown={(e) => {
            if (e.key === "Enter" && text.trim() && onTextSend && !sendingRef.current) {
              void (async () => {
                sendingRef.current = true;
                setSending(true);
                try {
                  await Promise.resolve(onTextSend(text.trim()));
                  setText("");
                  setPendingBlob(null);
                } finally {
                  sendingRef.current = false;
                  setSending(false);
                }
              })();
            }
          }}
        />
      ) : null}
      <RecordWithPreview
        mode="hold"
        disabled={disabled || sending}
        confirming={sending}
        speechRecognition={false}
        onError={(err) => setMicError(err.messageJa)}
        onRecordingComplete={(blob, browserTranscript) => {
          setPendingBlob(blob);
          void submit(blob, voiceOnly ? undefined : text, browserTranscript);
        }}
      />
      {micError ? (
        <p className="text-center text-sm text-vermilion">{micError}</p>
      ) : null}
      {!voiceOnly && pendingBlob && pendingBlob.size > 0 && !text.trim() ? (
        <p className="text-center text-xs text-ink-3">
          音声を文字起こししてから採点します
        </p>
      ) : null}
      {voiceOnly && pendingBlob && pendingBlob.size > 0 ? (
        <p className="text-center text-xs text-ink-3">
          音声を文字起こししてから採点します
        </p>
      ) : null}
      {!voiceOnly && text.trim() ? (
        <Button
          className="w-full"
          disabled={disabled || sending}
          variant="secondary"
          onClick={() => {
            if (onTextSend) {
              void (async () => {
                if (sendingRef.current) return;
                sendingRef.current = true;
                setSending(true);
                try {
                  await Promise.resolve(onTextSend(text.trim()));
                  setText("");
                  setPendingBlob(null);
                } finally {
                  sendingRef.current = false;
                  setSending(false);
                }
              })();
            } else {
              void submit(new Blob(), text);
            }
          }}
        >
          テキストで送信
        </Button>
      ) : null}
    </div>
  );
}

export function PersonaCard({
  name,
  city,
  personalityJa,
  selected,
  onSelect,
}: {
  name: string;
  city: string;
  personalityJa: string;
  accent?: string;
  selected?: boolean;
  onSelect?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "w-full rounded-xl border p-4 text-left transition",
        selected
          ? "border-indigo bg-indigo-50 ring-2 ring-indigo"
          : "border-border bg-surface hover:border-indigo/50",
      )}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 font-medium text-indigo">
        {name[0]}
      </div>
      <p className="mt-2 font-medium text-ink">{name}</p>
      <p className="text-xs text-ink-3">{city}</p>
      <p className="mt-1 text-sm text-ink-2">{personalityJa}</p>
    </button>
  );
}

export function LiveHintBar({
  hints,
  expanded,
  onToggle,
}: {
  hints: string[];
  expanded?: boolean;
  onToggle?: () => void;
}) {
  if (!expanded) {
    return (
      <button
        type="button"
        onClick={onToggle}
        className="w-full rounded-lg border border-border bg-surface-sunk px-3 py-2 text-left text-xs text-ink-3"
      >
        ヒントを見る
      </button>
    );
  }
  return (
    <div className="rounded-lg border border-indigo/30 bg-indigo-50 p-3">
      <p className="mb-2 text-xs font-medium text-indigo">こう言えます</p>
      {hints.map((h) => (
        <p key={h} className="font-en text-sm text-ink" lang="en">
          {h}
        </p>
      ))}
    </div>
  );
}

export function TurnFeedbackPopover({
  open,
  phoneme,
  onClose,
  onPracticeLater,
}: {
  open: boolean;
  phoneme?: string;
  onClose: () => void;
  onPracticeLater?: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-x-4 bottom-24 z-50 rounded-xl border border-border bg-surface p-4 shadow-lg">
      <p className="text-sm text-ink">
        /{phoneme}/ の発音が弱いです
      </p>
      <div className="mt-3 flex gap-2">
        <Button size="sm" variant="secondary" onClick={onPracticeLater}>
          あとで練習
        </Button>
        <Button size="sm" onClick={onClose}>
          閉じる
        </Button>
      </div>
    </div>
  );
}
