"use client";

import { useState } from "react";
import Link from "next/link";
import { SessionShell } from "@/components/layout/SessionShell";
import { MicPermissionGate } from "@/components/common/MicPermissionGate";
import { PronunciationResult } from "@/components/practice/PronunciationResult";
import { RewriteCard } from "@/components/feedback/RewriteCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PRACTICE_SENTENCES } from "@/lib/fixtures";
import { analyzeUtterance, PronunciationApiError } from "@/lib/services/pronunciation";
import { evaluateNaturalness } from "@/lib/services/naturalness";
import type { AppError, UtteranceResult } from "@/lib/types";
import { getPhonemeGroup } from "@/lib/fixtures";

const DEMO_SENTENCES = PRACTICE_SENTENCES.slice(0, 3);

export default function DemoPage() {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(0);
  const [result, setResult] = useState<UtteranceResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [wallOpen, setWallOpen] = useState(false);
  const [recordError, setRecordError] = useState<AppError | null>(null);

  const sentence = DEMO_SENTENCES[selected];

  const handleRecord = async (blob: Blob) => {
    if (!sentence || !blob.size) return;
    setLoading(true);
    setRecordError(null);
    try {
      const [pronunciation, naturalness] = await Promise.all([
        analyzeUtterance({ targetText: sentence.text, audio: blob }),
        evaluateNaturalness(sentence.text, { expectedRegister: "casual" }),
      ]);
      setResult({ pronunciation, naturalness });
      setStep(2);
      setAttempts((a) => a + 1);
      setWallOpen(true);
    } catch (err) {
      if (err instanceof PronunciationApiError) {
        setRecordError(err.toAppError());
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SessionShell
      phaseIndex={step}
      phaseTotal={3}
      phaseLabel={["文を選ぶ", "話す", "結果"][step]}
      title="無料お試し"
    >
      <Progress value={((step + 1) / 3) * 100} className="mb-6 h-1" />

      {step === 0 ? (
        <div className="space-y-3">
          <p className="text-sm text-ink-2">練習する文を選んでください</p>
          {DEMO_SENTENCES.map((s, i) => (
            <Card
              key={s.text}
              className={`cursor-pointer ${selected === i ? "border-indigo ring-2 ring-indigo/20" : ""}`}
              onClick={() => setSelected(i)}
            >
              <p className="font-en text-lg" lang="en">{s.text}</p>
              {s.translationJa ? (
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
                  {s.translationJa}
                </p>
              ) : null}
              <div className="mt-2 flex flex-wrap gap-1">
                {s.phonemeSlugs.map((slug) => (
                  <span key={slug} className="text-xs text-indigo">
                    {getPhonemeGroup(slug)?.displayIpa ?? slug}
                  </span>
                ))}
              </div>
            </Card>
          ))}
          <Button className="w-full" onClick={() => setStep(1)}>
            次へ
          </Button>
        </div>
      ) : null}

      {step === 1 && sentence ? (
        <MicPermissionGate>
          <PronunciationResult
            targetText={sentence.text}
            variant="full"
            loading={loading}
            recordError={recordError}
            onRecord={handleRecord}
          />
        </MicPermissionGate>
      ) : null}

      {step === 2 && result && sentence ? (
        <PronunciationResult
          targetText={sentence.text}
          variant="full"
          report={result.pronunciation}
          naturalness={result.naturalness}
          showRecordButton={false}
          onRetry={() => {
            setResult(null);
            setStep(1);
          }}
        />
      ) : null}

      {step === 2 && result?.naturalness.rewrites[0] ? (
        <RewriteCard
          rewrite={result.naturalness.rewrites[0]}
          userSaid={sentence?.text}
        />
      ) : null}

      {wallOpen && step === 2 ? (
        <div
          className={`fixed inset-x-0 bottom-0 z-50 rounded-t-2xl border border-border bg-surface p-6 ${
            attempts >= 3 ? "" : "pb-safe"
          }`}
        >
          <p className="font-medium text-ink">この結果を保存しますか？</p>
          <div className="mt-4 flex flex-col gap-2">
            <Button asChild>
              <Link href="/signup">無料で始める</Link>
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setWallOpen(attempts >= 3);
                setStep(0);
                setResult(null);
              }}
            >
              別の文で試す
            </Button>
          </div>
        </div>
      ) : null}
    </SessionShell>
  );
}
