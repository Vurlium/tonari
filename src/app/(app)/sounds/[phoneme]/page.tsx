"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AccentVariantNote } from "@/components/practice/AccentVariantNote";
import { MinimalPairDrill } from "@/components/practice/MinimalPairDrill";
import { PronunciationResult } from "@/components/practice/PronunciationResult";
import { TrendChart } from "@/components/progress/TrendChart";
import { useApp } from "@/providers/app-provider";
import { getPhonemeGroup } from "@/lib/services/pronunciation";
import { analyzeUtterance } from "@/lib/services/pronunciation";
import { MASTERY_PROFILE } from "@/lib/fixtures";
import type { PhonemeGroup, PronunciationReport } from "@/lib/types";
import { formatScore } from "@/lib/utils";

export default function PhonemeDrillPage() {
  const params = useParams();
  const { profile } = useApp();
  const slug = params.phoneme as string;
  const [group, setGroup] = useState<PhonemeGroup | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [report, setReport] = useState<PronunciationReport | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getPhonemeGroup(slug).then(setGroup);
    const m = MASTERY_PROFILE.find((x) => x.slug === slug);
    setScore(m?.score ?? null);
  }, [slug]);

  if (!group) {
    return <div className="h-64 animate-pulse rounded-xl bg-surface-sunk" />;
  }

  const handleRecord = async (text: string) => {
    setLoading(true);
    const r = await analyzeUtterance({
      targetText: text,
      audio: new Blob(),
      targetAccent: profile.targetAccent,
    });
    setReport(r);
    setScore(r.clarity);
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-en text-3xl text-indigo">{group.displayIpa}</h1>
        {score !== null ? (
          <span className="text-2xl font-semibold">{formatScore(score)}</span>
        ) : null}
      </div>
      <Tabs defaultValue="about">
        <TabsList className="w-full flex-wrap">
          <TabsTrigger value="about">この音とは</TabsTrigger>
          <TabsTrigger value="listen">聞き分け</TabsTrigger>
          <TabsTrigger value="speak">言い分け</TabsTrigger>
          <TabsTrigger value="sentences">文の中で</TabsTrigger>
          <TabsTrigger value="progress">進捗</TabsTrigger>
        </TabsList>
        <TabsContent value="about" className="space-y-4">
          <p className="text-sm text-ink-2">{group.whyHardJa}</p>
          <AccentVariantNote accent={profile.targetAccent} slug={slug} />
          <figure className="flex aspect-[4/3] items-center justify-center rounded-xl border bg-surface-sunk">
            <figcaption className="text-xs text-ink-3">
              TODO: {group.displayIpa} の口の断面図
            </figcaption>
          </figure>
          <ol className="list-decimal space-y-2 pl-5 text-sm text-ink-2">
            {group.articulationJa.map((step) => (
              <li key={step}>{step}</li>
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
              onRecord={() => handleRecord(text)}
              onNext={() => setReport(null)}
              onRetry={() => setReport(null)}
            />
          ))}
        </TabsContent>
        <TabsContent value="progress">
          <TrendChart
            clarity={
              MASTERY_PROFILE.find((m) => m.slug === slug)?.trend ?? []
            }
            single
          />
          <p className="mt-4 text-sm text-ink-2">
            試行回数:{" "}
            {MASTERY_PROFILE.find((m) => m.slug === slug)?.attempts ?? 0}
          </p>
        </TabsContent>
      </Tabs>
    </div>
  );
}
