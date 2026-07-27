"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StreakRing } from "@/components/progress/StreakRing";
import { getProfile, updateProfile } from "@/lib/services/profile";
import { MASTERY_PROFILE, PROGRESS_STATS } from "@/lib/fixtures";
import { getAccentInfo } from "@/lib/accents";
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
        </div>
      </div>
      <Card className="mt-6">
        <div className="flex items-center justify-around">
          <StreakRing days={PROGRESS_STATS.streakDays} size={48} showLabel={false} />
          <div className="text-center">
            <p className="text-lg font-semibold">
              {Math.round(PROGRESS_STATS.totalSpeakingSeconds / 60)}
            </p>
            <p className="text-xs text-ink-3">話した分数</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-semibold">{mastered}</p>
            <p className="text-xs text-ink-3">習得した音</p>
          </div>
        </div>
      </Card>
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
      <section className="mt-8">
        <h2 className="mb-3 text-sm font-medium text-ink-2">目標</h2>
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
      <section className="mt-6">
        <h2 className="mb-3 text-sm font-medium text-ink-2">興味</h2>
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
