"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FadeUp, DrawRule } from "@/components/motion/Reveal";
import { SectionLabel } from "@/components/layout/PageHeader";
import { StreakRing } from "@/components/progress/StreakRing";
import { ScoreDialPair } from "@/components/practice/ScoreDialPair";
import { ScoreDelta } from "@/components/feedback/ScoreDelta";
import { WeakSoundList } from "@/components/feedback/WeakSoundList";
import { RewriteCard } from "@/components/feedback/RewriteCard";
import { LevelSelector } from "@/components/common/LevelSelector";
import { ScenarioIllustration } from "@/components/scenarios/ScenarioIllustration";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/common/LoadingState";
import { useSession, useApp } from "@/providers/app-provider";
import { getProfile } from "@/lib/services/profile";
import { getRecommended } from "@/lib/services/scenarios";
import { getResumableSession } from "@/lib/services/session";
import { getMastery } from "@/lib/services/pronunciation";
import { PHONEME_GROUPS } from "@/lib/fixtures";
import { PROGRESS_STATS } from "@/lib/fixtures";
import { getConfusionInsights } from "@/lib/storage/attempts";
import { cn, greetingJa } from "@/lib/utils";
import { LevelRecalibrationPrompt } from "@/components/common/LevelRecalibrationPrompt";
import type { Scenario, SessionPhase, UserProfile } from "@/lib/types";

const PHASE_NAMES_JA: Record<SessionPhase, string> = {
  warmup: "ウォームアップ",
  drill: "発音ドリル",
  dialogue: "会話",
  naturalness: "自然さ",
  wrapup: "まとめ",
};

const PHASE_ORDER: SessionPhase[] = [
  "warmup",
  "drill",
  "dialogue",
  "naturalness",
  "wrapup",
];

export default function HomePage() {
  const { session: resumableSession, hasResumableSession } = useSession();
  const { profile: appProfile } = useApp();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [mastery, setMastery] = useState<Awaited<ReturnType<typeof getMastery>>>([]);
  const [insights, setInsights] = useState<ReturnType<typeof getConfusionInsights>>([]);

  useEffect(() => {
    Promise.all([getProfile(), getRecommended(), getResumableSession(), getMastery()])
      .then(([p, s, , m]) => {
        setProfile(p);
        setScenarios(s.slice(0, 4));
        setMastery(m);
        setInsights(getConfusionInsights(3));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [appProfile.level]);

  const weakSounds = mastery
    .filter((m) => m.status === "weak" || (m.score !== null && m.score < 65))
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

  const sessionPhase = resumableSession
    ? resumableSession.phases[resumableSession.currentPhaseIndex]?.phase
    : null;

  return (
    <>
      <FadeUp>
        <div className="mb-8 flex items-end justify-between gap-4">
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
        <DrawRule className="mb-8" />
      </FadeUp>

      {profile ? (
        <section className="mb-8">
          <LevelSelector
            onLevelChange={() => getProfile().then(setProfile)}
          />
        </section>
      ) : null}

      <LevelRecalibrationPrompt />

      <FadeUp delay={0.06}>
        <Card
          className={cn(
            "mb-10 p-5",
            completedToday ? "border-moss/30 bg-moss-50" : "border-border-strong",
          )}
        >
          <div className="flex items-baseline justify-between gap-3">
            <p className="eyebrow" lang="en">
              Session
            </p>
            {hasResumableSession && resumableSession ? (
              <span className="font-brand text-[11px] tabular-nums text-ink-3">
                {resumableSession.currentPhaseIndex + 1} / {PHASE_ORDER.length}
              </span>
            ) : null}
          </div>

          {hasResumableSession && resumableSession ? (
            <>
              <p className="mt-2 text-lg font-medium leading-snug text-ink">
                {resumableSession.themeJa}
              </p>
              <p className="mt-1 text-xs text-ink-3">
                途中のセッション ·{" "}
                {sessionPhase ? PHASE_NAMES_JA[sessionPhase] : ""}から再開
              </p>
            </>
          ) : (
            <>
              <p className="mt-2 text-lg font-medium leading-snug text-ink">
                カフェでの雑談
              </p>
              <p className="mt-1 text-xs text-ink-3">
                約5分 · /r/ vs /l/ · 子音連結
              </p>
            </>
          )}

          <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 border-t border-border pt-3">
            {PHASE_ORDER.map((p, i) => (
              <span
                key={p}
                className={cn(
                  "flex items-center gap-1.5 text-[10px]",
                  hasResumableSession &&
                    resumableSession &&
                    i === resumableSession.currentPhaseIndex
                    ? "text-indigo"
                    : "text-ink-3",
                )}
              >
                <span className="font-en tabular-nums">{`0${i + 1}`}</span>
                {PHASE_NAMES_JA[p]}
              </span>
            ))}
          </div>

          <Button size="lg" className="mt-5 w-full" asChild>
            <Link href="/practice/today">
              {hasResumableSession ? "続ける" : "今日の練習をはじめる"}
            </Link>
          </Button>
        </Card>
      </FadeUp>

      {stats.clarityTrend.length > 0 ? (
        <section className="mb-10">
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
        <Card className="mb-10 text-center text-sm text-ink-2">
          最初の練習をすると、ここに弱点が表示されます
        </Card>
      )}

      {weakSounds.length > 0 ? (
        <section className="mb-10">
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

      {insights.length > 0 ? (
        <section className="mb-10">
          <SectionLabel
            en="Patterns"
            action={
              <Link href="/check" className="text-xs text-indigo">
                発音チェック
              </Link>
            }
          >
            よくある混同
          </SectionLabel>
          <ul className="space-y-2">
            {insights.map((insight) => (
              <li key={`${insight.expectedIpa}-${insight.producedIpa}`}>
                <Link href={`/sounds/${insight.groupSlug}`}>
                  <Card className="p-3 transition-colors hover:border-indigo/40">
                    <p className="text-sm text-ink">{insight.messageJa}</p>
                    <p className="mt-1 text-xs text-ink-3">
                      {insight.count}回の練習で検出
                    </p>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mb-10">
        <SectionLabel en="Scenarios">シナリオを続ける</SectionLabel>
        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
          {scenarios.map((s, i) => (
            <Link
              key={s.slug}
              href={`/scenarios/${s.slug}`}
              className="min-w-[200px] shrink-0"
            >
              <Card className="h-full">
                <div className="mb-3 flex h-16 items-center justify-center rounded-lg bg-surface-sunk/60 px-3">
                  <ScenarioIllustration id={s.illustration} />
                </div>
                <p className="eyebrow" lang="en">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <p className="mt-2 font-medium leading-snug text-ink">
                  {s.titleJa}
                </p>
                <p
                  className="mt-1 font-en text-xs leading-relaxed text-ink-3"
                  lang="en"
                >
                  {s.situationEn}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="mb-10">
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
        <SectionLabel
          en="This week"
          action={
            <span className="font-brand text-xs tabular-nums text-ink-3">
              4 / 5
            </span>
          }
        >
          今週の習慣
        </SectionLabel>
        <Progress value={80} />
      </section>
    </>
  );
}
