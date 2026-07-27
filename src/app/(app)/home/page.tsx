"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SectionLabel } from "@/components/layout/PageHeader";
import { StreakRing } from "@/components/progress/StreakRing";
import { ScoreDialPair } from "@/components/practice/ScoreDialPair";
import { ScoreDelta } from "@/components/feedback/ScoreDelta";
import { WeakSoundList } from "@/components/feedback/WeakSoundList";
import { RewriteCard } from "@/components/feedback/RewriteCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/common/LoadingState";
import { useSession } from "@/providers/app-provider";
import { getProfile } from "@/lib/services/profile";
import { getRecommended } from "@/lib/services/scenarios";
import { getResumableSession } from "@/lib/services/session";
import { MASTERY_PROFILE, PHONEME_GROUPS } from "@/lib/fixtures";
import { PROGRESS_STATS } from "@/lib/fixtures";
import { greetingJa } from "@/lib/utils";
import type { Scenario, UserProfile } from "@/lib/types";

export default function HomePage() {
  const { session: resumableSession, hasResumableSession } = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getProfile(), getRecommended(), getResumableSession()])
      .then(([p, s]) => {
        setProfile(p);
        setScenarios(s.slice(0, 4));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const weakSounds = MASTERY_PROFILE.filter((m) => m.status === "weak" || (m.score !== null && m.score < 65))
    .slice(0, 3)
    .map((m) => {
      const g = PHONEME_GROUPS.find((pg) => pg.slug === m.slug);
      return {
        slug: m.slug,
        ipa: g?.displayIpa ?? m.slug,
        nicknameJa: g?.nicknameJa ?? "",
        score: m.score,
      };
    });

  const stats = PROGRESS_STATS;
  const completedToday = false;

  if (loading) {
    return (
      <>
        <Skeleton className="mb-6 h-10 w-2/3" />
        <Skeleton className="h-48 w-full" />
      </>
    );
  }

  return (
    <>
      <div className="mb-8 flex items-end justify-between border-b border-border pb-4">
        <div>
          <p className="eyebrow mb-2" lang="en">
            Today
          </p>
          <h1 className="text-2xl font-semibold leading-tight text-ink">
            {greetingJa(profile?.displayName ?? "ゲスト")}
          </h1>
        </div>
        <StreakRing days={stats.streakDays} size={48} showLabel={false} />
      </div>

      {hasResumableSession && resumableSession ? (
        <Card className="mb-6 border-indigo/30 bg-indigo-50">
          <p className="text-sm text-indigo">
            途中のセッションがあります — ステップ{" "}
            {resumableSession.currentPhaseIndex + 1} / 5
          </p>
          <Button className="mt-3" asChild>
            <Link href="/practice/today">続ける</Link>
          </Button>
        </Card>
      ) : null}

      <Card
        className={
          completedToday ? "border-moss/30 bg-moss-50" : "mb-8 border-border-strong p-5"
        }
      >
        <p className="eyebrow" lang="en">
          Session
        </p>
        <p className="mt-2 text-lg font-medium leading-snug text-ink">
          カフェでの雑談
        </p>
        <p className="mt-1 text-xs text-ink-3">約5分 · /r/ vs /l/ · 子音連結</p>
        <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 border-t border-border pt-3">
          {["ウォームアップ", "ドリル", "会話", "自然さ", "まとめ"].map((p, i) => (
            <span
              key={p}
              className="flex items-center gap-1.5 text-[10px] text-ink-3"
            >
              <span className="font-en tabular-nums">{`0${i + 1}`}</span>
              {p}
            </span>
          ))}
        </div>
        <Button size="lg" className="mt-5 w-full" asChild>
          <Link href="/practice/today">今日の練習をはじめる</Link>
        </Button>
      </Card>

      {stats.clarityTrend.length > 0 ? (
        <section className="mb-8">
          <SectionLabel en="This week">今週のスナップショット</SectionLabel>
          <ScoreDialPair
            clarity={stats.clarityTrend.at(-1)?.score ?? null}
            naturalness={stats.naturalnessTrend.at(-1)?.score ?? null}
          />
          <div className="mt-2 flex gap-2">
            <ScoreDelta delta={3} label="通じる" />
            <ScoreDelta delta={1} label="自然さ" />
          </div>
        </section>
      ) : (
        <Card className="mb-6 text-center text-sm text-ink-2">
          最初の練習をすると、ここに弱点が表示されます
        </Card>
      )}

      {weakSounds.length > 0 ? (
        <section className="mb-8">
          <SectionLabel
            en="Weak sounds"
            action={
              <Link href="/sounds" className="text-xs text-indigo">
                すべて見る
              </Link>
            }
          >
            苦手な音
          </SectionLabel>
          <WeakSoundList
            items={weakSounds}
            onSelect={(slug) => {
              window.location.href = `/sounds/${slug}`;
            }}
          />
        </section>
      ) : null}

      <section className="mb-8">
        <SectionLabel en="Scenarios">シナリオを続ける</SectionLabel>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {scenarios.map((s) => (
            <Link key={s.slug} href={`/scenarios/${s.slug}`} className="min-w-[200px] shrink-0">
              <Card>
                <p className="font-medium text-ink">{s.titleJa}</p>
                <p className="font-en text-xs text-ink-3" lang="en">{s.situationEn}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <SectionLabel en="Phrase of the day">今日のフレーズ</SectionLabel>
        <RewriteCard
          rewrite={{
            id: "potd",
            original: "I would like to purchase a coffee.",
            natural: "Can I get a coffee?",
            reasonJa: "purchase は店では使いません",
            register: "casual",
            impact: "high",
          }}
        />
      </section>

      <section>
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-ink-2">今週 4 / 5 日</span>
        </div>
        <Progress value={80} />
      </section>
    </>
  );
}
