"use client";

import { Lightbulb } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface LiveHintBarProps {
  hint: string;
  expanded?: boolean;
  onToggle?: () => void;
  className?: string;
}

export function LiveHintBar({
  hint,
  expanded = false,
  onToggle,
  className,
}: LiveHintBarProps) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ height: 40, opacity: 0.9 }}
        animate={{ height: expanded ? "auto" : 40, opacity: 1 }}
        className={cn(
          "overflow-hidden rounded-xl border border-gold/30 bg-gold-50",
          className,
        )}
      >
        <button
          type="button"
          onClick={onToggle}
          className="flex w-full items-start gap-2 px-4 py-2.5 text-left"
        >
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          <p
            className={cn(
              "text-sm leading-loose text-ink-2",
              !expanded && "line-clamp-1",
            )}
          >
            {hint}
          </p>
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
