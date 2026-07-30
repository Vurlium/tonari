"use client";

import { useState } from "react";
import Link from "next/link";
import { Volume2 } from "lucide-react";
import { MicPermissionGate } from "@/components/common/MicPermissionGate";
import { PronunciationResult } from "@/components/practice/PronunciationResult";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { usePlayback } from "@/lib/audio/usePlayback";
import {
  analyzeUtterance,
  PronunciationApiError,
  resolvePronunciation,
} from "@/lib/services/pronunciation";
import type { AppError, PronunciationReport } from "@/lib/types";

export default function FreeCheckPage() {
  const [word, setWord] = useState("");
  const [resolvedIpa, setResolvedIpa] = useState<string | null>(null);
  const [resolvedArpabet, setResolvedArpabet] = useState<string | null>(null);
  const [report, setReport] = useState<PronunciationReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [recordError, setRecordError] = useState<AppError | null>(null);
  const { playText } = usePlayback();

  const handleResolve = async () => {
    if (!word.trim()) return;
    setResolving(true);
    setRecordError(null);
    setReport(null);
    try {
      const result = await resolvePronunciation(word.trim());
      setResolvedIpa(result.target.ipa);
      setResolvedArpabet(result.target.arpabet);
    } catch {
      setResolvedIpa(null);
      setResolvedArpabet(null);
    } finally {
      setResolving(false);
    }
  };

  const handleRecord = async (blob: Blob) => {
    if (!word.trim()) return;
    setLoading(true);
    setRecordError(null);
    try {
      const r = await analyzeUtterance({
        targetText: word.trim(),
        audio: blob,
      });
      setReport(r);
    } catch (err) {
      if (err instanceof PronunciationApiError) {
        setRecordError(err.toAppError());
      }
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <header>
        <p className="eyebrow" lang="en">
          Pronunciation Check
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-ink">発音チェック</h1>
        <p className="mt-2 text-sm text-ink-2">
          任意の英単語・フレーズを入力して、発音をスコアリングできます。
        </p>
      </header>

      <Card className="space-y-4 p-4">
        <div className="flex gap-2">
          <Input
            value={word}
            onChange={(e) => setWord(e.target.value)}
            placeholder="例: vase, hello, think"
            className="font-en"
            lang="en"
            onKeyDown={(e) => {
              if (e.key === "Enter") void handleResolve();
            }}
          />
          <Button onClick={() => void handleResolve()} disabled={resolving}>
            {resolving ? "…" : "確認"}
          </Button>
        </div>

        {resolvedIpa ? (
          <div className="rounded-lg bg-surface-sunk px-3 py-2 text-sm">
            <p>
              IPA: <span className="font-en">{resolvedIpa}</span>
            </p>
            {resolvedArpabet ? (
              <p className="mt-1 text-ink-3">
                ARPAbet: <span className="font-en">{resolvedArpabet}</span>
              </p>
            ) : null}
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => playText(word.trim(), "reference")}
            >
              <Volume2 className="h-4 w-4" />
              お手本を聞く
            </Button>
          </div>
        ) : null}
      </Card>

      {resolvedIpa ? (
        <MicPermissionGate>
          <PronunciationResult
            targetText={word.trim()}
            targetIpa={resolvedIpa}
            variant="full"
            report={report}
            loading={loading}
            recordError={recordError}
            onRecord={(blob) => void handleRecord(blob)}
            onRetry={() => {
              setReport(null);
              setRecordError(null);
            }}
            showRecordButton={!report}
          />
        </MicPermissionGate>
      ) : null}

      <Button variant="ghost" asChild>
        <Link href="/sounds">サウンドラボへ</Link>
      </Button>
    </div>
  );
}
