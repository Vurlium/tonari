"use client";

import { Volume2 } from "lucide-react";
import { FadeUp } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import type { Rewrite } from "@/lib/types";
import { registerLabelJa } from "@/lib/utils";

interface RewriteCardProps {
  rewrite: Rewrite;
  userSaid?: string;
  onSave?: () => void;
  compact?: boolean;
}

export function RewriteCard({
  rewrite,
  userSaid,
  onSave,
  compact,
}: RewriteCardProps) {
  const speak = () => {
    const u = new SpeechSynthesisUtterance(rewrite.natural);
    u.lang = "en-US";
    speechSynthesis.speak(u);
  };

  return (
    <FadeUp className="rounded-xl border border-border bg-surface p-4">
      {userSaid ? (
        <p className="text-sm text-ink-2">
          あなた:{" "}
          <span className="font-en text-ink line-through decoration-vermilion">
            {userSaid}
          </span>
        </p>
      ) : (
        <p className="text-sm text-ink-2">
          教科書:{" "}
          <span className="font-en text-ink">{rewrite.original}</span>
        </p>
      )}
      <p className="mt-2 font-en text-lg text-indigo" lang="en">
        {rewrite.natural}
      </p>
      <p className="mt-2 text-sm text-ink-2">{rewrite.reasonJa}</p>
      {!compact ? (
        <div className="mt-3 flex items-center gap-2">
          <span className="rounded-full bg-surface-sunk px-2 py-0.5 text-xs text-ink-3">
            {registerLabelJa(rewrite.register)}
          </span>
          <Button variant="ghost" size="sm" onClick={speak}>
            <Volume2 className="h-4 w-4" />
          </Button>
          {onSave ? (
            <Button variant="secondary" size="sm" onClick={onSave}>
              保存
            </Button>
          ) : null}
        </div>
      ) : null}
    </FadeUp>
  );
}
