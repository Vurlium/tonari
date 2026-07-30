"use client";

import { Volume2, VolumeX } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useApp } from "@/providers/app-provider";

export function SilentModeToggle({ compact }: { compact?: boolean }) {
  const { silentMode, setSilentMode } = useApp();
  const Icon = silentMode ? VolumeX : Volume2;
  const label = silentMode ? "サイレントモード（オン）" : "音声オン";

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => setSilentMode(!silentMode)}
        className={`rounded-lg p-2 ${silentMode ? "bg-indigo-50 text-indigo" : "text-ink-3"}`}
        aria-label={label}
        aria-pressed={silentMode}
        title={label}
      >
        <Icon className="h-5 w-5" />
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Switch
        id="silent-mode"
        checked={silentMode}
        onCheckedChange={setSilentMode}
      />
      <Label htmlFor="silent-mode" className="text-xs">
        サイレント
      </Label>
    </div>
  );
}

export function SilentModeBanner() {
  const { silentMode } = useApp();
  if (!silentMode) return null;
  return (
    <div className="bg-indigo-50 px-4 py-1.5 text-center text-xs text-indigo">
      サイレントモード：声を出さずに練習しています
    </div>
  );
}
