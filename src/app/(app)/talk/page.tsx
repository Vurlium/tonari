"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageHeader, SectionLabel } from "@/components/layout/PageHeader";
import { PersonaCard } from "@/components/conversation/PersonaCard";
import { Button } from "@/components/ui/button";
import { PERSONAS } from "@/lib/fixtures";
import { PROGRESS_STATS } from "@/lib/fixtures";
import { useApp } from "@/providers/app-provider";
import { formatScore } from "@/lib/utils";

export default function TalkPage() {
  const router = useRouter();
  const { profile } = useApp();
  const [personaId, setPersonaId] = useState(PERSONAS[0]?.id ?? "");
  const [topic, setTopic] = useState("");
  const [length, setLength] = useState<3 | 5 | 10>(5);

  return (
    <>
      <div className="mb-4 flex rounded-lg bg-surface-sunk p-1">
        <Button variant="ghost" size="sm" className="flex-1" onClick={() => router.push("/scenarios")}>
          シナリオ
        </Button>
        <Button variant="default" size="sm" className="flex-1">フリートーク</Button>
      </div>
      <PageHeader title="フリートーク" eyebrow="Free talk" description="相手と話題を選んで会話" />

      <section className="mb-10">
        <SectionLabel en="Choose a partner">相手を選ぶ</SectionLabel>
        <div className="grid gap-3 sm:grid-cols-2">
          {PERSONAS.slice(0, 5).map((p) => (
            <PersonaCard
              key={p.id}
              persona={p}
              targetAccent={profile.targetAccent}
              selected={personaId === p.id}
              onSelect={() => setPersonaId(p.id)}
            />
          ))}
        </div>
      </section>

      <section className="mb-10">
        <SectionLabel en="Topic">話題</SectionLabel>
        <div className="flex flex-wrap gap-2">
          {["テック", "ビジネス", "料理", "おまかせ"].map((t) => (
            <Button key={t} size="sm" variant="secondary" onClick={() => setTopic(t)}>
              {t}
            </Button>
          ))}
        </div>
        <input
          className="mt-3 w-full rounded-lg border border-border px-3 py-2 text-sm"
          placeholder="自分で決める"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
      </section>

      <section className="mb-10">
        <SectionLabel en="Length">長さ</SectionLabel>
        <div className="flex gap-2">
          {([3, 5, 10] as const).map((m) => (
            <Button
              key={m}
              size="sm"
              variant={length === m ? "default" : "secondary"}
              onClick={() => setLength(m)}
            >
              {m}分
            </Button>
          ))}
        </div>
      </section>

      <Button
        size="lg"
        className="w-full"
        onClick={() =>
          router.push(
            `/talk/room?persona=${personaId}&topic=${encodeURIComponent(topic || "おまかせ")}&minutes=${length}`,
          )
        }
      >
        話しはじめる
      </Button>

      <section className="mt-12">
        <SectionLabel en="Recent">これまでの会話</SectionLabel>
        <div className="divide-y divide-border">
          {PROGRESS_STATS.history.slice(0, 3).map((h) => (
            <Link
              key={h.sessionId}
              href={`/talk/review?sessionId=${h.sessionId}`}
              className="flex items-baseline justify-between gap-4 py-3 transition-colors hover:text-indigo"
            >
              <span className="text-sm text-ink">{h.headlineJa}</span>
              <span className="shrink-0 text-xs text-ink-3">
                通じる{" "}
                <span className="font-brand tabular-nums">
                  {formatScore(h.clarity)}
                </span>{" "}
                · 自然{" "}
                <span className="font-brand tabular-nums">
                  {formatScore(h.naturalness)}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
