"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { listScenarios, getRecommended } from "@/lib/services/scenarios";
import {
  categoryLabelJa,
  levelLabelJa,
  registerLabelJa,
} from "@/lib/utils";
import { PHONEME_GROUPS } from "@/lib/fixtures";
import type { Level, Register, Scenario } from "@/lib/types";

const CATEGORIES = ["work", "daily", "dining", "medical", "admin", "social"] as const;
const REGISTERS: Register[] = ["casual", "polite", "business"];
const LEVELS: Level[] = ["A2", "B1", "B2"];

export default function ScenariosPage() {
  const router = useRouter();
  const [all, setAll] = useState<Scenario[]>([]);
  const [recommended, setRecommended] = useState<Scenario[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [register, setRegister] = useState<Register | null>(null);
  const [level, setLevel] = useState<Level | null>(null);

  useEffect(() => {
    listScenarios().then(setAll);
    getRecommended().then(setRecommended);
  }, []);

  const filtered = useMemo(() => {
    return all.filter((s) => {
      if (category && s.category !== category) return false;
      if (register && s.register !== register) return false;
      if (level && s.level !== level) return false;
      if (q) {
        const lower = q.toLowerCase();
        return (
          s.titleJa.includes(q) ||
          s.situationEn.toLowerCase().includes(lower)
        );
      }
      return true;
    });
  }, [all, category, register, level, q]);

  const ScenarioCard = ({ s }: { s: Scenario }) => (
    <Link href={`/scenarios/${s.slug}`}>
      <Card className="h-full transition hover:border-indigo/50">
        <div className="mb-3 flex h-24 items-center justify-center rounded-lg bg-surface-sunk text-ink-3">
          {s.illustration}
        </div>
        <h3 className="font-medium text-ink">{s.titleJa}</h3>
        <p className="font-en text-xs text-ink-3" lang="en">{s.situationEn}</p>
        <div className="mt-2 flex flex-wrap gap-1">
          <span className="rounded-full bg-surface-sunk px-2 py-0.5 text-[10px]">
            {levelLabelJa(s.level)}
          </span>
          <span className="rounded-full bg-surface-sunk px-2 py-0.5 text-[10px]">
            {registerLabelJa(s.register)}
          </span>
          <span className="rounded-full bg-surface-sunk px-2 py-0.5 text-[10px]">
            {s.minutes}分
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {s.targetPhonemeSlugs.slice(0, 3).map((slug) => {
            const g = PHONEME_GROUPS.find((p) => p.slug === slug);
            return (
              <span key={slug} className="font-en text-[10px] text-indigo">
                {g?.displayIpa ?? slug}
              </span>
            );
          })}
        </div>
      </Card>
    </Link>
  );

  return (
    <>
      <div className="mb-4 flex rounded-lg bg-surface-sunk p-1">
        <Button variant="default" size="sm" className="flex-1">シナリオ</Button>
        <Button variant="ghost" size="sm" className="flex-1" onClick={() => router.push("/talk")}>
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
        {LEVELS.map((l) => (
          <Button
            key={l}
            size="sm"
            variant={level === l ? "default" : "secondary"}
            onClick={() => setLevel(level === l ? null : l)}
          >
            {levelLabelJa(l)}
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
              setLevel(null);
            }}
          >
            フィルターをリセット
          </Button>
        </Card>
      ) : (
        <>
          {recommended.length > 0 ? (
            <section className="mb-8">
              <h2 className="mb-3 text-sm font-medium text-ink-2">あなたにおすすめ</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {recommended.slice(0, 3).map((s) => (
                  <ScenarioCard key={s.slug} s={s} />
                ))}
              </div>
            </section>
          ) : null}
          <section>
            <h2 className="mb-3 text-sm font-medium text-ink-2">すべて</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((s) => (
                <ScenarioCard key={s.slug} s={s} />
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}
