"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  LEVELS,
  levelRank,
  nextLevel,
  prevLevel,
  type Level,
} from "@/lib/levels";
import { getProfile, updateProfile } from "@/lib/services/profile";
import { medianCefrEstimate } from "@/lib/storage/level-history";

export function LevelRecalibrationPrompt() {
  const [currentLevel, setCurrentLevel] = useState<Level | null>(null);
  const [suggestion, setSuggestion] = useState<"up" | "down" | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    getProfile().then((p) => {
      setCurrentLevel(p.level);
      const median = medianCefrEstimate(10);
      if (!median) return;

      const diff = levelRank(median) - levelRank(p.level);
      if (diff >= 1) setSuggestion("up");
      else if (diff <= -1) setSuggestion("down");
    });
  }, []);

  if (!currentLevel || !suggestion || dismissed) return null;

  const target =
    suggestion === "up" ? nextLevel(currentLevel)! : prevLevel(currentLevel)!;

  return (
    <Card className="mb-6 border-indigo/30 bg-indigo-50/50">
      {suggestion === "up" ? (
        <>
          <p className="font-display text-lg text-indigo">レベルアップ！</p>
          <p className="mt-2 text-sm text-ink-2">
            最近の会話、{LEVELS[target].nicknameJa}（{LEVELS[target].cefr}
            ）レベルで話せています。
          </p>
        </>
      ) : (
        <>
          <p className="font-display text-lg text-ink">少し難しすぎますか？</p>
          <p className="mt-2 text-sm text-ink-2">
            最近の会話は {LEVELS[target].nicknameJa} 向けの内容の方が合いそうです。
          </p>
        </>
      )}
      <div className="mt-4 flex gap-2">
        <Button
          size="sm"
          onClick={async () => {
            await updateProfile({ level: target });
            setDismissed(true);
          }}
        >
          {suggestion === "up" ? "レベルを上げる" : "レベルを下げる"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setDismissed(true)}>
          このまま
        </Button>
      </div>
    </Card>
  );
}
