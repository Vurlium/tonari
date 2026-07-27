"use client";

import { Globe } from "lucide-react";
import { accentVariantNote, getAccentInfo } from "@/lib/accents";
import type { Accent } from "@/lib/types";

interface AccentVariantNoteProps {
  accent: Accent;
  /** PhonemeGroup slug. */
  slug: string;
}

/**
 * Shown on a sound drill when the target for the learner's chosen variety
 * differs from General American — the case where a "correct" production would
 * otherwise look like a mistake.
 */
export function AccentVariantNote({ accent, slug }: AccentVariantNoteProps) {
  const note = accentVariantNote(accent, slug);
  if (!note) return null;

  const info = getAccentInfo(accent);

  return (
    <aside className="rounded-lg border border-gold/40 bg-gold-50 p-3">
      <p className="flex items-center gap-1.5 text-xs font-medium text-ink">
        <Globe className="h-3.5 w-3.5 shrink-0" />
        {info.labelJa}を目標にしています
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{note}</p>
    </aside>
  );
}
