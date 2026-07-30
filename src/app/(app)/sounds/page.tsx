"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BigStat,
  PageHeader,
  SectionLabel,
} from "@/components/layout/PageHeader";
import { MasteryGrid } from "@/components/progress/MasteryGrid";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PHONEME_GROUPS } from "@/lib/fixtures";
import { getMastery } from "@/lib/services/pronunciation";
import type { PhonemeMastery } from "@/lib/types";
import { formatScore } from "@/lib/utils";

const CATEGORY_JA = {
  consonant: "子音",
  vowel: "母音",
  prosody: "リズムと強勢",
} as const;

const CATEGORY_EN = {
  consonant: "Consonants",
  vowel: "Vowels",
  prosody: "Prosody",
} as const;

export default function SoundsPage() {
  const [filter, setFilter] = useState<"all" | "weak" | "practicing" | "mastered" | "untested">("all");
  const [mastery, setMastery] = useState<PhonemeMastery[]>([]);

  useEffect(() => {
    getMastery().then(setMastery);
  }, []);

  const avgScore =
    mastery.filter((m) => m.score !== null).reduce(
      (a, m) => a + (m.score ?? 0),
      0,
    ) / Math.max(1, mastery.filter((m) => m.score !== null).length);

  const untested = mastery.length === 0 || mastery.every((m) => m.status === "untested");

  const grouped = {
    consonant: PHONEME_GROUPS.filter((g) => g.category === "consonant"),
    vowel: PHONEME_GROUPS.filter((g) => g.category === "vowel"),
    prosody: PHONEME_GROUPS.filter((g) => g.category === "prosody"),
  };

  return (
    <>
      <PageHeader
        title="発音ラボ"
        eyebrow="Sound lab"
        description="発音の弱点を、音単位で可視化"
      />
      {untested ? (
        <Card className="mb-8 border-indigo/30 bg-indigo-50">
          <p className="font-medium text-indigo">発音診断を受ける</p>
          <p className="mt-1 text-sm text-ink-2">18の音グループを一度にチェック</p>
          <Button className="mt-3" asChild>
            <Link href="/check">発音チェックをはじめる</Link>
          </Button>
        </Card>
      ) : null}

      {/* Score carries the screen; the note sits in the opposite bay so the
          interval between them is composed rather than left over */}
      <div className="mb-10 grid grid-cols-12 items-end gap-x-6 border-b border-border pb-8">
        <BigStat
          en="Overall"
          value={formatScore(avgScore)}
          className="col-span-6 md:col-span-4"
        />
        <div className="col-span-6 md:col-span-5 md:col-start-8">
          <p className="eyebrow" lang="en">
            Biggest gap
          </p>
          <p className="mt-2 font-brand text-lg tracking-wide text-ink">
            /r/ vs /l/ · th
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">
            この2つを直すと、通じやすさが最も伸びます
          </p>
        </div>
      </div>
      <SectionLabel en="Sound map">音のマップ</SectionLabel>
      <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
        <TabsList className="mb-4 w-full flex-wrap">
          <TabsTrigger value="all">すべて</TabsTrigger>
          <TabsTrigger value="weak">苦手</TabsTrigger>
          <TabsTrigger value="practicing">練習中</TabsTrigger>
          <TabsTrigger value="mastered">習得済み</TabsTrigger>
          <TabsTrigger value="untested">未診断</TabsTrigger>
        </TabsList>
        <TabsContent value={filter}>
          <MasteryGrid mastery={mastery} filter={filter} />
        </TabsContent>
      </Tabs>
      {(["consonant", "vowel", "prosody"] as const).map((cat) => (
        <section key={cat} className="mt-10">
          <SectionLabel en={CATEGORY_EN[cat]}>{CATEGORY_JA[cat]}</SectionLabel>
          <div className="grid grid-cols-2 sm:grid-cols-3">
            {grouped[cat].map((g) => {
              const m = mastery.find((x) => x.slug === g.slug);
              return (
                <Link
                  key={g.slug}
                  href={`/sounds/${g.slug}`}
                  /* Hairline cells rather than floating cards — the grid reads
                     as one ruled table, which is quieter than 18 boxes */
                  className="group -mt-px -ml-px flex flex-col justify-between border border-border p-4 transition-colors hover:bg-surface"
                >
                  <span className="font-brand text-lg tracking-wide text-ink">
                    {g.displayIpa}
                  </span>
                  <span className="mt-3 flex items-baseline justify-between gap-2">
                    <span className="text-[11px] leading-tight text-ink-3">
                      {g.nicknameJa}
                    </span>
                    {m?.score !== null && m?.score !== undefined ? (
                      <span className="font-brand text-sm tabular-nums text-ink-2">
                        {formatScore(m.score)}
                      </span>
                    ) : null}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}
