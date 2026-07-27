"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { usePlayback } from "@/lib/audio/usePlayback";
import { getConversationTranslation } from "@/lib/fixtures";
import { useT } from "@/lib/i18n/useT";
import { cn } from "@/lib/utils";

interface ShadowingPlayerProps {
  text: string;
  nativeAudioUrl?: string;
  translationJa?: string;
  showTranslation?: boolean;
  onComplete?: () => void;
  className?: string;
}

export function ShadowingPlayer({
  text,
  nativeAudioUrl,
  translationJa,
  showTranslation = true,
  onComplete,
  className,
}: ShadowingPlayerProps) {
  const { t } = useT();
  const { playText, isPlaying, stop } = usePlayback();
  const [progress, setProgress] = useState(0);
  const [reps, setReps] = useState(0);
  const gloss =
    translationJa ?? getConversationTranslation(text);

  const handlePlay = () => {
    if (isPlaying) {
      stop();
      return;
    }
    playText(text, "shadow", nativeAudioUrl);
    setProgress(50);
    window.setTimeout(() => {
      setProgress(100);
      setReps((r) => r + 1);
      onComplete?.();
    }, 2000);
  };

  return (
    <div className={cn("space-y-4 rounded-2xl border border-border bg-surface p-5", className)}>
      <p className="font-en text-xl leading-relaxed text-ink" lang="en">
        {text}
      </p>
      {showTranslation && gloss ? (
        <p className="text-sm leading-relaxed text-ink-2">{gloss}</p>
      ) : null}
      <Progress value={progress} indicatorClassName="bg-indigo" />
      <div className="flex items-center justify-between gap-2">
        <Button onClick={handlePlay}>
          {isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          {t("practice.nativeAudio")}
        </Button>
        <Button variant="outline" onClick={() => playText(text, "shadow-slow", nativeAudioUrl, "slow")}>
          {t("practice.slowAudio")}
        </Button>
        <span className="text-xs text-ink-3">{reps}回</span>
        <Button variant="ghost" size="icon" onClick={() => setProgress(0)}>
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
