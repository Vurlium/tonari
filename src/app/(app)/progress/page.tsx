"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BigStat,
  PageHeader,
  SectionLabel,
} from "@/components/layout/PageHeader";
import { StreakRing } from "@/components/progress/StreakRing";
import { MasteryGrid } from "@/components/progress/MasteryGrid";
import { TrendChart } from "@/components/progress/TrendChart";
import { AchievementBadge } from "@/components/progress/AchievementBadge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getStats } from "@/lib/services/progress";
import { getMastery } from "@/lib/services/pronunciation";
import { ACHIEVEMENTS, getPhonemeGroup } from "@/lib/fixtures";
import { formatScore } from "@/lib/utils";
import type { PhonemeMastery, ProgressStats } from "@/lib/types";

/** Slugs are internal ("r-l"); learners know these sounds by their IPA. */
function phonemeLabel(slug: string): string {
  return getPhonemeGroup(slug)?.displayIpa ?? slug;
}

export default function ProgressPage() {
  const [stats, setStats] = useState<ProgressStats | null>(null);
  const [mastery, setMastery] = useState<PhonemeMastery[]>([]);
  const [range, setRange] = useState<"30d" | "90d">("30d");

  useEffect(() => {
    Promise.all([
      getStats(range === "30d" ? "30d" : "90d"),
      getMastery(),
    ]).then(([s, m]) => {
      setStats(s);
      setMastery(m);
    });
  }, [range]);

  if (!stats) {
    return <div className="h-64 animate-pulse rounded-xl bg-surface-sunk" />;
  }

  if (stats.history.length < 3) {
    return (
      <>
        <PageHeader title="記録" eyebrow="Progress" />
        <p className="max-w-sm text-sm leading-relaxed text-ink-2">
          3回セッションを完了すると、ここに統計が表示されます
        </p>
      </>
    );
  }

  const improved = mastery.filter((m) => m.score !== null && m.score >= 75).slice(0, 3);
  const weak = mastery.filter((m) => m.status === "weak").slice(0, 3);

  return (
    <>
      <PageHeader title="記録" eyebrow="Progress" description="成長の軌跡" />

      {/* Ring off-axis against the speaking total, rather than centred alone */}
      <div className="mb-10 grid grid-cols-12 items-center gap-x-6 border-b border-border pb-8">
        <BigStat
          en="Spoken"
          value={Math.round(stats.totalSpeakingSeconds / 60)}
          unit="分"
          className="col-span-7 md:col-span-5"
        />
        <div className="col-span-5 flex justify-end md:col-span-4 md:col-start-9">
          <StreakRing days={stats.streakDays} />
        </div>
      </div>

      <SectionLabel en="Trend">スコアの推移</SectionLabel>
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

      <section className="mt-10">
        <SectionLabel en="Sound map">音のマップ</SectionLabel>
        <MasteryGrid mastery={stats.mastery} compact />
      </section>

      <div className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2">
        <section>
          <SectionLabel en="Gained">伸びた音</SectionLabel>
          <dl className="divide-y divide-border">
            {improved.map((m) => (
              <div
                key={m.slug}
                className="flex items-baseline justify-between py-2.5"
              >
                <dt className="font-brand text-sm tracking-wide text-ink">
                  {phonemeLabel(m.slug)}
                </dt>
                <dd className="font-brand text-sm tabular-nums text-moss">
                  {formatScore(m.score!)}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <SectionLabel en="Still weak">まだ苦手な音</SectionLabel>
          <dl className="divide-y divide-border">
            {weak.map((m) => (
              <div
                key={m.slug}
                className="flex items-baseline justify-between py-2.5"
              >
                <dt className="font-brand text-sm tracking-wide text-ink">
                  {phonemeLabel(m.slug)}
                </dt>
                <dd className="font-brand text-sm tabular-nums text-vermilion">
                  {m.score !== null ? formatScore(m.score) : "—"}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section className="mt-10">
        <SectionLabel en="History">セッション履歴</SectionLabel>
        <div className="divide-y divide-border">
          {stats.history.map((h) => (
            <Link
              key={h.sessionId}
              href={`/practice/summary?sessionId=${h.sessionId}`}
              className="flex items-baseline justify-between gap-4 py-3 transition-colors hover:text-indigo"
            >
              <span className="text-sm text-ink">{h.headlineJa}</span>
              <span className="shrink-0 font-brand text-xs tabular-nums text-ink-3">
                {formatScore(h.clarity)} / {formatScore(h.naturalness)}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <SectionLabel en="Milestones">実績</SectionLabel>
        <div className="grid gap-2 sm:grid-cols-2">
          {ACHIEVEMENTS.map((a) => (
            <AchievementBadge key={a.id} achievement={a} />
          ))}
        </div>
      </section>
    </>
  );
}
