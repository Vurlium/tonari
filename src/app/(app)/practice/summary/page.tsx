"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ScoreDialPair } from "@/components/practice/ScoreDialPair";
import { ScoreDelta } from "@/components/feedback/ScoreDelta";
import { RewriteCard } from "@/components/feedback/RewriteCard";
import { StreakRing } from "@/components/progress/StreakRing";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatScore } from "@/lib/utils";
import { getSummary } from "@/lib/services/progress";
import type { SessionSummary } from "@/lib/types";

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
    <div className="space-y-8">
      <h1 className="text-xl font-semibold text-ink">{summary.headlineJa}</h1>
      <ScoreDialPair clarity={summary.clarity} naturalness={summary.naturalness} />
      <div className="flex gap-2">
        <ScoreDelta delta={summary.clarityDelta} label="通じる" />
        <ScoreDelta delta={summary.naturalnessDelta} label="自然さ" />
      </div>
      <section>
        <h2 className="mb-3 text-sm font-medium text-ink-2">音の変化</h2>
        {summary.soundsPracticed.map((s) => (
          <div key={s.slug} className="mb-2 flex items-center gap-2">
            <span className="w-16 text-sm">{s.slug}</span>
            <div className="h-2 flex-1 rounded-full bg-surface-sunk">
              <div
                className="h-full rounded-full bg-moss"
                style={{ width: `${s.after}%` }}
              />
            </div>
            <span className="text-xs text-ink-3">
              {s.before !== null ? formatScore(s.before) : "—"} → {formatScore(s.after)}
            </span>
          </div>
        ))}
      </section>
      {summary.rewrites.map((r) => (
        <RewriteCard key={r.id} rewrite={r} />
      ))}
      <Card className="flex items-center gap-4 border-gold/30 bg-gold-50">
        <StreakRing days={summary.streakAfter} size={56} />
        <div>
          <p className="font-medium text-gold">+{summary.xpEarned} XP</p>
          <p className="text-sm text-ink-2">{summary.speakingSeconds}秒話しました</p>
        </div>
      </Card>
      <Card>
        <p className="text-sm font-medium text-ink">明日の予定</p>
        <p className="mt-1 text-sm text-ink-2">{summary.tomorrowPreviewJa}</p>
      </Card>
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
