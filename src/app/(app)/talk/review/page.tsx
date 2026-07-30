"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ScoreDialPair } from "@/components/practice/ScoreDialPair";
import { RewriteCard } from "@/components/feedback/RewriteCard";
import { FadeUp, StaggerList, RevealItem } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { LevelRecalibrationPrompt } from "@/components/common/LevelRecalibrationPrompt";
import { endSession } from "@/lib/services/conversation";
import { DURATION, EASE_OUT } from "@/lib/motion";
import { formatScore } from "@/lib/utils";
import type { SessionSummary } from "@/lib/types";

function TalkReviewContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId") ?? "conv-default";
  const [summary, setSummary] = useState<SessionSummary | null>(null);

  useEffect(() => {
    endSession(sessionId).then(setSummary);
  }, [sessionId]);

  if (!summary) {
    return (
      <motion.div
        className="space-y-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: DURATION.fast, ease: EASE_OUT }}
      >
        <div className="h-24 animate-pulse rounded-xl bg-surface-sunk" />
        <div className="h-40 animate-pulse rounded-xl bg-surface-sunk" />
        <div className="h-32 animate-pulse rounded-xl bg-surface-sunk" />
      </motion.div>
    );
  }

  const turnScores = summary.turnScores ?? [];

  return (
    <motion.div
      className="space-y-10"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.normal, ease: EASE_OUT }}
    >
      <FadeUp>
        <header className="border-b border-border pb-6">
          <p className="eyebrow" lang="en">
            Free talk report
          </p>
          <h1 className="mt-3 font-display text-2xl leading-snug text-ink">
            {summary.headlineJa}
          </h1>
        </header>
      </FadeUp>

      <FadeUp delay={0.08}>
        <ScoreDialPair clarity={summary.clarity} naturalness={summary.naturalness} />
      </FadeUp>

      {turnScores.length > 0 ? (
        <FadeUp delay={0.1}>
          <section>
            <h2 className="eyebrow" lang="en">
              By turn
            </h2>
            <p className="mb-3 text-sm text-ink-2">各発話の採点結果</p>
            <ul className="divide-y divide-border rounded-xl border border-border">
              {turnScores.map((turn, index) => (
                <li key={turn.turnId} className="px-4 py-3">
                  <p className="font-en text-sm text-ink" lang="en">
                    {index + 1}. {turn.text}
                  </p>
                  <div className="mt-1 flex gap-4 text-xs text-ink-3">
                    <span>
                      通じる{" "}
                      <span className="font-brand tabular-nums text-ink">
                        {turn.clarity != null ? formatScore(turn.clarity) : "—"}
                      </span>
                    </span>
                    <span>
                      自然{" "}
                      <span className="font-brand tabular-nums text-ink">
                        {turn.naturalness != null
                          ? formatScore(turn.naturalness)
                          : "—"}
                      </span>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </FadeUp>
      ) : null}

      <LevelRecalibrationPrompt />

      <FadeUp delay={0.14}>
        <p className="flex items-baseline justify-between border-y border-border py-3 text-sm text-ink-2">
          会話が途切れた回数
          <span className="font-brand text-lg tabular-nums text-ink">
            {summary.breakdownCount ?? 0}
          </span>
        </p>
      </FadeUp>

      <StaggerList className="space-y-6">
        {summary.rewrites.map((r) => (
          <RevealItem key={r.id}>
            <RewriteCard rewrite={r} />
          </RevealItem>
        ))}
      </StaggerList>

      <FadeUp delay={0.2}>
        <div className="flex flex-col gap-2">
          <Button asChild>
            <Link href="/talk">もう一度話す</Link>
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/home">ホーム</Link>
          </Button>
        </div>
      </FadeUp>
    </motion.div>
  );
}

export default function TalkReviewPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-surface-sunk" />}>
      <TalkReviewContent />
    </Suspense>
  );
}
