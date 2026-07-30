"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SessionShell } from "@/components/layout/SessionShell";
import { RecordButton } from "@/components/practice/RecordButton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { completeOnboarding } from "@/lib/services/profile";
import { ACCENTS, DEFAULT_TARGET_ACCENT } from "@/lib/accents";
import { LevelTabBar } from "@/components/common/LevelTabBar";
import type { Level } from "@/lib/levels";
import type { Accent, Goal } from "@/lib/types";

const GOALS: { id: Goal; label: string }[] = [
  { id: "work", label: "仕事で使う" },
  { id: "living-abroad", label: "海外に住んでいる" },
  { id: "study-abroad", label: "留学準備" },
  { id: "friends", label: "友達を作りたい" },
  { id: "travel", label: "旅行" },
];

const INTERESTS = ["テック", "ビジネス", "料理", "旅行", "スポーツ", "音楽", "ゲーム", "日常"];

const TOTAL_STEPS = 6;

function StepHeading({
  en,
  sub,
  children,
}: {
  en: string;
  sub?: string;
  children: React.ReactNode;
}) {
  return (
    <header className="border-b border-border pb-4">
      <p className="eyebrow" lang="en">
        {en}
      </p>
      <h1 className="mt-2 font-display text-xl leading-snug text-ink">
        {children}
      </h1>
      {sub ? (
        <p className="mt-2 text-sm leading-relaxed text-ink-2">{sub}</p>
      ) : null}
    </header>
  );
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [level, setLevel] = useState<Level>("A2H");
  const [targetAccent, setTargetAccent] = useState<Accent>(DEFAULT_TARGET_ACCENT);
  const [interests, setInterests] = useState<string[]>([]);
  const [minutes, setMinutes] = useState<3 | 5 | 10>(5);
  const [micDone, setMicDone] = useState(false);

  const canNext =
    step === 0
      ? goals.length > 0
      : step === 1
        ? !!level
        : step === 2
          ? !!targetAccent
          : step === 3
            ? interests.length > 0
            : step === 4
              ? micDone
              : true;

  const finish = async () => {
    await completeOnboarding({
      goals,
      level,
      targetAccent,
      interests,
      dailyGoalMinutes: minutes,
    });
    router.push("/home");
  };

  const isLast = step === TOTAL_STEPS - 1;

  return (
    <SessionShell
      phaseIndex={step}
      phaseTotal={TOTAL_STEPS}
      phaseLabel={`ステップ ${step + 1}`}
    >
      <div className="mb-6 flex items-center justify-between">
        {step > 0 ? (
          <button type="button" onClick={() => setStep(step - 1)}>
            <ArrowLeft className="h-5 w-5 text-ink-3" />
          </button>
        ) : (
          <span />
        )}
        <div className="flex gap-1">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 w-6 rounded-full ${i <= step ? "bg-indigo" : "bg-surface-sunk"}`}
            />
          ))}
        </div>
        {step >= 2 ? (
          <button
            type="button"
            className="text-xs text-ink-3"
            onClick={() => setStep(step + 1)}
          >
            スキップ
          </button>
        ) : (
          <span />
        )}
      </div>

      {step === 0 ? (
        <>
          <StepHeading en="Your goal" sub="複数選べます">
            目標は？
          </StepHeading>
          <div className="mt-6 grid gap-2">
            {GOALS.map((g) => (
              <Card
                key={g.id}
                className={`cursor-pointer ${goals.includes(g.id) ? "border-indigo bg-indigo-50" : ""}`}
                onClick={() =>
                  setGoals((prev) =>
                    prev.includes(g.id)
                      ? prev.filter((x) => x !== g.id)
                      : [...prev, g.id],
                  )
                }
              >
                {g.label}
              </Card>
            ))}
          </div>
        </>
      ) : null}

      {step === 1 ? (
        <>
          <StepHeading en="Level" sub="英検目安も参考に">
            レベル
          </StepHeading>
          <div className="mt-4">
            <LevelTabBar
              value={level}
              onChange={setLevel}
              showPlacementLink={false}
            />
          </div>
          <Button variant="secondary" className="mt-4 w-full" asChild>
            <Link href="/placement?from=onboarding">発音テストで測る</Link>
          </Button>
        </>
      ) : null}

      {step === 2 ? (
        <>
          <StepHeading
            en="Target variety"
            sub="発音の採点基準になります。あとから変更できます"
          >
            どの英語を目指す？
          </StepHeading>
          <div className="mt-6 space-y-2">
            {ACCENTS.map((a) => (
              <Card
                key={a.id}
                className={`cursor-pointer ${targetAccent === a.id ? "border-indigo bg-indigo-50" : ""}`}
                onClick={() => setTargetAccent(a.id)}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-medium">{a.labelJa}</p>
                  <span className="font-en text-[10px] uppercase tracking-wider text-ink-3">
                    {a.labelEn}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-ink-3">{a.regionJa}</p>
                <p className="mt-1.5 text-sm text-ink-2">{a.summaryJa}</p>
              </Card>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-ink-3">
            どれを選んでも「通じる」ことは変わりません。car の /r/
            を発音するかなど、採点の基準が変わるだけです
          </p>
        </>
      ) : null}

      {step === 3 ? (
        <>
          <StepHeading en="Interests">興味</StepHeading>
          <div className="mt-6 flex flex-wrap gap-2">
            {INTERESTS.map((i) => (
              <Button
                key={i}
                size="sm"
                variant={interests.includes(i) ? "default" : "secondary"}
                onClick={() =>
                  setInterests((prev) =>
                    prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i],
                  )
                }
              >
                {i}
              </Button>
            ))}
          </div>
        </>
      ) : null}

      {step === 4 ? (
        <>
          <StepHeading en="Mic check">マイクテスト</StepHeading>
          <p className="mt-6 font-en text-lg" lang="en">
            Hello, nice to meet you.
          </p>
          <div className="mt-6">
            <RecordButton onRecordingComplete={() => setMicDone(true)} />
          </div>
          {micDone ? (
            <p className="mt-4 text-center text-sm text-moss">マイク OK · 暫定スコア 72</p>
          ) : null}
          <Button variant="ghost" className="mt-4 w-full" onClick={() => setMicDone(true)}>
            スキップ
          </Button>
        </>
      ) : null}

      {step === 5 ? (
        <>
          <StepHeading en="Daily habit">習慣</StepHeading>
          <div className="mt-6 flex gap-2">
            {([3, 5, 10] as const).map((m) => (
              <Button
                key={m}
                variant={minutes === m ? "default" : "secondary"}
                onClick={() => setMinutes(m)}
              >
                {m}分/日
              </Button>
            ))}
          </div>
          <Card className="mt-8">
            <p className="text-sm text-ink-2">あなたの弱点（暫定）</p>
            <p className="mt-2 font-en text-indigo">/r/ vs /l/, /θ/, 語強勢</p>
          </Card>
        </>
      ) : null}

      <div className="mt-10">
        {!isLast ? (
          <Button className="w-full" disabled={!canNext} onClick={() => setStep(step + 1)}>
            次へ
          </Button>
        ) : (
          <Button className="w-full" onClick={finish}>
            はじめる
          </Button>
        )}
      </div>
    </SessionShell>
  );
}
