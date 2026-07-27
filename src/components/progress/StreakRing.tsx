"use client";

import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { useT } from "@/lib/i18n/useT";
import { cn } from "@/lib/utils";

interface StreakRingProps {
  days: number;
  goalDays?: number;
  size?: number;
  className?: string;
  showLabel?: boolean;
}

function ringScale(size: number) {
  if (size <= 48) {
    return { stroke: 3, flame: 10, fontSize: 12, gap: 1 };
  }
  if (size <= 64) {
    return { stroke: 4, flame: 12, fontSize: 16, gap: 2 };
  }
  return { stroke: 6, flame: 16, fontSize: 24, gap: 3 };
}

export function StreakRing({
  days,
  goalDays = 7,
  size = 96,
  className,
  showLabel = true,
}: StreakRingProps) {
  const { t } = useT();
  const progress = Math.min(1, days / goalDays);
  const scale = ringScale(size);
  const radius = (size - scale.stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  return (
    <div className={cn("inline-flex flex-col items-center", className)}>
      <div
        className="relative shrink-0 overflow-hidden"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="block -rotate-90"
          aria-hidden
        >
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={scale.stroke}
            className="text-surface-sunk"
          />
          <motion.circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={scale.stroke}
            strokeLinecap="round"
            className="text-vermilion"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference * (1 - progress) }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </svg>
        <div
          className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center"
          style={{ gap: scale.gap }}
        >
          <Flame
            className="shrink-0 text-vermilion"
            style={{ width: scale.flame, height: scale.flame }}
            strokeWidth={2}
          />
          <span
            className="font-display font-semibold leading-none tabular-nums text-ink"
            style={{ fontSize: scale.fontSize, lineHeight: 1 }}
          >
            {days}
          </span>
        </div>
      </div>
      {showLabel ? (
        <p className="mt-2 text-xs text-ink-3">
          {t("home.streakDays", { count: days })}
        </p>
      ) : null}
    </div>
  );
}
