"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { SessionShell } from "@/components/layout/SessionShell";
import { RecordWithPreview } from "@/components/practice/VoiceRecordControl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LEVELS } from "@/lib/levels";
import {
  aggregatePlacement,
  PLACEMENT_STEPS,
  runPlacementStep,
  type StepResult,
} from "@/lib/services/placement";
import { completeOnboarding, updateProfile } from "@/lib/services/profile";

export default function PlacementPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-surface-sunk" />}>
      <PlacementContent />
    </Suspense>
  );
}

function PlacementContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromOnboarding = searchParams.get("from") === "onboarding";

  const [stepIndex, setStepIndex] = useState(0);
  const [results, setResults] = useState<StepResult[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const step = PLACEMENT_STEPS[stepIndex];
  const placement = done ? aggregatePlacement(results) : null;

  const handleRecording = async (blob: Blob) => {
    if (!step) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await runPlacementStep(step, stepIndex, blob);
      const next = [...results, result];
      setResults(next);

      if (stepIndex >= PLACEMENT_STEPS.length - 1) {
        setDone(true);
      } else {
        setStepIndex(stepIndex + 1);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "評価に失敗しました");
    } finally {
      setSubmitting(false);
    }
  };

  const applyLevel = async () => {
    if (!placement) return;
    if (fromOnboarding) {
      await completeOnboarding({ level: placement.recommendedLevel });
    } else {
      await updateProfile({ level: placement.recommendedLevel });
    }
    router.push(fromOnboarding ? "/home" : "/settings");
  };

  if (done && placement) {
    const meta = LEVELS[placement.recommendedLevel];
    return (
      <SessionShell phaseIndex={5} phaseTotal={5} phaseLabel="結果">
        <header className="border-b border-border pb-4">
          <p className="eyebrow" lang="en">
            Result
          </p>
          <h1 className="mt-2 font-display text-xl text-ink">診断結果</h1>
        </header>
        <Card className="mt-6">
          <p className="font-display text-2xl text-indigo">{meta.cefr}</p>
          <p className="mt-1 text-lg font-medium text-ink">{meta.nicknameJa}</p>
          <p className="mt-1 text-sm text-ink-2">{meta.eikenJa}</p>
          <p className="mt-4 text-sm leading-relaxed text-ink-2">
            {placement.summaryJa}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-ink-2">
            {meta.canDoJa.map((line) => (
              <li key={line} className="flex gap-2">
                <span className="text-moss">✓</span>
                {line}
              </li>
            ))}
          </ul>
        </Card>
        <div className="mt-8 space-y-2">
          <Button className="w-full" onClick={applyLevel}>
            このレベルではじめる
          </Button>
          <Button variant="ghost" className="w-full" asChild>
            <Link href={fromOnboarding ? "/onboarding" : "/settings"}>
              戻る
            </Link>
          </Button>
        </div>
      </SessionShell>
    );
  }

  if (!step) return null;

  return (
    <SessionShell
      phaseIndex={stepIndex}
      phaseTotal={PLACEMENT_STEPS.length}
      phaseLabel={`ステップ ${stepIndex + 1}`}
    >
      <header className="border-b border-border pb-4">
        <p className="eyebrow" lang="en">
          Placement
        </p>
        <h1 className="mt-2 font-display text-xl text-ink">{step.promptJa}</h1>
        <p className="mt-2 font-en text-sm text-ink-2" lang="en">
          {step.promptEn}
        </p>
      </header>

      {step.targetText ? (
        <p className="mt-6 font-en text-lg text-ink" lang="en">
          {step.targetText}
        </p>
      ) : null}

      <div className="mt-8">
        <RecordWithPreview
          disabled={submitting}
          onRecordingComplete={handleRecording}
        />
      </div>

      {error ? (
        <p className="mt-4 text-center text-sm text-vermilion">{error}</p>
      ) : null}

      <Button variant="ghost" className="mt-6 w-full" asChild>
        <Link href={fromOnboarding ? "/onboarding" : "/settings"}>
          スキップ
        </Link>
      </Button>
    </SessionShell>
  );
}
