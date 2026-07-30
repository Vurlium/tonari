"use client";

import { useEffect, useState } from "react";
import { PageHeader, SectionLabel } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StreakRing } from "@/components/progress/StreakRing";
import { getProfile, updateProfile } from "@/lib/services/profile";
import { MASTERY_PROFILE, PROGRESS_STATS } from "@/lib/fixtures";
import { getAccentInfo } from "@/lib/accents";
import { LEVELS } from "@/lib/levels";
import { levelLabelJa } from "@/lib/utils";
import type { Goal, UserProfile } from "@/lib/types";

const GOAL_OPTIONS: { id: Goal; label: string }[] = [
  { id: "work", label: "仕事で使う" },
  { id: "living-abroad", label: "海外に住んでいる" },
  { id: "study-abroad", label: "留学準備" },
  { id: "friends", label: "友達を作りたい" },
  { id: "travel", label: "旅行" },
];

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => {
    getProfile().then((p) => {
      setProfile(p);
      setName(p.displayName);
    });
  }, []);

  if (!profile) {
    return <div className="h-64 animate-pulse rounded-xl bg-surface-sunk" />;
  }

  const mastered = MASTERY_PROFILE.filter((m) => m.status === "mastered").length;

  return (
    <>
      <PageHeader title="プロフィール" eyebrow="Profile" />
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-xl font-semibold text-indigo">
          {profile.displayName[0]}
        </div>
        <div>
          <p className="text-lg font-medium">{profile.displayName}</p>
          <p className="text-sm text-ink-3">
            {profile.homeCity} → {profile.targetCity}
          </p>
          <p className="mt-0.5 text-xs text-ink-3">
            目標: {getAccentInfo(profile.targetAccent).labelJa}
          </p>
          <p className="mt-0.5 text-xs text-indigo">
            {levelLabelJa(profile.level)} · {LEVELS[profile.level].eikenJa}
          </p>
        </div>
      </div>
      {/* Ruled band rather than a card: three facts on one line, no container */}
      <dl className="mt-8 flex items-center gap-8 border-y border-border py-5">
        <StreakRing days={PROGRESS_STATS.streakDays} size={48} showLabel={false} />
        <div>
          <dd className="font-brand text-2xl font-light leading-none tabular-nums text-ink">
            {Math.round(PROGRESS_STATS.totalSpeakingSeconds / 60)}
          </dd>
          <dt className="mt-2 text-xs text-ink-3">話した分数</dt>
        </div>
        <div>
          <dd className="font-brand text-2xl font-light leading-none tabular-nums text-ink">
            {mastered}
          </dd>
          <dt className="mt-2 text-xs text-ink-3">習得した音</dt>
        </div>
      </dl>
      {editing ? (
        <Card className="mt-6 space-y-4">
          <div>
            <Label>表示名</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
          </div>
          <Button
            onClick={() =>
              updateProfile({ displayName: name }).then((p) => {
                setProfile(p);
                setEditing(false);
              })
            }
          >
            保存
          </Button>
        </Card>
      ) : (
        <Button className="mt-4" variant="secondary" onClick={() => setEditing(true)}>
          編集
        </Button>
      )}
      <section className="mt-10">
        <SectionLabel en="Goals">目標</SectionLabel>
        <div className="flex flex-wrap gap-2">
          {GOAL_OPTIONS.map((g) => (
            <span
              key={g.id}
              className={`rounded-full px-3 py-1 text-xs ${
                profile.goals.includes(g.id)
                  ? "bg-indigo-50 text-indigo"
                  : "bg-surface-sunk text-ink-3"
              }`}
            >
              {g.label}
            </span>
          ))}
        </div>
      </section>
      <section className="mt-8">
        <SectionLabel en="Interests">興味</SectionLabel>
        <div className="flex flex-wrap gap-2">
          {profile.interests.map((i) => (
            <span key={i} className="rounded-full bg-surface-sunk px-3 py-1 text-xs">
              {i}
            </span>
          ))}
        </div>
      </section>
    </>
  );
}
