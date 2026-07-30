"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { SectionLabel } from "@/components/layout/PageHeader";
import { ScoreDialPair } from "@/components/practice/ScoreDialPair";
import { RewriteCard } from "@/components/feedback/RewriteCard";
import { RhythmStrip } from "@/components/practice/RhythmStrip";
import { Button } from "@/components/ui/button";
import { endSession } from "@/lib/services/conversation";
import { getScenario } from "@/lib/services/scenarios";
import type { ScenarioGoal, SessionSummary } from "@/lib/types";

function ReviewContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params.slug as string;
  const sessionId = searchParams.get("sessionId") ?? "conv-default";
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [goals, setGoals] = useState<ScenarioGoal[]>([]);

  useEffect(() => {
    endSession(sessionId).then(setSummary);
    getScenario(slug).then((s) =>
      setGoals(s.goals.map((g) => ({ ...g, status: "met" as const }))),
    );
  }, [sessionId, slug]);

  if (!summary) {
    return <div className="h-64 animate-pulse rounded-xl bg-surface-sunk" />;
  }

  return (
    <div className="space-y-10">
      <header className="border-b border-border pb-6">
        <p className="eyebrow" lang="en">
          Conversation report
        </p>
        <h1 className="mt-3 font-display text-2xl leading-snug text-ink">
          {summary.headlineJa}
        </h1>
      </header>
      <section>
        <SectionLabel
          en="Goals"
          action={
            <span className="font-brand text-xs tabular-nums text-ink-3">
              {goals.filter((g) => g.status === "met").length}/{goals.length}
            </span>
          }
        >
          目標
        </SectionLabel>
        <ul className="divide-y divide-border">
          {goals.map((g) => (
            <li key={g.id} className="flex items-baseline gap-3 py-2.5 text-sm">
              <span
                className={
                  g.status === "met" ? "text-moss" : "text-ink-3"
                }
              >
                {g.status === "met" ? "✓" : "○"}
              </span>
              <span className="text-ink-2">{g.labelJa}</span>
            </li>
          ))}
        </ul>
      </section>
      <ScoreDialPair clarity={summary.clarity} naturalness={summary.naturalness} />
      <section>
        <SectionLabel en="Sounded more natural as">自然さのハイライト</SectionLabel>
        <div className="space-y-3">
          {summary.rewrites.map((r) => (
            <RewriteCard key={r.id} rewrite={r} />
          ))}
        </div>
      </section>
      <section>
        <SectionLabel en="Rhythm">リズム</SectionLabel>
        <RhythmStrip captionJa="機能語を弱く言えていません" />
      </section>
      <details className="border-t border-border pt-4">
        <summary className="cursor-pointer text-sm text-indigo">
          全文トランスクリプト
        </summary>
        <p className="mt-3 text-sm leading-relaxed text-ink-2">
          （会話の全文がここに表示されます）
        </p>
      </details>
      <div className="flex flex-col gap-2">
        <Button asChild>
          <Link href={`/scenarios/${slug}/room`}>もう一度この場面を</Link>
        </Button>
        <Button variant="secondary" asChild>
          <Link href="/sounds/th">弱点を練習</Link>
        </Button>
        <Button variant="ghost" asChild>
          <Link href="/home">ホーム</Link>
        </Button>
      </div>
    </div>
  );
}

export default function ScenarioReviewPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-surface-sunk" />}>
      <ReviewContent />
    </Suspense>
  );
}
