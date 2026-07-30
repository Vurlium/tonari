"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader, SectionLabel } from "@/components/layout/PageHeader";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScenarioIllustration } from "@/components/scenarios/ScenarioIllustration";
import {
  listScenarios,
  getRecommended,
  scenarioFit,
} from "@/lib/services/scenarios";
import {
  categoryLabelJa,
  levelLabelJa,
  registerLabelJa,
} from "@/lib/utils";
import {
  LEVEL_ORDER,
  LEVELS,
  minLevelBadgeJa,
  levelRank,
  type Level,
} from "@/lib/levels";
import { PHONEME_GROUPS } from "@/lib/fixtures";
import { useApp } from "@/providers/app-provider";
import type { Register, Scenario } from "@/lib/types";

const CATEGORIES = ["work", "daily", "dining", "medical", "admin", "social"] as const;
const REGISTERS: Register[] = ["casual", "polite", "business"];

export default function ScenariosPage() {
  const router = useRouter();
  const { profile } = useApp();
  const userLevel = profile.level;
  const [all, setAll] = useState<Scenario[]>([]);
  const [recommended, setRecommended] = useState<Scenario[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [register, setRegister] = useState<Register | null>(null);
  const [levelFilter, setLevelFilter] = useState<Level | null>(null);
  const [confirmSlug, setConfirmSlug] = useState<string | null>(null);

  useEffect(() => {
    listScenarios().then(setAll);
    getRecommended().then(setRecommended);
  }, [userLevel]);

  const filtered = useMemo(() => {
    return all.filter((s) => {
      if (category && s.category !== category) return false;
      if (register && s.register !== register) return false;
      if (levelFilter) {
        const rank = levelRank(levelFilter);
        if (
          levelRank(s.minLevel) > rank ||
          levelRank(s.maxLevel) < rank
        ) {
          return false;
        }
      }
      if (q) {
        const lower = q.toLowerCase();
        return (
          s.titleJa.includes(q) ||
          s.situationEn.toLowerCase().includes(lower)
        );
      }
      return true;
    });
  }, [all, category, register, levelFilter, q]);

  const grouped = useMemo(() => {
    const inRange: Scenario[] = [];
    const above: Scenario[] = [];
    const below: Scenario[] = [];
    for (const s of filtered) {
      const fit = scenarioFit(userLevel, s.minLevel, s.maxLevel);
      if (fit === "in-range") inRange.push(s);
      else if (fit === "above") above.push(s);
      else below.push(s);
    }
    return { inRange, above, below };
  }, [filtered, userLevel]);

  const ScenarioCard = ({
    s,
    badge,
    onNavigate,
  }: {
    s: Scenario;
    badge?: string;
    onNavigate?: () => boolean;
  }) => {
    const href = `/scenarios/${s.slug}`;
    const handleClick = (e: React.MouseEvent) => {
      if (onNavigate && !onNavigate()) {
        e.preventDefault();
      }
    };

    return (
      <Link href={href} onClick={handleClick}>
        <Card className="relative h-full transition hover:border-indigo/50">
          {badge ? (
            <span className="absolute right-3 top-3 rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-medium text-gold">
              {badge}
            </span>
          ) : null}
          <div className="mb-4 flex h-20 items-center justify-center rounded-lg bg-surface-sunk/60 px-4">
            <ScenarioIllustration id={s.illustration} />
          </div>
          <p className="eyebrow" lang="en">
            {LEVELS[s.minLevel].cefr}–{LEVELS[s.maxLevel].cefr} · {s.minutes} min
          </p>
          <h3 className="mt-2 font-medium leading-snug text-ink">{s.titleJa}</h3>
          <p className="mt-1 font-en text-xs leading-relaxed text-ink-3" lang="en">
            {s.situationEn}
          </p>
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
            <span className="text-[11px] text-ink-3">
              {registerLabelJa(s.register)}
            </span>
            <span className="flex gap-1.5">
              {s.targetPhonemeSlugs.slice(0, 3).map((slug) => {
                const g = PHONEME_GROUPS.find((p) => p.slug === slug);
                return (
                  <span
                    key={slug}
                    className="font-brand text-[11px] tracking-wide text-indigo"
                  >
                    {g?.displayIpa ?? slug}
                  </span>
                );
              })}
            </span>
          </div>
        </Card>
      </Link>
    );
  };

  const handleHardNavigate = (slug: string) => {
    const s = all.find((x) => x.slug === slug);
    if (!s) return true;
    const fit = scenarioFit(userLevel, s.minLevel, s.maxLevel);
    if (fit === "above") {
      setConfirmSlug(slug);
      return false;
    }
    return true;
  };

  const confirmScenario = all.find((s) => s.slug === confirmSlug);

  return (
    <>
      <div className="mb-4 flex rounded-lg bg-surface-sunk p-1">
        <Button variant="default" size="sm" className="flex-1">
          シナリオ
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="flex-1"
          onClick={() => router.push("/talk")}
        >
          フリートーク
        </Button>
      </div>
      <PageHeader title="シナリオ" eyebrow="Scenarios" description="場面別ロールプレイ" />
      <Input
        placeholder="検索…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="mb-4"
      />
      <div className="mb-2 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <Button
            key={c}
            size="sm"
            variant={category === c ? "default" : "secondary"}
            onClick={() => setCategory(category === c ? null : c)}
          >
            {categoryLabelJa(c)}
          </Button>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {REGISTERS.map((r) => (
          <Button
            key={r}
            size="sm"
            variant={register === r ? "default" : "secondary"}
            onClick={() => setRegister(register === r ? null : r)}
          >
            {registerLabelJa(r)}
          </Button>
        ))}
        {LEVEL_ORDER.map((l) => (
          <Button
            key={l}
            size="sm"
            variant={levelFilter === l ? "default" : "secondary"}
            onClick={() => setLevelFilter(levelFilter === l ? null : l)}
          >
            {LEVELS[l].cefr}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="text-center">
          <p className="text-sm text-ink-2">該当するシナリオがありません</p>
          <Button
            className="mt-3"
            variant="secondary"
            onClick={() => {
              setQ("");
              setCategory(null);
              setRegister(null);
              setLevelFilter(null);
            }}
          >
            フィルターをリセット
          </Button>
        </Card>
      ) : (
        <>
          {recommended.length > 0 ? (
            <section className="mb-10">
              <SectionLabel en="For you">あなたにおすすめ</SectionLabel>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {recommended.slice(0, 3).map((s) => (
                  <ScenarioCard
                    key={s.slug}
                    s={s}
                    onNavigate={() => handleHardNavigate(s.slug)}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {grouped.inRange.length > 0 ? (
            <section className="mb-10">
              <SectionLabel en="Your level">あなたのレベル</SectionLabel>
              <p className="mb-4 text-sm text-ink-2">
                現在: {levelLabelJa(userLevel)}（{LEVELS[userLevel].eikenJa}）
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {grouped.inRange.map((s) => (
                  <ScenarioCard key={s.slug} s={s} />
                ))}
              </div>
            </section>
          ) : null}

          {grouped.above.length > 0 ? (
            <section className="mb-10">
              <SectionLabel en="Challenge">まだ難しい</SectionLabel>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {grouped.above.map((s) => (
                  <ScenarioCard
                    key={s.slug}
                    s={s}
                    badge={minLevelBadgeJa(s.minLevel)}
                    onNavigate={() => handleHardNavigate(s.slug)}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {grouped.below.length > 0 ? (
            <section className="mb-10">
              <SectionLabel en="Review">復習</SectionLabel>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {grouped.below.map((s) => (
                  <ScenarioCard key={s.slug} s={s} badge="復習" />
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}

      {confirmScenario ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 sm:items-center">
          <Card className="w-full max-w-md animate-in slide-in-from-bottom-4">
            <h3 className="font-display text-lg text-ink">このシナリオは難しいかも</h3>
            <p className="mt-2 text-sm text-ink-2">
              「{confirmScenario.titleJa}」は {minLevelBadgeJa(confirmScenario.minLevel)}{" "}
              向けです。あなたは {levelLabelJa(userLevel)} です。
            </p>
            <p className="mt-2 text-sm text-ink-3">
              挑戦しても大丈夫ですが、会話が長く感じるかもしれません。
            </p>
            <div className="mt-6 flex gap-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setConfirmSlug(null)}
              >
                戻る
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  router.push(`/scenarios/${confirmScenario.slug}`);
                  setConfirmSlug(null);
                }}
              >
                挑戦する
              </Button>
            </div>
          </Card>
        </div>
      ) : null}
    </>
  );
}
