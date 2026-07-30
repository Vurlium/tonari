"use client";

import Link from "next/link";
import { BookOpen, Ear, MessageCircle } from "lucide-react";
import { Enso } from "@/components/marketing/Enso";
import { SectionTitle } from "@/components/marketing/SectionTitle";
import {
  FadeUp,
  InViewSection,
  RevealItem,
} from "@/components/motion/Reveal";
import { ScoreDialPair } from "@/components/practice/ScoreDialPair";
import { MasteryGrid } from "@/components/progress/MasteryGrid";
import { StreakRing } from "@/components/progress/StreakRing";
import { PronunciationResult } from "@/components/practice/PronunciationResult";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  highClarityLowNaturalness,
  strongResult,
  MASTERY_PROFILE,
} from "@/lib/fixtures";
import { APP_SUBLINE } from "@/lib/config";
import { useT } from "@/lib/i18n/useT";

export default function LandingPage() {
  const { t } = useT();
  const demoReport = highClarityLowNaturalness.pronunciation;
  const demoNat = highClarityLowNaturalness.naturalness;

  return (
    <>
      <section className="relative overflow-hidden">
        <Enso className="absolute -top-40 right-[-14rem] h-[560px] w-[560px] text-ink-3/20 md:right-[-8rem]" />

        <div className="mx-auto grid max-w-6xl grid-cols-12 gap-x-6 px-4 py-20 md:py-32">
          <FadeUp className="hidden md:col-span-1 md:flex md:justify-start">
            <p className="tategaki eyebrow whitespace-nowrap" lang="en">
              Tonari — Speak like a local
            </p>
          </FadeUp>

          <FadeUp className="col-span-12 md:col-span-5 md:col-start-2">
            <h1 className="font-display text-3xl leading-tight text-ink md:text-[2.75rem] md:leading-[1.35]">
              通じる英語から、
              <br />
              &quot;自然な&quot;英語へ。
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-ink-2">
              {APP_SUBLINE}
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/demo">無料で発音を診断する</Link>
              </Button>
              <Button size="lg" variant="secondary" asChild>
                <Link href="/about">仕組みを見る</Link>
              </Button>
            </div>
            <p className="mt-6 text-sm leading-relaxed text-ink-3">
              {t("marketing.whoFor")}
            </p>
          </FadeUp>

          <FadeUp
            delay={0.12}
            className="col-span-12 mt-12 rounded-2xl border border-border bg-surface p-4 md:col-span-5 md:col-start-8 md:mt-24"
          >
            <PronunciationResult
              targetText={demoReport.targetText}
              variant="compact"
              report={demoReport}
              naturalness={demoNat}
              showRecordButton={false}
            />
          </FadeUp>
        </div>
      </section>

      <InViewSection className="border-t border-border bg-surface-sunk/40 py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <RevealItem>
            <SectionTitle en="The problem" className="md:max-w-md">
              こんな経験、ありませんか？
            </SectionTitle>
          </RevealItem>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: BookOpen,
                title: "読めるのに、話せない",
                desc: "TOEICは高いのに、口を開くと言葉が出てこない。",
              },
              {
                icon: MessageCircle,
                title: "通じるけど、教科書っぽい",
                desc: "文法は合っているのに、なぜか距離を感じられる。",
              },
              {
                icon: Ear,
                title: "間違いを誰も直してくれない",
                desc: "優しい相手ほど、発音の問題に気づいてもらえない。",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <RevealItem key={title}>
                <Card className="tnr-card-hover h-full">
                  <Icon className="mb-3 h-6 w-6 text-indigo" strokeWidth={1.5} />
                  <h3 className="font-medium text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-2">{desc}</p>
                </Card>
              </RevealItem>
            ))}
          </div>
        </div>
      </InViewSection>

      <InViewSection className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="grid grid-cols-12 gap-x-6">
          <RevealItem className="col-span-12 md:col-span-3">
            <SectionTitle en="How it works">使い方</SectionTitle>
          </RevealItem>
          <ol className="col-span-12 mt-10 grid gap-10 md:col-span-8 md:col-start-5 md:mt-0 md:grid-cols-3">
            {["話す", "音ごとに採点", "自然な言い方に直す"].map((step, i) => (
              <RevealItem key={step}>
                <li>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-indigo font-en text-white">
                    {i + 1}
                  </span>
                  <p className="mt-4 font-medium text-ink">{step}</p>
                </li>
              </RevealItem>
            ))}
          </ol>
        </div>
      </InViewSection>

      <InViewSection className="border-y border-border bg-surface-sunk/50 py-16 md:py-20">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <RevealItem>
            <SectionTitle en="Repair phrases">
              {t("marketing.repairTeaserTitle")}
            </SectionTitle>
            <p className="mt-4 leading-relaxed text-ink-2">
              {t("marketing.repairTeaserBody")}
            </p>
            <Button className="mt-8" variant="secondary" asChild>
              <Link href="/talk">{t("marketing.repairTeaserCta")}</Link>
            </Button>
          </RevealItem>
        </div>
      </InViewSection>

      <InViewSection className="border-y border-border bg-indigo-50 py-16 md:py-24">
        <div className="mx-auto max-w-4xl px-4">
          <RevealItem>
            <SectionTitle en="Two axes">2つの軸で見る、本当の英語力</SectionTitle>
          </RevealItem>
          <div className="mt-12 space-y-8">
            <RevealItem>
              <Card className="tnr-card-hover">
                <p className="font-en text-lg" lang="en">
                  I would like to purchase a coffee.
                </p>
                <ScoreDialPair clarity={91} naturalness={42} className="mt-4" />
              </Card>
            </RevealItem>
            <RevealItem>
              <Card className="tnr-card-hover">
                <p className="font-en text-lg" lang="en">
                  Can I get a coffee?
                </p>
                <ScoreDialPair
                  clarity={strongResult.pronunciation.clarity}
                  naturalness={strongResult.naturalness.naturalness}
                  className="mt-4"
                />
              </Card>
            </RevealItem>
          </div>
        </div>
      </InViewSection>

      <InViewSection className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <RevealItem>
          <SectionTitle en="18 sounds" className="md:max-w-lg">
            日本語話者がつまずく 18 の音を、ひとつずつ
          </SectionTitle>
        </RevealItem>
        <div className="mt-12">
          <MasteryGrid mastery={MASTERY_PROFILE.slice(0, 12)} />
        </div>
      </InViewSection>

      <InViewSection className="border-t border-border bg-surface-sunk/40 py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-12 items-center gap-6 px-4">
          <RevealItem className="col-span-12 flex justify-center md:col-span-3 md:col-start-2">
            <StreakRing days={12} />
          </RevealItem>
          <RevealItem className="col-span-12 md:col-span-6 md:col-start-6">
            <h2 className="font-display text-xl text-ink">毎日5分、続けやすい設計</h2>
            <p className="mt-2 leading-relaxed text-ink-2">
              電車の中でも、寝る前でも。短いセッションで習慣に。
            </p>
          </RevealItem>
        </div>
      </InViewSection>

      {/* TODO: replace with real user stories when available */}
      <InViewSection className="mx-auto max-w-6xl px-4 py-16">
        <RevealItem>
          <p className="eyebrow" lang="en">
            Voices
          </p>
          <p className="mt-4 text-sm text-ink-3">{t("marketing.voicesComingSoon")}</p>
        </RevealItem>
      </InViewSection>

      <InViewSection className="mx-auto max-w-6xl px-4 py-16">
        <RevealItem>
          <SectionTitle en="Pricing">料金</SectionTitle>
        </RevealItem>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {[
            { name: "無料", price: "¥0", desc: "1セッション/日" },
            { name: "スタンダード", price: "¥1,480/月", desc: "すべての機能" },
            { name: "コーチ", price: "¥4,800/月", desc: "人間コーチ付き" },
          ].map((tier) => (
            <RevealItem key={tier.name}>
              <Card className="tnr-card-hover h-full">
                <h3 className="font-medium">{tier.name}</h3>
                <p className="mt-2 font-en text-2xl text-indigo">{tier.price}</p>
                <p className="mt-1 text-sm text-ink-2">{tier.desc}</p>
                <Button className="mt-6" variant="secondary" asChild>
                  <Link href="/pricing">詳細</Link>
                </Button>
              </Card>
            </RevealItem>
          ))}
        </div>
      </InViewSection>

      <InViewSection className="komon-seigaiha relative overflow-hidden bg-indigo py-20 text-white">
        <div className="relative mx-auto max-w-6xl px-4">
          <RevealItem>
            <h2 className="font-display text-2xl">まずは1文、話してみる</h2>
            <Button size="lg" variant="secondary" className="mt-8" asChild>
              <Link href="/demo">無料で発音を診断する</Link>
            </Button>
          </RevealItem>
        </div>
      </InViewSection>
    </>
  );
}
