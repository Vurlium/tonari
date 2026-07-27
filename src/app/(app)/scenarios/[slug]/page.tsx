"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PersonaCard } from "@/components/conversation/PersonaCard";
import { PhonemeChip } from "@/components/practice/PhonemeChip";
import { PhonemeSheet } from "@/components/practice/PhonemeSheet";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getScenario } from "@/lib/services/scenarios";
import { getPersona, getPhonemeGroup } from "@/lib/fixtures";
import { levelLabelJa, registerLabelJa } from "@/lib/utils";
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
    <div className="space-y-8">
      <div className="rounded-xl bg-indigo-50 p-6">
        <h1 className="text-xl font-semibold text-ink">{scenario.titleJa}</h1>
        <p className="mt-1 font-en text-ink-2" lang="en">{scenario.situationEn}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-surface px-2 py-0.5 text-xs">{levelLabelJa(scenario.level)}</span>
          <span className="rounded-full bg-surface px-2 py-0.5 text-xs">{registerLabelJa(scenario.register)}</span>
          <span className="rounded-full bg-surface px-2 py-0.5 text-xs">{scenario.minutes}分</span>
        </div>
      </div>

      <section>
        <h2 className="mb-3 font-medium text-ink">あなたの目標</h2>
        <ul className="space-y-2">
          {scenario.goals.map((g) => (
            <li key={g.id} className="flex items-start gap-2 text-sm text-ink-2">
              <span className="text-indigo">•</span>
              {g.labelJa}
            </li>
          ))}
        </ul>
      </section>

      {persona ? (
        <section>
          <h2 className="mb-3 font-medium text-ink">相手</h2>
          <PersonaCard
            name={persona.name}
            city={persona.city}
            personalityJa={persona.personalityJa}
          />
        </section>
      ) : null}

      <section>
        <h2 className="mb-3 font-medium text-ink">使える表現</h2>
        <div className="space-y-3">
          {scenario.keyPhrases.map((p) => (
            <Card key={p.en}>
              <p className="font-en text-base text-ink" lang="en">{p.en}</p>
              {p.ipaHint ? (
                <p className="font-en text-xs text-ink-3">{p.ipaHint}</p>
              ) : null}
              <details className="mt-2">
                <summary className="cursor-pointer text-xs text-indigo">訳を見る</summary>
                <p className="mt-1 text-sm text-ink-2">{p.glossJa}</p>
              </details>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-medium text-ink">注意する音</h2>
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
        <h2 className="mb-3 font-medium text-ink">難易度設定</h2>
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
