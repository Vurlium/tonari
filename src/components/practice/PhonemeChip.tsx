"use client";

import { motion } from "framer-motion";
import type { PhonemeScore } from "@/lib/types";
import { scoreBandColor, scoreToBand, cn } from "@/lib/utils";

interface PhonemeChipProps {
  phoneme?: PhonemeScore;
  ipa?: string;
  score?: number;
  groupSlug?: string;
  onClick?: () => void;
  index?: number;
  className?: string;
}

export function PhonemeChip({
  phoneme: phonemeProp,
  ipa,
  score = 70,
  groupSlug = "th",
  onClick,
  index,
  className,
}: PhonemeChipProps) {
  const phoneme: PhonemeScore =
    phonemeProp ??
    ({
      ipa: ipa?.startsWith("/") ? ipa : `/${ipa ?? ""}/`,
      groupSlug,
      score,
      band: scoreToBand(score),
    } satisfies PhonemeScore);

  const Comp = onClick ? "button" : "span";

  const chip = (
    <Comp
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "inline-flex items-center rounded-md px-1.5 py-0.5 font-en text-xs font-medium",
        scoreBandColor(phoneme.band),
        onClick && "cursor-pointer hover:opacity-90",
        className,
      )}
      aria-label={phoneme.tipJa ?? phoneme.ipa}
    >
      {phoneme.ipa}
    </Comp>
  );

  if (index === undefined) return chip;

  return (
    <motion.span
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.25 }}
    >
      {chip}
    </motion.span>
  );
}
