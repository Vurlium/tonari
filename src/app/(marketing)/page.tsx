"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpen, Ear, MessageCircle } from "lucide-react";
import { Enso } from "@/components/marketing/Enso";
import { ScoreDialPair } from "@/components/practice/ScoreDialPair";
import { MasteryGrid, StreakRing } from "@/components/progress/MasteryGrid";
import { PronunciationResult } from "@/components/practice/PronunciationResult";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  highClarityLowNaturalness,
  strongResult,
  MASTERY_PROFILE,
} from "@/lib/fixtures";
import { APP_TAGLINE } from "@/lib/config";

const fade = {
  initial: { opacity: 0, y: 12 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.25 },
};

/**
 * Section heading. Left-aligned by default: the Japanese-minimal reading of
 * composition avoids centring everything, because a shared centre axis makes
 * every section land in the same place and flattens the rhythm.
 */
function SectionTitle({
  en,
  children,
  className,
}: {
  en: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="eyebrow" lang="en">
        {en}
      </p>
      <h2 className="mt-3 font-display text-2xl leading-snug text-ink">
        {children}
      </h2>
    </div>
  );
}

export default function LandingPage() {
  const demoReport = highClarityLowNaturalness.pronunciation;
  const demoNat = highClarityLowNaturalness.naturalness;

  return (
    <>
      {/* ── Hero ──────────────────────────────────────────────────────
          Twelve columns with column 7 deliberately left empty, so the
          interval between the two halves is a composed element rather
          than leftover gutter. The demo card also drops below the
          headline's baseline: 不均斉, balance without symmetry. */}
      <section className="relative overflow-hidden">
        <Enso className="absolute -top-40 right-[-14rem] h-[560px] w-[560px] text-ink-3/20 md:right-[-8rem]" />

        <div className="mx-auto grid max-w-6xl grid-cols-12 gap-x-6 px-4 py-20 md:py-32">
          <div className="hidden md:col-span-1 md:flex md:justify-start">
            <p className="tategaki eyebrow whitespace-nowrap" lang="en">
              Tonari — Speak like a local
            </p>
          </div>

          <motion.div {...fade} className="col-span-12 md:col-span-5 md:col-start-2">
            <h1 className="font-display text-3xl leading-tight text-ink md:text-[2.75rem] md:leading-[1.35]">
              通じる英語から、
              <br />
              &quot;自然な&quot;英語へ。
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-ink-2">
              {APP_TAGLINE}
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/demo">無料で発音を診断する</Link>
              </Button>
              <Button size="lg" variant="secondary" asChild>
                <Link href="/about">仕組みを見る</Link>
              </Button>
            </div>
          </motion.div>

          {/* column 7 stays empty — this is the 間 */}

          <motion.div
            {...fade}
            className="col-span-12 mt-12 rounded-2xl border border-border bg-surface p-4 md:col-span-5 md:col-start-8 md:mt-24"
          >
            <PronunciationResult
              targetText={demoReport.targetText}
              variant="compact"
              report={demoReport}
              naturalness={demoNat}
              showRecordButton={false}
            />
          </motion.div>
        </div>
      </section>

      <section className="border-t border-border bg-surface-sunk/40 py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <SectionTitle en="The problem" className="md:max-w-md">
            こんな経験、ありませんか？
          </SectionTitle>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              { icon: BookOpen, title: "読めるのに、話せない", desc: "TOEICは高いのに、口を開くと言葉が出てこない。" },
              { icon: MessageCircle, title: "通じるけど、教科書っぽい", desc: "文法は合っているのに、なぜか距離を感じられる。" },
              { icon: Ear, title: "間違いを誰も直してくれない", desc: "優しい相手ほど、発音の問題に気づいてもらえない。" },
            ].map(({ icon: Icon, title, desc }) => (
              <Card key={title}>
                <Icon className="mb-3 h-6 w-6 text-indigo" strokeWidth={1.5} />
                <h3 className="font-medium text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-2">{desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Offset grid: the steps occupy the right bays, leaving the left open */}
      <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="grid grid-cols-12 gap-x-6">
          <SectionTitle en="How it works" className="col-span-12 md:col-span-3">
            使い方
          </SectionTitle>
          <ol className="col-span-12 mt-10 grid gap-10 md:col-span-8 md:col-start-5 md:mt-0 md:grid-cols-3">
            {["話す", "音ごとに採点", "自然な言い方に直す"].map((step, i) => (
              <li key={step}>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-indigo font-en text-white">
                  {i + 1}
                </span>
                <p className="mt-4 font-medium text-ink">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-border bg-indigo-50 py-16 md:py-24">
        <div className="mx-auto max-w-4xl px-4">
          <SectionTitle en="Two axes">
            2つの軸で見る、本当の英語力
          </SectionTitle>
          <div className="mt-12 space-y-8">
            <Card>
              <p className="font-en text-lg" lang="en">I would like to purchase a coffee.</p>
              <ScoreDialPair clarity={91} naturalness={42} className="mt-4" />
            </Card>
            <Card>
              <p className="font-en text-lg" lang="en">Can I get a coffee?</p>
              <ScoreDialPair
                clarity={strongResult.pronunciation.clarity}
                naturalness={strongResult.naturalness.naturalness}
                className="mt-4"
              />
            </Card>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <SectionTitle en="18 sounds" className="md:max-w-lg">
          日本語話者がつまずく 18 の音を、ひとつずつ
        </SectionTitle>
        <div className="mt-12">
          <MasteryGrid mastery={MASTERY_PROFILE.slice(0, 12)} />
        </div>
      </section>

      <section className="border-t border-border bg-surface-sunk/40 py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-12 items-center gap-6 px-4">
          <div className="col-span-12 flex justify-center md:col-span-3 md:col-start-2">
            <StreakRing days={12} />
          </div>
          <div className="col-span-12 md:col-span-6 md:col-start-6">
            <h2 className="font-display text-xl text-ink">毎日5分、続けやすい設計</h2>
            <p className="mt-2 leading-relaxed text-ink-2">
              電車の中でも、寝る前でも。短いセッションで習慣に。
            </p>
          </div>
        </div>
      </section>

      {/* TODO: placeholder testimonials — replace before launch */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <p className="eyebrow" lang="en">
          Voices (placeholder)
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {["仕事で使えるようになった", "カフェで自信がついた", "教科書英語から卒業"].map((q) => (
            <Card key={q}><p className="text-sm text-ink-2">{q}</p></Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <SectionTitle en="Pricing">料金</SectionTitle>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {[
            { name: "無料", price: "¥0", desc: "1セッション/日" },
            { name: "スタンダード", price: "¥1,480/月", desc: "すべての機能" },
            { name: "コーチ", price: "¥4,800/月", desc: "人間コーチ付き" },
          ].map((tier) => (
            <Card key={tier.name}>
              <h3 className="font-medium">{tier.name}</h3>
              <p className="mt-2 font-en text-2xl text-indigo">{tier.price}</p>
              <p className="mt-1 text-sm text-ink-2">{tier.desc}</p>
              <Button className="mt-6" variant="secondary" asChild>
                <Link href="/pricing">詳細</Link>
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {/* 藍 × 青海波 — the traditional pairing, so the one komon on the page
          sits where indigo already is */}
      <section className="komon-seigaiha relative overflow-hidden bg-indigo py-20 text-white">
        <div className="relative mx-auto max-w-6xl px-4">
          <h2 className="font-display text-2xl">まずは1文、話してみる</h2>
          <Button size="lg" variant="secondary" className="mt-8" asChild>
            <Link href="/demo">無料で発音を診断する</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
