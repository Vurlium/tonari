"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ScoreDialPair } from "@/components/practice/ScoreDialPair";
import { RewriteCard } from "@/components/feedback/RewriteCard";
import { Button } from "@/components/ui/button";
import { endSession } from "@/lib/services/conversation";
import type { SessionSummary } from "@/lib/types";

function TalkReviewContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId") ?? "conv-default";
  const [summary, setSummary] = useState<SessionSummary | null>(null);

  useEffect(() => {
    endSession(sessionId).then(setSummary);
  }, [sessionId]);

  if (!summary) {
    return <div className="h-64 animate-pulse rounded-xl bg-surface-sunk" />;
  }

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-semibold">フリートークレポート</h1>
      <ScoreDialPair clarity={summary.clarity} naturalness={summary.naturalness} />
      <p className="text-sm text-ink-2">会話が途切れた回数: 1</p>
      {summary.rewrites.map((r) => (
        <RewriteCard key={r.id} rewrite={r} />
      ))}
      <div className="flex flex-col gap-2">
        <Button asChild><Link href="/talk">もう一度話す</Link></Button>
        <Button variant="secondary" asChild><Link href="/home">ホーム</Link></Button>
      </div>
    </div>
  );
}

export default function TalkReviewPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-surface-sunk" />}>
      <TalkReviewContent />
    </Suspense>
  );
}
