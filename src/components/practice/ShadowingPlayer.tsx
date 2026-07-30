"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useState } from "react";
import { RecordWithPreview } from "@/components/practice/VoiceRecordControl";
import { Button } from "@/components/ui/button";
import { usePlayback } from "@/lib/audio/usePlayback";
import { getConversationTranslation } from "@/lib/fixtures";
import { useT } from "@/lib/i18n/useT";
import type { AppError } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ShadowingPlayerProps {
  text: string;
  translationJa?: string;
  showTranslation?: boolean;
  onComplete?: () => void;
  /** Sends recording to /api/pronunciation/evaluate via analyzeUtterance. */
  onRecord?: (blob: Blob) => void;
  loading?: boolean;
  recordError?: AppError | null;
  hasResult?: boolean;
  onReset?: () => void;
  className?: string;
}

export function ShadowingPlayer({
  text,
  translationJa,
  showTranslation = true,
  onComplete,
  onRecord,
  loading = false,
  recordError,
  hasResult = false,
  onReset,
  className,
}: ShadowingPlayerProps) {
  const { t } = useT();
  const { playText, isPlaying, stop, playbackError } = usePlayback();
  const [hasListened, setHasListened] = useState(false);
  const [hasRecorded, setHasRecorded] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const recorderBusy = isRecording || loading;
  const gloss = translationJa ?? getConversationTranslation(text);

  const handlePlay = () => {
    if (recorderBusy) return;
    if (isPlaying) {
      stop();
      return;
    }
    setHasListened(true);
    playText(text, "shadow");
  };

  const canAdvance = onRecord
    ? hasResult
    : hasListened || hasRecorded;

  return (
    <div
      className={cn(
        "space-y-4 rounded-2xl border border-border bg-surface p-5",
        className,
      )}
    >
      <p className="font-en text-xl leading-relaxed text-ink" lang="en">
        {text}
      </p>
      {showTranslation && gloss ? (
        <p className="text-sm leading-relaxed text-ink-2">{gloss}</p>
      ) : null}

      <p className="text-xs text-ink-3">
        1. ネイティブ音声を聞く → 2. 長押しで真似する（採点されます） → 3. 次へ
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={handlePlay} disabled={recorderBusy}>
          {isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          {t("practice.nativeAudio")}
        </Button>
        <Button
          variant="outline"
          disabled={recorderBusy}
          onClick={() => {
            if (isRecording) return;
            playText(text, "shadow-slow", undefined, "slow");
            setHasListened(true);
          }}
        >
          {t("practice.slowAudio")}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          disabled={recorderBusy}
          aria-label={t("practice.again")}
          title={t("practice.again")}
          onClick={() => {
            stop();
            setHasListened(false);
            setHasRecorded(false);
            onReset?.();
          }}
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      {playbackError ? (
        <p className="text-center text-sm text-vermilion">{playbackError}</p>
      ) : null}

      <RecordWithPreview
        mode="hold"
        disabled={isPlaying || loading}
        confirming={loading}
        onStateChange={(s) =>
          setIsRecording(s === "listening" || s === "requesting")
        }
        onRecordingComplete={(blob) => {
          setHasRecorded(true);
          onRecord?.(blob);
        }}
      />

      {loading ? (
        <p className="text-center text-sm text-ink-3">発音を採点しています…</p>
      ) : null}

      {recordError ? (
        <p className="text-center text-sm text-vermilion">
          {recordError.messageJa}
        </p>
      ) : null}

      <Button
        className="w-full"
        disabled={!canAdvance || loading}
        onClick={() => onComplete?.()}
      >
        {t("practice.next")}
      </Button>
    </div>
  );
}
