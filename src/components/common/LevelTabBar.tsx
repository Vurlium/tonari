"use client";

import Link from "next/link";
import { useId, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { LEVELS, levelTabLabel, LEVEL_ORDER, type Level } from "@/lib/levels";

interface LevelTabBarProps {
  value: Level;
  onChange: (level: Level) => void;
  disabled?: boolean;
  /** `inline` drops the eyebrow row for in-session surfaces where height is scarce. */
  variant?: "panel" | "inline";
  showPlacementLink?: boolean;
  className?: string;
}

/**
 * Level tabs as a ruled strip rather than a filled bar. Structure comes from
 * the hairline baseline and a single indigo marker, which is how the rest of
 * the app signals selection without introducing a tinted slab.
 */
export function LevelTabBar({
  value,
  onChange,
  disabled = false,
  variant = "panel",
  showPlacementLink = true,
  className,
}: LevelTabBarProps) {
  const tabRefs = useRef<Partial<Record<Level, HTMLButtonElement | null>>>({});
  const markerId = useId();
  const reduce = useReducedMotion();
  const meta = LEVELS[value];
  const isInline = variant === "inline";

  const select = (id: Level) => {
    if (id === value || disabled) return;
    tabRefs.current[id]?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "nearest",
      inline: "center",
    });
    onChange(id);
  };

  return (
    <div className={className}>
      {!isInline ? (
        <div className="flex items-baseline justify-between gap-3">
          <p className="eyebrow" lang="en">
            Level
          </p>
          {showPlacementLink ? (
            <Link
              href="/placement"
              className="text-xs text-ink-3 underline-offset-4 transition-colors hover:text-indigo hover:underline"
            >
              レベル診断
            </Link>
          ) : null}
        </div>
      ) : null}

      <div
        role="tablist"
        aria-label="スピーキングレベル"
        className={cn(
          "no-scrollbar flex gap-0.5 overflow-x-auto border-b border-border",
          isInline ? "mt-0" : "mt-2.5",
        )}
      >
        {LEVEL_ORDER.map((id) => {
          const active = value === id;
          return (
            <button
              key={id}
              ref={(el) => {
                tabRefs.current[id] = el;
              }}
              type="button"
              role="tab"
              aria-selected={active}
              disabled={disabled}
              onClick={() => select(id)}
              className={cn(
                "relative shrink-0 px-2.5 pb-2.5 pt-1 font-brand text-sm tracking-wide",
                "transition-colors disabled:opacity-50",
                active ? "text-ink" : "text-ink-3 hover:text-ink-2",
              )}
            >
              {levelTabLabel(id)}
              {active ? (
                reduce ? (
                  <span className="absolute inset-x-1 -bottom-px h-[2px] bg-indigo" />
                ) : (
                  <motion.span
                    layoutId={`level-marker-${markerId}`}
                    className="absolute inset-x-1 -bottom-px h-[2px] bg-indigo"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 32,
                    }}
                  />
                )
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-4">
        <p className="text-sm leading-snug text-ink">{meta.nicknameJa}</p>
        <p
          className="shrink-0 font-brand text-[11px] tracking-wide text-ink-3"
          lang="en"
        >
          {meta.cefrJ}
          <span className="mx-1.5 text-border-strong">·</span>
          <span lang="ja">{meta.eikenJa}</span>
        </p>
      </div>

      {isInline && showPlacementLink ? (
        <Link
          href="/placement"
          className="mt-1.5 inline-block text-xs text-ink-3 underline-offset-4 transition-colors hover:text-indigo hover:underline"
        >
          レベル診断
        </Link>
      ) : null}

      {!isInline ? (
        <p className="mt-3 text-xs leading-relaxed text-ink-3">
          会話の速さ・語彙、練習の内容、採点の基準がこのレベルに合わせて変わります
        </p>
      ) : null}
    </div>
  );
}
