"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { MinimalPair } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { usePlayback } from "@/lib/audio/usePlayback";
import { useT } from "@/lib/i18n/useT";

interface MinimalPairDrillProps {
  pairs?: MinimalPair[];
  pair?: MinimalPair;
  mode?: "listening" | "speaking";
  compact?: boolean;
  onComplete?: () => void;
  silentMode?: boolean;
  className?: string;
}

export function MinimalPairDrill({
  pairs: pairsProp,
  pair,
  mode = "listening",
  compact = false,
  onComplete,
  silentMode,
  className,
}: MinimalPairDrillProps) {
  const { t } = useT();
  const { playText, activeId } = usePlayback();
  const pairs = pairsProp ?? (pair ? [pair] : []);
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);

  const current = pairs[index];
  if (!current) {
    onComplete?.();
    return null;
  }

  if (compact) {
    return (
      <div className={cn("grid grid-cols-2 gap-2", className)}>
        {[current.a, current.b].map((word, i) => {
          const ipa = i === 0 ? current.ipaA : current.ipaB;
          const audioUrl = i === 0 ? current.audioA : current.audioB;
          const id = `pair-${word}`;
          return (
            <Button
              key={word}
              variant={activeId === id ? "default" : "outline"}
              className="h-auto flex-col gap-1 py-3"
              onClick={() => playText(word, id, audioUrl)}
            >
              <span className="font-en text-base">{word}</span>
              <span className="font-en text-xs text-ink-3">{ipa}</span>
            </Button>
          );
        })}
      </div>
    );
  }

  const choose = (choice: "a" | "b") => {
    const correct = choice === "a";
    setFeedback(correct ? "correct" : "wrong");
    window.setTimeout(() => {
      setFeedback(null);
      if (index + 1 >= pairs.length) {
        onComplete?.();
      } else {
        setIndex(index + 1);
      }
    }, 800);
  };

  if (mode === "speaking" && !silentMode) {
    return (
      <div className={cn("space-y-4", className)}>
        <p className="text-center font-en text-xl" lang="en">
          {current.a} / {current.b}
        </p>
        <p className="text-center text-sm text-ink-2">
          「{current.a}」を言ってください
        </p>
        <Button className="w-full" onClick={() => onComplete?.()}>
          {t("common.done")}
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <p className="text-center text-sm text-ink-2">
        どちらの音を聞きましたか？ ({index + 1}/{pairs.length})
      </p>
      <div className="flex gap-3">
        {(["a", "b"] as const).map((key) => (
          <Button
            key={key}
            variant="secondary"
            className={cn(
              "flex-1 font-en text-lg",
              feedback === "correct" && key === "a" && "ring-2 ring-moss",
              feedback === "wrong" && key === "b" && "ring-2 ring-vermilion",
            )}
            onClick={() => choose(key)}
          >
            {current[key]}
          </Button>
        ))}
      </div>
      <div className="flex justify-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => playText(current.a, "a", current.audioA)}
        >
          A を再生
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => playText(current.b, "b", current.audioB)}
        >
          B を再生
        </Button>
      </div>
    </div>
  );
}
