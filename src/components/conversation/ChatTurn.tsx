"use client";

import React, { useState } from "react";
import { cn, formatScore } from "@/lib/utils";
import type { ConversationTurn } from "@/lib/types";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatTurnProps {
  turn: ConversationTurn;
  partnerName?: string;
  onWordClick?: (word: string) => void;
  showTranslation?: boolean;
}

export function ChatTurn({
  turn,
  partnerName,
  onWordClick,
  showTranslation = false,
}: ChatTurnProps) {
  const isUser = turn.speaker === "user";

  const play = () => {
    const u = new SpeechSynthesisUtterance(turn.text);
    u.lang = "en-US";
    speechSynthesis.speak(u);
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
  placeholder = "長押しで話す、またはテキスト入力",
}: {
  onSend: (blob: Blob) => void;
  onTextSend?: (text: string) => void;
  disabled?: boolean;
  placeholder?: string;
}) {
  const [text, setText] = useState("");

  return (
    <div className="space-y-2 border-t border-border bg-surface p-3">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-border bg-washi px-3 py-2 text-sm font-en"
        lang="en"
        onKeyDown={(e) => {
          if (e.key === "Enter" && text.trim() && onTextSend) {
            onTextSend(text.trim());
            setText("");
          }
        }}
      />
      <Button
        className="w-full"
        disabled={disabled}
        onClick={() => onSend(new Blob())}
      >
        話す（タップ）
      </Button>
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
