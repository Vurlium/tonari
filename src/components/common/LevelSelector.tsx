"use client";

import { useCallback, useState } from "react";
import type { Level } from "@/lib/levels";
import { updateProfile } from "@/lib/services/profile";
import { resetTodaySession } from "@/lib/services/session";
import { useApp } from "@/providers/app-provider";
import { LevelTabBar } from "./LevelTabBar";

interface LevelSelectorProps {
  onLevelChange?: (level: Level) => void;
  variant?: "panel" | "inline";
  showPlacementLink?: boolean;
  className?: string;
}

export function LevelSelector({
  onLevelChange,
  variant = "panel",
  showPlacementLink = true,
  className,
}: LevelSelectorProps) {
  const { profile, updateProfile: updateAppProfile } = useApp();
  const [saving, setSaving] = useState(false);

  const handleChange = useCallback(
    async (level: Level) => {
      if (level === profile.level) return;
      setSaving(true);
      try {
        const updated = await updateProfile({ level });
        updateAppProfile({ level: updated.level });
        await resetTodaySession();
        onLevelChange?.(updated.level);
      } finally {
        setSaving(false);
      }
    },
    [profile.level, updateAppProfile, onLevelChange],
  );

  return (
    <LevelTabBar
      value={profile.level}
      onChange={(level) => void handleChange(level)}
      disabled={saving}
      variant={variant}
      showPlacementLink={showPlacementLink}
      className={className}
    />
  );
}
