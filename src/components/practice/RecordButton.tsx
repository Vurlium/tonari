"use client";

import { motion } from "framer-motion";
import { Loader2, Mic, Square } from "lucide-react";
import { useEffect, useRef } from "react";
import { useRecorder, type RecorderState } from "@/lib/audio/useRecorder";
import { useT } from "@/lib/i18n/useT";
import { cn } from "@/lib/utils";

interface RecordButtonProps {
  onRecordingComplete: (
    blob: Blob,
    browserTranscript?: string,
    durationMs?: number,
  ) => void;
  onStateChange?: (state: RecorderState | "denied" | "unsupported") => void;
  onRecordingStart?: () => void;
  onError?: (error: import("@/lib/types").AppError) => void;
  disabled?: boolean;
  maxDurationMs?: number;
  speechRecognition?: boolean;
  /** hold = press-and-hold to record (default). toggle = tap start / tap stop. */
  mode?: "hold" | "toggle";
  className?: string;
}

export function RecordButton({
  onRecordingComplete,
  onStateChange,
  onRecordingStart,
  onError,
  disabled,
  maxDurationMs = 15000,
  speechRecognition = false,
  mode = "hold",
  className,
}: RecordButtonProps) {
  const { t } = useT();
  const holdingRef = useRef(false);
  const pendingStopRef = useRef(false);

  const { state, amplitude, remainingMs, start, stop } = useRecorder({
    maxDurationMs,
    speechRecognition,
    onComplete: (blob, durationMs, browserTranscript) =>
      onRecordingComplete(blob, browserTranscript, durationMs),
    onError: (err) => onError?.(err),
  });

  const isListening = state === "listening";
  const isProcessing = state === "processing";
  const isRequesting = state === "requesting";
  const ringScale = 1 + amplitude * 0.35;

  useEffect(() => {
    onStateChange?.(state);
  }, [onStateChange, state]);

  useEffect(() => {
    if (state === "listening" && pendingStopRef.current) {
      pendingStopRef.current = false;
      stop();
    }
  }, [state, stop]);

  const label =
    mode === "hold"
      ? isProcessing
        ? t("practice.analyzing")
        : isListening
          ? t("practice.releaseToStop")
          : "長押しで話す"
      : isProcessing
        ? t("practice.analyzing")
        : isListening
          ? t("practice.releaseToStop")
          : t("practice.pressToSpeak");

  const beginRecording = () => {
    if (disabled || isProcessing || isRequesting || isListening) return;
    holdingRef.current = true;
    pendingStopRef.current = false;
    onRecordingStart?.();
    void start();
  };

  const endRecording = () => {
    holdingRef.current = false;
    if (state === "listening") {
      stop();
      return;
    }
    if (state === "requesting") {
      pendingStopRef.current = true;
    }
  };

  const handleToggleClick = () => {
    if (state === "listening") {
      stop();
    } else {
      void start();
    }
  };

  if (typeof MediaRecorder === "undefined") {
    return (
      <p className="text-center text-sm text-ink-3">
        {t("demo.unsupportedBrowser")}
      </p>
    );
  }

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <div className="relative flex h-[88px] w-[88px] items-center justify-center">
        {isListening ? (
          <motion.span
            className="absolute inset-0 rounded-full border-2 border-indigo/40"
            animate={{ scale: ringScale, opacity: 0.35 + amplitude * 0.45 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          />
        ) : null}
        <motion.button
          type="button"
          disabled={disabled || isProcessing || isRequesting}
          onClick={mode === "toggle" ? handleToggleClick : undefined}
          onPointerDown={
            mode === "hold"
              ? (e) => {
                  e.preventDefault();
                  beginRecording();
                }
              : undefined
          }
          onPointerUp={mode === "hold" ? () => endRecording() : undefined}
          onPointerLeave={mode === "hold" ? () => endRecording() : undefined}
          onPointerCancel={mode === "hold" ? () => endRecording() : undefined}
          className={cn(
            "relative flex h-[72px] w-[72px] items-center justify-center rounded-full shadow-md transition-colors touch-none select-none",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo focus-visible:ring-offset-2 focus-visible:ring-offset-washi",
            isListening
              ? "bg-vermilion text-white"
              : "bg-indigo text-white hover:bg-indigo-600",
            (disabled || isProcessing) && "opacity-60",
          )}
          whileTap={mode === "toggle" ? { scale: 0.96 } : undefined}
          aria-label={label}
        >
          {isProcessing || isRequesting ? (
            <Loader2 className="h-7 w-7 animate-spin" />
          ) : isListening ? (
            <Square className="h-6 w-6 fill-current" />
          ) : (
            <Mic className="h-7 w-7" />
          )}
        </motion.button>
      </div>
      <p className="text-sm text-ink-2">
        {isListening
          ? `${t("practice.releaseToStop")} · ${Math.ceil(remainingMs / 1000)}s`
          : label}
      </p>
    </div>
  );
}
