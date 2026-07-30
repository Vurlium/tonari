"use client";

import { FadeUp } from "@/components/motion/Reveal";
import { Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Achievement } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AchievementBadgeProps {
  achievement: Achievement;
  className?: string;
}

export function AchievementBadge({
  achievement,
  className,
}: AchievementBadgeProps) {
  const unlocked = Boolean(achievement.unlockedAt);
  const progress = achievement.progress
    ? (achievement.progress.current / achievement.progress.target) * 100
    : unlocked
      ? 100
      : 0;

  return (
    <FadeUp
      className={cn(
        "flex items-start gap-3 rounded-xl border border-border bg-surface p-4",
        !unlocked && "opacity-70",
        className,
      )}
    >
      <div
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg",
          unlocked ? "bg-gold-50" : "bg-surface-sunk text-ink-3",
        )}
      >
        {unlocked ? achievement.icon : <Lock className="h-4 w-4" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-ink">{achievement.titleJa}</p>
          {unlocked ? (
            <Badge variant="success" className="text-[10px]">
              解除
            </Badge>
          ) : null}
        </div>
        <p className="mt-1 text-xs leading-loose text-ink-2">
          {achievement.descriptionJa}
        </p>
        {!unlocked && achievement.progress ? (
          <div className="mt-2">
            <Progress value={progress} className="h-1.5" />
            <p className="mt-1 text-[10px] text-ink-3">
              {achievement.progress.current} / {achievement.progress.target}
            </p>
          </div>
        ) : null}
      </div>
    </FadeUp>
  );
}
