"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SectionLabel } from "@/components/layout/PageHeader";
import { ScoreDialPair } from "@/components/practice/ScoreDialPair";
import { ScoreDelta } from "@/components/feedback/ScoreDelta";
import { RewriteCard } from "@/components/feedback/RewriteCard";
import { StreakRing } from "@/components/progress/StreakRing";
import { Button } from "@/components/ui/button";
import { getPhonemeGroup } from "@/lib/fixtures";
import { formatScore } from "@/lib/utils";
import { getSummary } from "@/lib/services/progress";
import type { SessionSummary } from "@/lib/types";

/** Slugs are internal ("r-l"); learners know these sounds by their IPA. */
function phonemeLabel(slug: string): string {
  return getPhonemeGroup(slug)?.displayIpa ?? slug;
}

function SummaryContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId") ?? "session-default";
  const [summary, setSummary] = useState<SessionSummary | null>(null);

  useEffect(() => {
    getSummary(sessionId).then(setSummary);
  }, [sessionId]);

  if (!summary) {
    return <div className="animate-pulse h-64 rounded-xl bg-surface-sunk" />;
  }

  return (
    <div className="space-y-10">
      <header className="border-b border-border pb-6">
        <p className="eyebrow" lang="en">
          Session complete
        </p>
        <h1 className="mt-3 font-display text-2xl leading-snug text-ink">
          {summary.headlineJa}
        </h1>
      </header>
      <ScoreDialPair clarity={summary.clarity} naturalness={summary.naturalness} />
      <div className="flex gap-2">
        <ScoreDelta delta={summary.clarityDelta} label="通じる" />
        <ScoreDelta delta={summary.naturalnessDelta} label="自然さ" />
      </div>
      <section>
        <SectionLabel en="Sounds">音の変化</SectionLabel>
        <div className="divide-y divide-border">
          {summary.soundsPracticed.map((s) => (
            <div key={s.slug} className="flex items-center gap-4 py-3">
              <span className="w-16 shrink-0 font-brand text-sm tracking-wide text-ink">
                {phonemeLabel(s.slug)}
              </span>
              <div className="h-1 flex-1 rounded-full bg-surface-sunk">
                <div
                  className="h-full rounded-full bg-moss"
                  style={{ width: `${s.after}%` }}
                />
              </div>
              <span className="shrink-0 font-brand text-xs tabular-nums text-ink-3">
                {s.before !== null ? formatScore(s.before) : "—"} →{" "}
                <span className="text-ink">{formatScore(s.after)}</span>
              </span>
            </div>
          ))}
        </div>
      </section>
      {summary.rewrites.map((r) => (
        <RewriteCard key={r.id} rewrite={r} />
      ))}

      {/* Reward and tomorrow's plan share one ruled band — two tinted cards
          stacked here made the end of the session feel busiest */}
      <div className="grid grid-cols-12 items-center gap-x-6 gap-y-6 border-y border-border py-6">
        <div className="col-span-12 flex items-center gap-4 sm:col-span-5">
          <StreakRing days={summary.streakAfter} size={56} showLabel={false} />
          <div>
            <p className="font-brand text-2xl font-light leading-none text-gold">
              +{summary.xpEarned}
              <span className="ml-1 text-xs tracking-widest">XP</span>
            </p>
            <p className="mt-1.5 text-xs text-ink-3">
              {summary.speakingSeconds}秒話しました
            </p>
          </div>
        </div>
        <div className="col-span-12 sm:col-span-6 sm:col-start-7">
          <p className="eyebrow" lang="en">
            Tomorrow
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">
            {summary.tomorrowPreviewJa}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Button asChild><Link href="/home">ホームに戻る</Link></Button>
        {summary.soundsPracticed[0] ? (
          <Button variant="secondary" asChild>
            <Link href={`/sounds/${summary.soundsPracticed[0].slug}`}>
              弱点を追加練習
            </Link>
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export default function PracticeSummaryPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-surface-sunk" />}>
      <SummaryContent />
    </Suspense>
  );
}
