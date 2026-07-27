"use client";

import { useEffect, useMemo, useState } from "react";

interface UseWaveformOptions {
  barCount?: number;
  amplitude?: number;
  live?: boolean;
  seed?: number[];
}

function seededBars(count: number, seed?: number[]): number[] {
  if (seed && seed.length === count) return seed;
  return Array.from({ length: count }, (_, i) => {
    const base = 0.15 + ((i * 17) % 11) / 20;
    return Math.min(1, base);
  });
}

export function useWaveform({
  barCount = 32,
  amplitude = 0,
  live = false,
  seed,
}: UseWaveformOptions = {}) {
  const [bars, setBars] = useState<number[]>(() => seededBars(barCount, seed));

  const staticBars = useMemo(
    () => seededBars(barCount, seed),
    [barCount, seed],
  );

  useEffect(() => {
    if (!live) {
      setBars(staticBars);
      return;
    }

    const id = window.setInterval(() => {
      setBars((prev) =>
        prev.map((_, i) => {
          const jitter = Math.random() * 0.35;
          const centerBoost = 1 - Math.abs(i - barCount / 2) / (barCount / 2);
          const level = Math.min(
            1,
            0.08 + amplitude * (0.5 + centerBoost * 0.5) + jitter * amplitude,
          );
          return level;
        }),
      );
    }, 80);

    return () => window.clearInterval(id);
  }, [amplitude, barCount, live, staticBars]);

  return bars;
}
