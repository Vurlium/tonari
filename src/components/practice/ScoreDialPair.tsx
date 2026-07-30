"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import { ScoreDelta } from "@/components/feedback/ScoreDelta";
import { useT } from "@/lib/i18n/useT";
import type { Score } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ScoreDialProps {
  label: string;
  score: Score;
  verdict: string;
  delta?: number;
  colorClass?: string;
  delay?: number;
}

function ScoreDial({
  label,
  score,
  verdict,
  delta,
  colorClass = "text-moss",
  delay = 0,
}: ScoreDialProps) {
  const circumference = 2 * Math.PI * 42;
  const progress = useMotionValue(0);
  const strokeDashoffset = useTransform(
    progress,
    (v) => circumference * (1 - v),
  );
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    const scoreAnim = animate(0, score, {
      duration: 0.6,
      delay,
      ease: "easeOut",
      onUpdate: (v) => setDisplayScore(Math.round(v)),
    });
    const arcAnim = animate(progress, score / 100, {
      duration: 0.6,
      delay,
      ease: "easeOut",
    });
    return () => {
      scoreAnim.stop();
      arcAnim.stop();
    };
  }, [delay, progress, score]);

  return (
    <div className="flex flex-1 flex-col items-center gap-2">
      <div className="relative h-28 w-28">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-surface-sunk"
          />
          <motion.circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            className={colorClass}
            style={{
              strokeDasharray: circumference,
              strokeDashoffset,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl font-semibold text-ink">
            {displayScore}
          </span>
        </div>
      </div>
      <div className="text-center">
        <div className="flex items-center justify-center gap-2">
          <p className="text-sm font-medium text-ink">{label}</p>
          {delta !== undefined ? <ScoreDelta delta={delta} /> : null}
        </div>
        <p className="text-xs text-ink-2">{verdict}</p>
      </div>
    </div>
  );
}

interface ScoreDialPairProps {
  clarity: Score | null;
  naturalness?: Score | null;
  /** When set, replaces the naturalness dial with detail (phoneme precision). */
  detail?: Score | null;
  clarityDelta?: number;
  naturalnessDelta?: number;
  detailDelta?: number;
  className?: string;
}

export function ScoreDialPair({
  clarity,
  naturalness = null,
  detail = null,
  clarityDelta,
  naturalnessDelta,
  detailDelta,
  className,
}: ScoreDialPairProps) {
  const { t } = useT();

  const rightScore = detail !== null ? detail : naturalness;
  const rightLabel =
    detail !== null ? "精度" : t("scores.naturalness");
  const rightDelta = detail !== null ? detailDelta : naturalnessDelta;
  const rightColor = detail !== null ? "text-indigo" : "text-indigo";

  const clarityVerdict =
    clarity === null
      ? ""
      : clarity >= 85
        ? t("scores.clarityGood")
        : clarity >= 65
          ? t("scores.clarityOk")
          : t("scores.clarityPoor");

  const rightVerdict =
    rightScore === null
      ? ""
      : rightScore >= 85
        ? detail !== null
          ? "音の精度が高い"
          : t("scores.naturalGood")
        : rightScore >= 65
          ? detail !== null
            ? "おおむね正確"
            : t("scores.naturalOk")
          : detail !== null
            ? "細部に課題あり"
            : t("scores.naturalPoor");

  const showInsight =
    detail === null &&
    clarity !== null &&
    naturalness !== null &&
    clarity >= 75 &&
    naturalness < 65;

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex gap-4">
        {clarity !== null ? (
          <ScoreDial
            label={t("scores.clarity")}
            score={clarity}
            verdict={clarityVerdict}
            delta={clarityDelta}
            colorClass="text-moss"
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-border bg-surface p-4 text-sm text-ink-3">
            {t("scores.unavailable")}
          </div>
        )}
        {rightScore !== null ? (
          <ScoreDial
            label={rightLabel}
            score={rightScore}
            verdict={rightVerdict}
            delta={rightDelta}
            delay={0.1}
            colorClass={rightColor}
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-border bg-surface p-4 text-sm text-ink-3">
            {t("scores.unavailable")}
          </div>
        )}
      </div>
      {showInsight ? (
        <p className="rounded-xl bg-indigo-50 px-4 py-3 text-sm leading-loose text-indigo">
          発音は伝わっています。言い方をもっと自然にできます。
        </p>
      ) : null}
    </div>
  );
}
