"use client";

import type { RhythmReport, StressBeat } from "@/lib/types";
import { cn } from "@/lib/utils";

interface RhythmStripProps {
  targetBeats?: StressBeat[];
  producedBeats?: StressBeat[];
  rhythm?: RhythmReport;
  captionJa?: string;
  showProduced?: boolean;
  className?: string;
}

function BeatRow({
  beats,
  label,
  mismatchIndices,
}: {
  beats: StressBeat[];
  label?: string;
  mismatchIndices?: Set<number>;
}) {
  return (
    <div className="space-y-1">
      {label ? <p className="text-xs text-ink-3">{label}</p> : null}
      <div className="flex flex-wrap items-center gap-2">
        {beats.map((beat, i) => {
          const size =
            beat.stress === 2 ? "h-4 w-4" : beat.stress === 1 ? "h-3 w-3" : "h-2 w-2";
          const mismatch = mismatchIndices?.has(i);
          return (
            <span
              key={`${beat.syllable}-${i}`}
              className={cn(
                "inline-flex flex-col items-center gap-1",
                mismatch && "rounded-lg ring-2 ring-vermilion ring-offset-1 ring-offset-surface",
              )}
            >
              <span
                className={cn(
                  "rounded-full bg-indigo",
                  size,
                  beat.stress === 0 && "bg-ink-3/40",
                )}
              />
              <span className="max-w-[3rem] truncate text-[10px] text-ink-3">
                {beat.syllable}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

function findMismatches(
  target: StressBeat[],
  produced: StressBeat[],
): Set<number> {
  const mismatches = new Set<number>();
  const len = Math.min(target.length, produced.length);
  for (let i = 0; i < len; i++) {
    if (target[i].stress !== produced[i].stress) mismatches.add(i);
  }
  return mismatches;
}

export function RhythmStrip({
  targetBeats,
  producedBeats,
  rhythm,
  captionJa,
  showProduced = true,
  className,
}: RhythmStripProps) {
  const target = rhythm?.targetBeats ?? targetBeats ?? [];
  const produced = rhythm?.producedBeats ?? producedBeats ?? [];
  const caption = rhythm?.captionJa ?? captionJa;
  const mismatches =
    showProduced && produced.length > 0
      ? findMismatches(target, produced)
      : new Set<number>();

  if (target.length === 0) return null;

  return (
    <div className={cn("space-y-3 rounded-xl bg-surface-sunk/60 p-4", className)}>
      <BeatRow beats={target} label={showProduced ? "ネイティブ" : undefined} />
      {showProduced && produced.length > 0 ? (
        <BeatRow
          beats={produced}
          label="あなた"
          mismatchIndices={mismatches}
        />
      ) : null}
      {caption ? (
        <p className="text-sm leading-loose text-ink-2">{caption}</p>
      ) : null}
    </div>
  );
}
