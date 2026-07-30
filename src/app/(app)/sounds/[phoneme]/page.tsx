"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AccentVariantNote } from "@/components/practice/AccentVariantNote";
import { MinimalPairDrill } from "@/components/practice/MinimalPairDrill";
import { PronunciationResult } from "@/components/practice/PronunciationResult";
import { TrendChart } from "@/components/progress/TrendChart";
import { useApp } from "@/providers/app-provider";
import { getPhonemeGroup, getMastery, analyzeUtterance, PronunciationApiError } from "@/lib/services/pronunciation";
import type { AppError, PhonemeGroup, PhonemeMastery, PronunciationReport } from "@/lib/types";
import { formatScore } from "@/lib/utils";

export default function PhonemeDrillPage() {
  const params = useParams();
  const { profile } = useApp();
  const slug = params.phoneme as string;
  const [group, setGroup] = useState<PhonemeGroup | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [report, setReport] = useState<PronunciationReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [mastery, setMastery] = useState<PhonemeMastery | null>(null);
  const [recordError, setRecordError] = useState<AppError | null>(null);

  useEffect(() => {
    getPhonemeGroup(slug).then(setGroup);
    getMastery().then((all) => {
      setMastery(all.find((x) => x.slug === slug) ?? null);
      setScore(all.find((x) => x.slug === slug)?.score ?? null);
    });
  }, [slug]);

  if (!group) {
    return <div className="h-64 animate-pulse rounded-xl bg-surface-sunk" />;
  }

  const handleRecord = async (text: string, blob?: Blob | null) => {
    setLoading(true);
    setRecordError(null);
    try {
      const r = await analyzeUtterance({
        targetText: text,
        audio: blob ?? null,
        targetAccent: profile.targetAccent,
      });
      setReport(r);
      setScore(r.clarity);
      const updated = await getMastery();
      setMastery(updated.find((x) => x.slug === slug) ?? null);
    } catch (err) {
      if (err instanceof PronunciationApiError) {
        setRecordError(err.toAppError());
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* The phoneme is what this page is about, so it gets the display size —
          previously it sat at the same weight as the score beside it */}
      <header className="flex items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="eyebrow" lang="en">
            {group.category === "consonant"
              ? "Consonant"
              : group.category === "vowel"
                ? "Vowel"
                : "Prosody"}
          </p>
          <h1 className="mt-2 font-brand text-5xl font-light leading-none tracking-wide text-ink">
            {group.displayIpa}
          </h1>
          <p className="mt-3 text-sm text-ink-2">{group.nicknameJa}</p>
        </div>
        {score !== null ? (
          <div className="text-right">
            <p className="eyebrow" lang="en">
              Score
            </p>
            <p className="mt-2 font-brand text-3xl font-light leading-none tabular-nums text-ink">
              {formatScore(score)}
            </p>
          </div>
        ) : null}
      </header>
      <Tabs defaultValue="about">
        <TabsList className="w-full flex-wrap">
          <TabsTrigger value="about">この音とは</TabsTrigger>
          <TabsTrigger value="listen">聞き分け</TabsTrigger>
          <TabsTrigger value="speak">言い分け</TabsTrigger>
          <TabsTrigger value="sentences">文の中で</TabsTrigger>
          <TabsTrigger value="progress">進捗</TabsTrigger>
        </TabsList>
        <TabsContent value="about" className="space-y-6">
          <p className="text-sm leading-relaxed text-ink-2">{group.whyHardJa}</p>
          <AccentVariantNote accent={profile.targetAccent} slug={slug} />
          <figure className="flex aspect-[4/3] items-center justify-center rounded-xl border border-border">
            <figcaption className="eyebrow" lang="en">
              {group.displayIpa} — mouth cross-section
            </figcaption>
          </figure>
          <ol className="divide-y divide-border border-t border-border">
            {group.articulationJa.map((step, i) => (
              <li
                key={step}
                className="flex items-baseline gap-3 py-3 text-sm text-ink-2"
              >
                <span className="font-brand text-xs tabular-nums text-ink-3">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </TabsContent>
        <TabsContent value="listen">
          <MinimalPairDrill pairs={group.minimalPairs.slice(0, 6)} mode="listening" />
        </TabsContent>
        <TabsContent value="speak">
          <MinimalPairDrill pairs={group.minimalPairs.slice(0, 4)} mode="speaking" />
        </TabsContent>
        <TabsContent value="sentences" className="space-y-6">
          {group.exampleSentences.map((text) => (
            <PronunciationResult
              key={text}
              targetText={text}
              variant="compact"
              report={report?.targetText === text ? report : null}
              loading={loading}
              recordError={recordError}
              onRecord={(blob) => handleRecord(text, blob)}
              onNext={() => setReport(null)}
              onRetry={() => setReport(null)}
            />
          ))}
        </TabsContent>
        <TabsContent value="progress">
          <TrendChart
            clarity={mastery?.trend ?? []}
            single
          />
          <p className="mt-6 flex items-baseline justify-between border-t border-border pt-3 text-sm text-ink-2">
            試行回数
            <span className="font-brand text-lg tabular-nums text-ink">
              {mastery?.attempts ?? 0}
            </span>
          </p>
        </TabsContent>
      </Tabs>
    </div>
  );
}
