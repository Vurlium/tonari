"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  Eye,
  EyeOff,
  Repeat,
  Volume2,
} from "lucide-react";
import { useState } from "react";
import { RewriteCard } from "@/components/feedback/RewriteCard";
import { PhonemeChip } from "@/components/practice/PhonemeChip";
import { PhonemeSheet } from "@/components/practice/PhonemeSheet";
import { RecordButton } from "@/components/practice/RecordButton";
import { RhythmStrip } from "@/components/practice/RhythmStrip";
import { ScoreDialPair } from "@/components/practice/ScoreDialPair";
import { SentenceTarget } from "@/components/practice/SentenceTarget";
import { Waveform } from "@/components/practice/Waveform";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlayback } from "@/lib/audio/usePlayback";
import { PHONEME_GROUPS } from "@/lib/fixtures/phonemes";
import { useT } from "@/lib/i18n/useT";
import type {
  NaturalnessReport,
  PhonemeScore,
  PronunciationReport,
  UtteranceResult,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface PronunciationResultProps {
  variant?: "full" | "compact";
  targetText: string;
  targetIpa?: string;
  translationJa?: string;
  targetPhonemeSlug?: string;
  showIpaDefault?: boolean;
  /** Combined utterance result (preferred). */
  result?: UtteranceResult | null;
  /** Legacy split props used by session pages. */
  report?: PronunciationReport | null;
  naturalness?: NaturalnessReport | null;
  loading?: boolean;
  recording?: boolean;
  clarityUnavailable?: boolean;
  onRecord?: ((blob: Blob) => void) | (() => void);
  onRetry?: () => void;
  onNext?: () => void;
  onPracticeSound?: (slug?: string) => void;
  clarityDelta?: number;
  naturalnessDelta?: number;
  showRecordButton?: boolean;
  className?: string;
}

function ResultSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="flex gap-4">
        <Skeleton className="h-28 flex-1 rounded-2xl" />
        <Skeleton className="h-28 flex-1 rounded-2xl" />
      </div>
      <Skeleton className="h-24 w-full rounded-xl" />
      <Skeleton className="h-16 w-full rounded-xl" />
      <Skeleton className="h-32 w-full rounded-xl" />
    </div>
  );
}

