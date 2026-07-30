"use client";

import { RevealLi, StaggerUl } from "@/components/motion/Reveal";
import { cn, formatScore, scoreBandText } from "@/lib/utils";
import type { Score } from "@/lib/types";

interface WeakSoundListProps {
  items: { slug: string; ipa: string; nicknameJa: string; score: Score | null }[];
  onSelect?: (slug: string) => void;
}

export function WeakSoundList({ items, onSelect }: WeakSoundListProps) {
  return (
    <StaggerUl className="divide-y divide-border rounded-xl border border-border bg-surface">
      {items.map((item) => (
        <RevealLi key={item.slug}>
          <button
            type="button"
            onClick={() => onSelect?.(item.slug)}
            className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-surface-sunk"
          >
            <div>
              <span className="font-en text-sm font-medium text-ink">{item.ipa}</span>
              <span className="ml-2 text-xs text-ink-3">{item.nicknameJa}</span>
            </div>
            <span
              className={cn(
                "text-sm font-semibold",
                item.score !== null
                  ? scoreBandText(
                      item.score >= 85 ? "good" : item.score >= 65 ? "ok" : "poor",
                    )
                  : "text-ink-3",
              )}
            >
              {item.score !== null ? formatScore(item.score) : "未診断"}
            </span>
          </button>
        </RevealLi>
      ))}
    </StaggerUl>
  );
}
