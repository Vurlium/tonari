"use client";

import { motion } from "framer-motion";
import type { WordScore } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PhonemeChip } from "./PhonemeChip";

interface SentenceTargetProps {
  text: string;
  ipa?: string;
  translationJa?: string;
  showIpa?: boolean;
  showTranslation?: boolean;
  words?: WordScore[];
  animateChips?: boolean;
  className?: string;
}

export function SentenceTarget({
  text,
  ipa,
  translationJa,
  showIpa = false,
  showTranslation = false,
  words,
  animateChips = false,
  className,
}: SentenceTargetProps) {
  if (words && words.length > 0) {
    return (
      <div className={cn("space-y-3", className)}>
        <div className="flex flex-wrap items-end justify-center gap-x-3 gap-y-4">
          {words.map((word, wi) => (
            <div key={`${word.word}-${wi}`} className="flex flex-col items-center gap-1">
              <span
                className={cn(
                  "font-en text-2xl leading-snug",
                  word.score < 65 ? "text-vermilion" : "text-ink",
                )}
              >
                {word.word}
              </span>
              <div className="h-1 w-full min-w-[2rem] overflow-hidden rounded-full bg-surface-sunk">
                <motion.div
                  className={cn(
                    "h-full rounded-full",
                    word.score >= 85
                      ? "bg-moss"
                      : word.score >= 65
                        ? "bg-gold"
                        : "bg-vermilion",
                  )}
                  initial={{ width: 0 }}
                  animate={{ width: `${word.score}%` }}
                  transition={{ duration: 0.5, delay: wi * 0.05 }}
                />
              </div>
              <div className="flex flex-wrap justify-center gap-1">
                {word.phonemes.map((p, pi) => (
                  <PhonemeChip
                    key={`${p.ipa}-${pi}`}
                    phoneme={p}
                    index={animateChips ? wi * 10 + pi : undefined}
                  />
                ))}
              </div>
              {word.phonemes.some((p) => p.producedKatakanaised) ? (
                <p className="text-xs text-vermilion line-through">
                  {word.phonemes
                    .filter((p) => p.producedKatakanaised)
                    .map((p) => p.producedKatakanaised)
                    .join(" ")}
                  <span className="ml-1 no-underline text-ink-3">{word.ipa}</span>
                </p>
              ) : null}
            </div>
          ))}
        </div>
        {showIpa && ipa ? (
          <p className="text-center font-en text-sm text-ink-2">{ipa}</p>
        ) : null}
        {showTranslation && translationJa ? (
          <p className="text-center text-sm leading-loose text-ink-2">
            {translationJa}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className={cn("space-y-2 text-center", className)}>
      <p className="font-en text-2xl leading-snug text-ink">{text}</p>
      {showIpa && ipa ? (
        <p className="font-en text-sm text-ink-2">{ipa}</p>
      ) : null}
      {showTranslation && translationJa ? (
        <p className="text-sm leading-loose text-ink-2">{translationJa}</p>
      ) : null}
    </div>
  );
}
