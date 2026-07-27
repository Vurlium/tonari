"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { MasteryGrid } from "@/components/progress/MasteryGrid";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MASTERY_PROFILE, PHONEME_GROUPS } from "@/lib/fixtures";
import { formatScore } from "@/lib/utils";

export default function SoundsPage() {
  const [filter, setFilter] = useState<"all" | "weak" | "practicing" | "mastered" | "untested">("all");

  const avgScore =
    MASTERY_PROFILE.filter((m) => m.score !== null).reduce(
      (a, m) => a + (m.score ?? 0),
      0,
    ) / Math.max(1, MASTERY_PROFILE.filter((m) => m.score !== null).length);

  const untested = MASTERY_PROFILE.every((m) => m.status === "untested");

  const grouped = {
    consonant: PHONEME_GROUPS.filter((g) => g.category === "consonant"),
    vowel: PHONEME_GROUPS.filter((g) => g.category === "vowel"),
    prosody: PHONEME_GROUPS.filter((g) => g.category === "prosody"),
  };

  return (
    <>
      <PageHeader
        title="Sound Lab"
        description="発音の弱点を、音単位で可視化"
      />
      {untested ? (
        <Card className="mb-6 border-indigo/30 bg-indigo-50">
          <p className="font-medium text-indigo">発音診断を受ける</p>
          <p className="mt-1 text-sm text-ink-2">18の音グループを一度にチェック</p>
          <Button className="mt-3" asChild>
            <Link href="/demo">診断をはじめる</Link>
          </Button>
        </Card>
      ) : null}
      <Card className="mb-6">
        <p className="text-sm text-ink-2">総合スコア</p>
        <p className="text-3xl font-semibold text-indigo">{formatScore(avgScore)}</p>
        <p className="mt-1 text-sm text-ink-2">最大の課題: /r/ vs /l/ と th</p>
      </Card>
      <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
        <TabsList className="mb-4 w-full flex-wrap">
          <TabsTrigger value="all">すべて</TabsTrigger>
          <TabsTrigger value="weak">苦手</TabsTrigger>
          <TabsTrigger value="practicing">練習中</TabsTrigger>
          <TabsTrigger value="mastered">習得済み</TabsTrigger>
          <TabsTrigger value="untested">未診断</TabsTrigger>
        </TabsList>
        <TabsContent value={filter}>
          <MasteryGrid mastery={MASTERY_PROFILE} filter={filter} />
        </TabsContent>
      </Tabs>
      {(["consonant", "vowel", "prosody"] as const).map((cat) => (
        <section key={cat} className="mt-8">
          <h2 className="mb-3 text-sm font-medium text-ink-2">
            {cat === "consonant" ? "子音" : cat === "vowel" ? "母音" : "リズムと強勢"}
          </h2>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {grouped[cat].map((g) => {
              const m = MASTERY_PROFILE.find((x) => x.slug === g.slug);
              return (
                <Link key={g.slug} href={`/sounds/${g.slug}`}>
                  <Card className="text-center">
                    <span className="font-en text-sm">{g.displayIpa}</span>
                    <p className="text-[10px] text-ink-3">{g.nicknameJa}</p>
                    {m?.score !== null && m?.score !== undefined ? (
                      <p className="text-xs">{formatScore(m.score)}</p>
                    ) : null}
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}
