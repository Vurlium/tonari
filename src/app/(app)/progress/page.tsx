"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { StreakRing } from "@/components/progress/StreakRing";
import { MasteryGrid } from "@/components/progress/MasteryGrid";
import { TrendChart } from "@/components/progress/TrendChart";
import { AchievementBadge } from "@/components/progress/AchievementBadge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getStats } from "@/lib/services/progress";
import { ACHIEVEMENTS, MASTERY_PROFILE } from "@/lib/fixtures";
import { formatScore } from "@/lib/utils";
import type { ProgressStats } from "@/lib/types";

export default function ProgressPage() {
  const [stats, setStats] = useState<ProgressStats | null>(null);
  const [range, setRange] = useState<"30d" | "90d">("30d");

  useEffect(() => {
    getStats(range === "30d" ? "30d" : "90d").then(setStats);
  }, [range]);

  if (!stats) {
    return <div className="h-64 animate-pulse rounded-xl bg-surface-sunk" />;
  }

  if (stats.history.length < 3) {
    return (
      <Card className="text-center">
        <PageHeader title="記録" eyebrow="Progress" />
        <p className="text-sm text-ink-2">
          3回セッションを完了すると、ここに統計が表示されます
        </p>
      </Card>
    );
  }

  const improved = MASTERY_PROFILE.filter((m) => m.score !== null && m.score >= 75).slice(0, 3);
  const weak = MASTERY_PROFILE.filter((m) => m.status === "weak").slice(0, 3);

  return (
    <>
      <PageHeader title="記録" eyebrow="Progress" description="成長の軌跡" />
      <div className="mb-8 flex justify-center">
        <StreakRing days={stats.streakDays} />
      </div>
      <Tabs value={range} onValueChange={(v) => setRange(v as typeof range)}>
        <TabsList>
          <TabsTrigger value="30d">30日</TabsTrigger>
          <TabsTrigger value="90d">90日</TabsTrigger>
        </TabsList>
        <TabsContent value={range}>
          <TrendChart
            clarity={stats.clarityTrend}
            naturalness={stats.naturalnessTrend}
          />
        </TabsContent>
      </Tabs>
      <section className="mt-8">
        <h2 className="mb-2 text-sm font-medium text-ink-2">話した時間</h2>
        <p className="text-2xl font-semibold text-indigo">
          {Math.round(stats.totalSpeakingSeconds / 60)} 分
        </p>
      </section>
      <section className="mt-8">
        <h2 className="mb-3 text-sm font-medium text-ink-2">音のマップ</h2>
        <MasteryGrid mastery={stats.mastery} compact />
      </section>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Card>
          <h3 className="text-sm font-medium text-moss">伸びた音</h3>
          {improved.map((m) => (
            <p key={m.slug} className="mt-2 text-sm">
              {m.slug}: {formatScore(m.score!)}
            </p>
          ))}
        </Card>
        <Card>
          <h3 className="text-sm font-medium text-vermilion">まだ苦手な音</h3>
          {weak.map((m) => (
            <p key={m.slug} className="mt-2 text-sm">
              {m.slug}: {m.score !== null ? formatScore(m.score) : "—"}
            </p>
          ))}
        </Card>
      </div>
      <section className="mt-8">
        <h2 className="mb-3 text-sm font-medium text-ink-2">セッション履歴</h2>
        {stats.history.map((h) => (
          <Link key={h.sessionId} href={`/practice/summary?sessionId=${h.sessionId}`}>
            <Card className="mb-2 flex justify-between">
              <span className="text-sm">{h.headlineJa}</span>
              <span className="text-xs text-ink-3">
                {formatScore(h.clarity)} / {formatScore(h.naturalness)}
              </span>
            </Card>
          </Link>
        ))}
      </section>
      <section className="mt-8">
        <h2 className="mb-3 text-sm font-medium text-ink-2">実績</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {ACHIEVEMENTS.map((a) => (
            <AchievementBadge key={a.id} achievement={a} />
          ))}
        </div>
      </section>
    </>
  );
}
