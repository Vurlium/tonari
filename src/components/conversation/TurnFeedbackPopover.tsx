"use client";

import { motion } from "framer-motion";
import { X } from "lucide-react";
import { ScoreDialPair } from "@/components/practice/ScoreDialPair";
import { Button } from "@/components/ui/button";
import type { UtteranceResult } from "@/lib/types";
import { cn } from "@/lib/utils";

interface TurnFeedbackPopoverProps {
  open: boolean;
  onClose: () => void;
  result: UtteranceResult;
  className?: string;
}

export function TurnFeedbackPopover({
  open,
  onClose,
  result,
  className,
}: TurnFeedbackPopoverProps) {
  if (!open) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12 }}
      className={cn(
        "rounded-2xl border border-border bg-surface p-4 shadow-lg",
        className,
      )}
    >
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-medium text-ink">発音フィードバック</p>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>
      <ScoreDialPair
        clarity={result.pronunciation.clarity}
        naturalness={result.naturalness.naturalness}
      />
      {result.pronunciation.topIssues[0]?.tipJa ? (
        <p className="mt-3 text-sm leading-loose text-ink-2">
          {result.pronunciation.topIssues[0].tipJa}
        </p>
      ) : null}
    </motion.div>
  );
}
