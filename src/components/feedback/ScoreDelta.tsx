"use client";

import { FadeIn } from "@/components/motion/Reveal";
import { cn, formatScore } from "@/lib/utils";

interface ScoreDeltaProps {
  delta: number;
  label?: string;
}

export function ScoreDelta({ delta, label }: ScoreDeltaProps) {
  if (delta === 0) return null;
  const positive = delta > 0;
  return (
    <FadeIn
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        positive ? "bg-moss-50 text-moss" : "bg-vermilion-50 text-vermilion",
      )}
    >
      {positive ? "+" : ""}
      {formatScore(delta)}
      {label ? ` ${label}` : ""}
    </FadeIn>
  );
}
