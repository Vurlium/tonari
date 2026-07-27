"use client";

import { motion } from "framer-motion";
import { useWaveform } from "@/lib/audio/useWaveform";
import { cn } from "@/lib/utils";

interface WaveformProps {
  live?: boolean;
  amplitude?: number;
  barCount?: number;
  className?: string;
  colorClassName?: string;
}

export function Waveform({
  live = false,
  amplitude = 0,
  barCount = 32,
  className,
  colorClassName = "bg-indigo",
}: WaveformProps) {
  const bars = useWaveform({ barCount, amplitude, live });

  return (
    <div
      className={cn("flex h-10 items-end justify-center gap-[3px]", className)}
      aria-hidden
    >
      {bars.map((level, i) => (
        <motion.span
          key={i}
          className={cn("w-1 rounded-full", colorClassName)}
          animate={{ height: `${Math.max(8, level * 100)}%`, opacity: 0.35 + level * 0.65 }}
          transition={{ duration: live ? 0.08 : 0.3 }}
        />
      ))}
    </div>
  );
}
