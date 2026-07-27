"use client";

import { motion } from "framer-motion";
import { Loader2, Mic, Square } from "lucide-react";
import { useRecorder, type RecorderState } from "@/lib/audio/useRecorder";
import { useT } from "@/lib/i18n/useT";
import { cn } from "@/lib/utils";

interface RecordButtonProps {
  onRecordingComplete: (blob: Blob) => void;
  onStateChange?: (state: RecorderState | "denied" | "unsupported") => void;
  disabled?: boolean;
  maxDurationMs?: number;
  className?: string;
}

export function RecordButton({
  onRecordingComplete,
  onStateChange,
  disabled,
  maxDurationMs = 15000,
  className,
}: RecordButtonProps) {
  const { t } = useT();
  const { state, amplitude, remainingMs, start, stop } = useRecorder({
    maxDurationMs,
    onComplete: onRecordingComplete,
    onError: () => onStateChange?.("denied"),
  });

  const handlePress = () => {
    if (state === "listening") {
      stop();
    } else {
      void start();
    }
    onStateChange?.(state);
  };

  if (typeof MediaRecorder === "undefined") {
    return (
      <p className="text-center text-sm text-ink-3">
        {t("demo.unsupportedBrowser")}
      </p>
    );
  }

  const isListening = state === "listening";
  const isProcessing = state === "processing";
  const isRequesting = state === "requesting";
  const ringScale = 1 + amplitude * 0.35;

  const label = isProcessing
    ? t("practice.analyzing")
    : isListening
      ? t("practice.releaseToStop")
      : t("practice.pressToSpeak");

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
          onClick={handlePress}
          className={cn(
            "relative flex h-[72px] w-[72px] items-center justify-center rounded-full shadow-md transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo focus-visible:ring-offset-2 focus-visible:ring-offset-washi",
            isListening
              ? "bg-vermilion text-white"
              : "bg-indigo text-white hover:bg-indigo-600",
            (disabled || isProcessing) && "opacity-60",
          )}
          whileTap={{ scale: 0.96 }}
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
