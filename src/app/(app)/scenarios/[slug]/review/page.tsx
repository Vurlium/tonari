"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { ScoreDialPair } from "@/components/practice/ScoreDialPair";
import { RewriteCard } from "@/components/feedback/RewriteCard";
import { RhythmStrip } from "@/components/practice/RhythmStrip";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
    <div className="space-y-8">
      <h1 className="text-xl font-semibold">会話レポート</h1>
      <section>
        <h2 className="mb-3 text-sm font-medium text-ink-2">目標</h2>
        {goals.map((g) => (
          <div key={g.id} className="mb-2 flex items-center gap-2 text-sm">
            <span className={g.status === "met" ? "text-moss" : "text-ink-3"}>
              {g.status === "met" ? "✓" : "○"}
            </span>
            {g.labelJa}
          </div>
        ))}
      </section>
      <ScoreDialPair clarity={summary.clarity} naturalness={summary.naturalness} />
      <section>
        <h2 className="mb-3 text-sm font-medium text-ink-2">自然さのハイライト</h2>
        {summary.rewrites.map((r) => (
          <RewriteCard key={r.id} rewrite={r} />
        ))}
      </section>
      <section>
        <h2 className="mb-3 text-sm font-medium text-ink-2">リズム</h2>
        <RhythmStrip captionJa="機能語を弱く言えていません" />
      </section>
      <details>
        <summary className="cursor-pointer text-sm text-indigo">全文トランスクリプト</summary>
        <Card className="mt-2 text-sm text-ink-2">（会話の全文がここに表示されます）</Card>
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
