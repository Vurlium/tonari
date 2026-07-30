"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, Send, Trash2 } from "lucide-react";
import { RecordButton } from "@/components/practice/RecordButton";
import { cn } from "@/lib/utils";
import type { AppError } from "@/lib/types";

interface VoiceRecordingPreviewProps {
  blob: Blob;
  durationMs: number;
  onDiscard: () => void;
  onConfirm: () => void;
  confirming?: boolean;
  className?: string;
}

function formatDuration(ms: number): string {
  const totalSec = Math.max(1, Math.round(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function VoiceRecordingPreview({
  blob,
  durationMs,
  onDiscard,
  onConfirm,
  confirming = false,
  className,
}: VoiceRecordingPreviewProps) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(blob);
    urlRef.current = url;
    const audio = new Audio(url);
    audioRef.current = audio;

    const onTime = () => {
      if (!audio.duration || !Number.isFinite(audio.duration)) return;
      setProgress(audio.currentTime / audio.duration);
    };
    const onEnded = () => {
      setPlaying(false);
      setProgress(0);
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("ended", onEnded);
      audio.pause();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      audioRef.current = null;
      urlRef.current = null;
    };
  }, [blob]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }
    void audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };

  const bars = Array.from({ length: 28 }, (_, i) => {
    const h = 0.35 + Math.abs(Math.sin(i * 0.7)) * 0.65;
    const lit = progress > 0 && i / 28 <= progress;
    return { h, lit };
  });

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-2 shadow-sm",
        className,
      )}
    >
      <button
        type="button"
        onClick={onDiscard}
        disabled={confirming}
        className="rounded-full p-2 text-ink-3 transition-colors hover:bg-vermilion-50 hover:text-vermilion disabled:opacity-50"
        aria-label="録音を削除"
      >
        <Trash2 className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={togglePlay}
        disabled={confirming}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-indigo text-indigo transition-colors hover:bg-indigo-50 disabled:opacity-50"
        aria-label={playing ? "一時停止" : "再生"}
      >
        {playing ? (
          <Pause className="h-4 w-4 fill-current" />
        ) : (
          <Play className="ml-0.5 h-4 w-4 fill-current" />
        )}
      </button>

      <div className="flex min-w-0 flex-1 items-center gap-2">
        <div className="flex h-7 flex-1 items-center gap-0.5 overflow-hidden">
          {bars.map((bar, i) => (
            <span
              key={i}
              className={cn(
                "w-0.5 shrink-0 rounded-full transition-colors",
                bar.lit ? "bg-indigo" : "bg-indigo/25",
              )}
              style={{ height: `${bar.h * 100}%` }}
            />
          ))}
        </div>
        <span className="shrink-0 text-xs tabular-nums text-ink-3">
          {formatDuration(durationMs)}
        </span>
      </div>

      <button
        type="button"
        onClick={onConfirm}
        disabled={confirming}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo text-white shadow-sm transition-colors hover:bg-indigo-600 disabled:opacity-50"
        aria-label="送信して採点"
      >
        <Send className="h-4 w-4" />
      </button>
    </div>
  );
}

interface RecordWithPreviewProps {
  onRecordingComplete: (blob: Blob, browserTranscript?: string) => void;
  onError?: (error: AppError) => void;
  onStateChange?: (state: import("@/lib/audio/useRecorder").RecorderState | "denied" | "unsupported") => void;
  onRecordingStart?: () => void;
  onRecordingCancel?: () => void;
  onPreviewOpen?: () => void;
  onPreviewDiscard?: () => void;
  disabled?: boolean;
  maxDurationMs?: number;
  speechRecognition?: boolean;
  mode?: "hold" | "toggle";
  className?: string;
  confirming?: boolean;
}

/** Hold-to-record, then preview playback before submitting for evaluation. */
export function RecordWithPreview({
  onRecordingComplete,
  onRecordingStart,
  onRecordingCancel,
  onPreviewOpen,
  onPreviewDiscard,
  confirming,
  ...recordProps
}: RecordWithPreviewProps) {
  const [pending, setPending] = useState<{
    blob: Blob;
    durationMs: number;
    browserTranscript?: string;
  } | null>(null);

  const handleComplete = useCallback(
    (blob: Blob, browserTranscript?: string, durationMs = 0) => {
      if (blob.size === 0) {
        onRecordingCancel?.();
        return;
      }
      onPreviewOpen?.();
      setPending({ blob, durationMs, browserTranscript });
    },
    [onPreviewOpen, onRecordingCancel],
  );

  if (pending) {
    return (
      <VoiceRecordingPreview
        blob={pending.blob}
        durationMs={pending.durationMs}
        confirming={confirming}
        onDiscard={() => {
          setPending(null);
          onPreviewDiscard?.();
        }}
        onConfirm={() => {
          onRecordingComplete(pending.blob, pending.browserTranscript);
          setPending(null);
        }}
        className={recordProps.className}
      />
    );
  }

  return (
    <RecordButton
      {...recordProps}
      onRecordingStart={onRecordingStart}
      onRecordingComplete={handleComplete}
    />
  );
}
