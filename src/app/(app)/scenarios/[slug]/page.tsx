"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { SectionLabel } from "@/components/layout/PageHeader";
import { PersonaCard } from "@/components/conversation/PersonaCard";
import { PhonemeChip } from "@/components/practice/PhonemeChip";
import { PhonemeSheet } from "@/components/practice/PhonemeSheet";
import { ScenarioIllustration } from "@/components/scenarios/ScenarioIllustration";
import { Button } from "@/components/ui/button";
import { getScenario } from "@/lib/services/scenarios";
import { getPersona, getPhonemeGroup } from "@/lib/fixtures";
import { LEVELS } from "@/lib/levels";
import { registerLabelJa } from "@/lib/utils";
import type { Scenario } from "@/lib/types";

export default function ScenarioBriefPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [speed, setSpeed] = useState<1 | 2 | 3>(2);
  const [hints, setHints] = useState<"always" | "when-stuck" | "never">("when-stuck");
  const [sheetSlug, setSheetSlug] = useState<string | null>(null);

  useEffect(() => {
    getScenario(slug).then(setScenario);
  }, [slug]);

  if (!scenario) {
    return <div className="h-64 animate-pulse rounded-xl bg-surface-sunk" />;
  }

  const persona = getPersona(scenario.personaId);

  return (
    <div className="space-y-10">
      {/* Editorial masthead: the situation is the headline, meta sits on a rule
          below it, so nothing needs a tinted slab to claim importance */}
      <header>
        <div className="mb-6 flex h-24 items-center justify-center rounded-xl bg-surface-sunk/60 px-6">
          <ScenarioIllustration id={scenario.illustration} className="h-16" />
        </div>
        <p className="eyebrow" lang="en">
          {scenario.situationEn}
        </p>
        <h1 className="mt-3 font-display text-2xl leading-snug text-ink">
          {scenario.titleJa}
        </h1>
        <dl className="mt-5 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-y border-border py-3 text-xs text-ink-2">
          <div className="flex items-baseline gap-1.5">
            <dt className="text-ink-3">レベル</dt>
            <dd className="font-brand tracking-wide text-ink">
              {LEVELS[scenario.minLevel].cefr}–{LEVELS[scenario.maxLevel].cefr}
            </dd>
          </div>
          <div className="flex items-baseline gap-1.5">
            <dt className="text-ink-3">話し方</dt>
            <dd className="text-ink">{registerLabelJa(scenario.register)}</dd>
          </div>
          <div className="flex items-baseline gap-1.5">
            <dt className="text-ink-3">目安</dt>
            <dd className="font-brand tabular-nums text-ink">
              {scenario.minutes} min
            </dd>
          </div>
        </dl>
      </header>

      <section>
        <SectionLabel en="Your goals">あなたの目標</SectionLabel>
        <ol className="divide-y divide-border">
          {scenario.goals.map((g, i) => (
            <li
              key={g.id}
              className="flex items-baseline gap-3 py-2.5 text-sm text-ink-2"
            >
              <span className="font-brand text-xs tabular-nums text-ink-3">
                {String(i + 1).padStart(2, "0")}
              </span>
              {g.labelJa}
            </li>
          ))}
        </ol>
      </section>

      {persona ? (
        <section>
          <SectionLabel en="Who you'll meet">相手</SectionLabel>
          <PersonaCard
            name={persona.name}
            city={persona.city}
            personalityJa={persona.personalityJa}
          />
        </section>
      ) : null}

      <section>
        <SectionLabel en="Key phrases">使える表現</SectionLabel>
        <div className="divide-y divide-border">
          {scenario.keyPhrases.map((p) => (
            <div key={p.en} className="py-4">
              <p className="font-en text-base leading-relaxed text-ink" lang="en">
                {p.en}
              </p>
              {p.ipaHint ? (
                <p className="mt-0.5 font-en text-xs text-ink-3">{p.ipaHint}</p>
              ) : null}
              <details className="mt-2">
                <summary className="cursor-pointer text-xs text-indigo">
                  訳を見る
                </summary>
                <p className="mt-1 text-sm text-ink-2">{p.glossJa}</p>
              </details>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionLabel en="Watch these sounds">注意する音</SectionLabel>
        <div className="flex flex-wrap gap-2">
          {scenario.targetPhonemeSlugs.map((s) => {
            const g = getPhonemeGroup(s);
            return (
              <button key={s} type="button" onClick={() => setSheetSlug(s)}>
                <PhonemeChip ipa={g?.displayIpa.replace(/\//g, "") ?? s} score={70} />
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <SectionLabel en="Difficulty">難易度設定</SectionLabel>
        <div className="space-y-3">
          <div className="flex gap-2">
            {(["ゆっくり", "ふつう", "速い"] as const).map((label, i) => (
              <Button
                key={label}
                size="sm"
                variant={speed === i + 1 ? "default" : "secondary"}
                onClick={() => setSpeed((i + 1) as 1 | 2 | 3)}
              >
                {label}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { v: "always" as const, l: "常に表示" },
              { v: "when-stuck" as const, l: "詰まったときだけ" },
              { v: "never" as const, l: "なし" },
            ].map(({ v, l }) => (
              <Button
                key={v}
                size="sm"
                variant={hints === v ? "default" : "secondary"}
                onClick={() => setHints(v)}
              >
                {l}
              </Button>
            ))}
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-2">
        <Button size="lg" asChild>
          <Link href={`/scenarios/${slug}/room`}>会話をはじめる</Link>
        </Button>
        <Button variant="secondary">表現だけ練習する</Button>
      </div>

      <PhonemeSheet
        slug={sheetSlug ?? ""}
        ipa={sheetSlug ?? ""}
        open={!!sheetSlug}
        onClose={() => setSheetSlug(null)}
      />
    </div>
  );
}