export function PronunciationResult({
  variant = "full",
  targetText,
  targetIpa,
  translationJa,
  targetPhonemeSlug,
  showIpaDefault = false,
  result: resultProp,
  report,
  naturalness: naturalnessProp,
  loading = false,
  recording = false,
  clarityUnavailable = false,
  onRecord,
  onRetry,
  onNext,
  onPracticeSound,
  clarityDelta,
  naturalnessDelta,
  showRecordButton = true,
  className,
}: PronunciationResultProps) {
  const { t } = useT();
  const { playText, playSequence } = usePlayback();
  const [showIpa, setShowIpa] = useState(showIpaDefault);
  const [showTranslation, setShowTranslation] = useState(false);
  const [selectedPhoneme, setSelectedPhoneme] = useState<PhonemeScore | null>(
    null,
  );

  const phonemeGroup = targetPhonemeSlug
    ? PHONEME_GROUPS.find((g) => g.slug === targetPhonemeSlug)
    : null;

  const result: UtteranceResult | null | undefined =
    resultProp ??
    (report
      ? {
          pronunciation: report,
          naturalness: naturalnessProp ?? {
            naturalness: 0,
            isTextbook: false,
            detectedRegister: "casual",
            expectedRegister: "casual",
            rewrites: [],
          },
        }
      : null);

  const hasResult = Boolean(result) && !loading;
  const clarity = clarityUnavailable
    ? 0
    : (result?.pronunciation.clarity ?? 0);
  const naturalness = result?.naturalness.naturalness ?? 0;
  const topIssues = result?.pronunciation.topIssues.slice(0, 3) ?? [];
  const primaryIssue = topIssues[0];

  return (
    <div className={cn("space-y-6", className)}>
      {phonemeGroup ? (
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm text-ink-2">
            {t("practice.targetSounds")}:{" "}
            <span className="font-en font-medium text-ink">
              {phonemeGroup.displayIpa}
            </span>
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowIpa((v) => !v)}
            className="text-ink-3"
          >
            IPA
            {showIpa ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
          </Button>
        </div>
      ) : null}

      {!hasResult && result?.pronunciation.rhythm ? (
        <RhythmStrip
          targetBeats={result.pronunciation.rhythm.targetBeats}
          showProduced={false}
        />
      ) : null}

      <AnimatePresence mode="wait">
        {hasResult ? (
          <motion.div
            key="result-sentence"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <SentenceTarget
              text={targetText}
              ipa={targetIpa}
              translationJa={translationJa}
              showIpa={showIpa}
              showTranslation={showTranslation}
              words={result!.pronunciation.words}
              animateChips
            />
          </motion.div>
        ) : (
          <motion.div key="target-sentence" exit={{ opacity: 0 }}>
            <SentenceTarget
              text={targetText}
              ipa={targetIpa}
              translationJa={translationJa}
              showIpa={showIpa}
              showTranslation={showTranslation}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {!hasResult ? (
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => playText(targetText, "native")}
          >
            <Volume2 className="h-4 w-4" />
            {t("practice.nativeAudio")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => playText(targetText, "native-slow", undefined, "slow")}
          >
            {t("practice.slowAudio")}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowTranslation((v) => !v)}
          >
            {showTranslation
              ? t("practice.hideTranslation")
              : t("practice.showTranslation")}
          </Button>
        </div>
      ) : null}

      {recording ? <Waveform live amplitude={0.6} /> : null}

      {!hasResult && showRecordButton && onRecord ? (
        <div className="flex justify-center py-2">
          <RecordButton
            onRecordingComplete={(blob) => {
              if (onRecord) {
                if (onRecord.length > 0) {
                  (onRecord as (blob: Blob) => void)(blob);
                } else {
                  (onRecord as () => void)();
                }
              }
            }}
          />
        </div>
      ) : null}

      {loading ? <ResultSkeleton /> : null}

      <AnimatePresence>
        {hasResult ? (
          <motion.div
            key="result-panel"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="space-y-6"
          >
            <ScoreDialPair
              clarity={clarityUnavailable ? 0 : clarity}
              naturalness={naturalness}
              clarityDelta={clarityDelta}
              naturalnessDelta={naturalnessDelta}
            />
            {clarityUnavailable ? (
              <p className="text-center text-xs text-ink-3">
                {t("practice.listeningOnly")}
              </p>
            ) : null}

            {variant === "full" ? (
              <RhythmStrip rhythm={result!.pronunciation.rhythm} />
            ) : null}

            {variant === "full" ? (
              <div className="flex flex-wrap justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    result!.pronunciation.userAudioUrl &&
                    playText("", "user", result!.pronunciation.userAudioUrl)
                  }
                >
                  自分の録音
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    playText(
                      targetText,
                      "native",
                      result!.pronunciation.nativeAudioUrl ?? undefined,
                    )
                  }
                >
                  {t("practice.nativeAudio")}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    void playSequence([
                      {
                        id: "alt-native",
                        text: targetText,
                        url: result!.pronunciation.nativeAudioUrl ?? undefined,
                      },
                      {
                        id: "alt-user",
                        url: result!.pronunciation.userAudioUrl ?? undefined,
                      },
                      {
                        id: "alt-native-2",
                        text: targetText,
                        url: result!.pronunciation.nativeAudioUrl ?? undefined,
                      },
                    ])
                  }
                >
                  <Repeat className="h-4 w-4" />
                  交互に再生
                </Button>
              </div>
            ) : null}

            {variant === "full" ? (
              <ul className="space-y-2">
                {topIssues.map((issue) => (
                  <li key={`${issue.ipa}-${issue.groupSlug}`}>
                    <button
                      type="button"
                      onClick={() => setSelectedPhoneme(issue)}
                      className="flex w-full items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-left transition-colors hover:border-indigo/40"
                    >
                      <PhonemeChip phoneme={issue} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-ink">{issue.tipJa}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-ink-3" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : primaryIssue ? (
              <button
                type="button"
                onClick={() => setSelectedPhoneme(primaryIssue)}
                className="flex w-full items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-left"
              >
                <PhonemeChip phoneme={primaryIssue} />
                <span className="text-sm text-ink-2">トップ課題</span>
                <ChevronRight className="ml-auto h-4 w-4 text-ink-3" />
              </button>
            ) : null}

            {variant === "full" &&
            naturalness < 80 &&
            result!.naturalness.rewrites[0] ? (
              <RewriteCard
                rewrite={result!.naturalness.rewrites[0]}
                userSaid={result!.pronunciation.transcript}
              />
            ) : null}

            <div className="flex flex-wrap gap-2">
              {onRetry ? (
                <Button className="flex-1" onClick={onRetry}>
                  {t("practice.again")}
                </Button>
              ) : null}
              {variant === "full" && primaryIssue ? (
                <Button
                  variant="secondary"
                  className="flex-1"
                  asChild={!onPracticeSound}
                  onClick={
                    onPracticeSound
                      ? () => onPracticeSound(primaryIssue.groupSlug)
                      : undefined
                  }
                >
                  {onPracticeSound ? (
                    "この音を練習"
                  ) : (
                    <Link href={`/sounds/${primaryIssue.groupSlug}`}>
                      この音を練習
                    </Link>
                  )}
                </Button>
              ) : null}
              {onNext ? (
                <Button variant="outline" className="flex-1" onClick={onNext}>
                  {t("practice.next")}
                </Button>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {selectedPhoneme ? (
        <PhonemeSheet
          open={Boolean(selectedPhoneme)}
          onOpenChange={(open) => !open && setSelectedPhoneme(null)}
          phoneme={selectedPhoneme}
          userAudioUrl={result?.pronunciation.userAudioUrl}
        />
      ) : null}
    </div>
  );
}
