"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { StaggerList } from "@/components/motion/Reveal";
import { cn, formatScore } from "@/lib/utils";
import { staggerItem } from "@/lib/motion";
import type { PhonemeMastery } from "@/lib/types";
import { PHONEME_GROUPS } from "@/lib/fixtures";

interface MasteryGridProps {
  mastery: PhonemeMastery[];
  compact?: boolean;
  filter?: "all" | "weak" | "practicing" | "mastered" | "untested";
  onSelect?: (slug: string) => void;
}

export function MasteryGrid({
  mastery,
  compact,
  filter = "all",
  onSelect,
}: MasteryGridProps) {
  const reduce = useReducedMotion();
  const filtered = mastery.filter((m) => {
    if (filter === "all") return true;
    return m.status === filter || (filter === "untested" && m.status === "untested");
  });

  return (
    <StaggerList
      className={cn(
        "grid gap-2",
        compact ? "grid-cols-6" : "grid-cols-3 sm:grid-cols-4 md:grid-cols-6",
      )}
    >
      {filtered.map((m) => {
        const group = PHONEME_GROUPS.find((g) => g.slug === m.slug);
        if (!group) return null;
        const scoreColor =
          m.score === null
            ? "bg-surface-sunk text-ink-3"
            : m.score >= 85
              ? "bg-moss-50 text-moss border-moss/30"
              : m.score >= 65
                ? "bg-gold-50 text-gold border-gold/30"
                : "bg-vermilion-50 text-vermilion border-vermilion/30";

        const inner = (
          <motion.div
            variants={staggerItem}
            whileHover={reduce ? undefined : { y: -1 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "flex flex-col items-center justify-center rounded-lg border p-2 text-center transition-colors hover:ring-2 hover:ring-indigo/30",
              scoreColor,
              compact ? "min-h-[48px]" : "min-h-[72px]",
            )}
          >
            <span className="font-en text-sm font-semibold">{group.displayIpa}</span>
            {!compact ? (
              <span className="mt-0.5 line-clamp-1 text-[10px] opacity-80">
                {group.nicknameJa}
              </span>
            ) : null}
            {m.score !== null ? (
              <span className="text-[10px] font-medium">{formatScore(m.score)}</span>
            ) : null}
          </motion.div>
        );

        if (onSelect) {
          return (
            <button key={m.slug} type="button" onClick={() => onSelect(m.slug)}>
              {inner}
            </button>
          );
        }

        return (
          <Link key={m.slug} href={`/sounds/${m.slug}`}>
            {inner}
          </Link>
        );
      })}
    </StaggerList>
  );
}

export { StreakRing } from "./StreakRing";
