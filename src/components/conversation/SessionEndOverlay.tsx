"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { DURATION, EASE_OUT } from "@/lib/motion";

interface SessionEndOverlayProps {
  show: boolean;
  title?: string;
  subtitle?: string;
}

export function SessionEndOverlay({
  show,
  title = "時間です",
  subtitle = "結果をまとめています…",
}: SessionEndOverlayProps) {
  const reduce = useReducedMotion();

  if (reduce) {
    if (!show) return null;
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-washi/95"
        role="status"
        aria-live="polite"
      >
        <div className="px-6 text-center">
          <p className="font-display text-2xl text-ink">{title}</p>
          <p className="mt-2 text-sm text-ink-2">{subtitle}</p>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          key="session-end"
          className="fixed inset-0 z-50 flex items-center justify-center bg-washi/95 backdrop-blur-sm"
          role="status"
          aria-live="polite"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 1 }}
          transition={{ duration: DURATION.normal, ease: EASE_OUT }}
        >
          <motion.div
            className="px-6 text-center"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION.normal, ease: EASE_OUT, delay: 0.08 }}
          >
            <p className="font-display text-2xl text-ink">{title}</p>
            <p className="mt-2 text-sm text-ink-2">{subtitle}</p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
