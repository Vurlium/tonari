"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader, SectionLabel } from "@/components/layout/PageHeader";
import { SkinToggle } from "@/components/common/SkinToggle";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useTheme, useLocale, useApp } from "@/providers/app-provider";
import { getProfile, updateProfile } from "@/lib/services/profile";
import { APP_NAME } from "@/lib/config";
import { ACCENTS, DEFAULT_TARGET_ACCENT, getAccentInfo } from "@/lib/accents";
import { LevelSelector } from "@/components/common/LevelSelector";
import type { Accent, UserProfile } from "@/lib/types";

function SettingsRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-4">
      <span className="text-sm text-ink">{label}</span>
      {children}
    </div>
  );
}

/**
 * Ruled group instead of one long card. The old headings were `uppercase` on
 * Japanese labels, which does nothing to kana, so the groups read as one
 * undifferentiated list — the label carries its own weight here.
 */
function SettingsGroup({
  ja,
  en,
  children,
}: {
  ja: string;
  en: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-10">
      <SectionLabel en={en}>{ja}</SectionLabel>
      <div className="divide-y divide-border border-b border-border">
        {children}
      </div>
    </section>
  );
}

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { locale, setLocale } = useLocale();
  const { silentMode, setSilentMode } = useApp();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    getProfile().then(setProfile);
  }, []);

  return (
    <>
      <PageHeader title="設定" eyebrow="Settings" />
      <SettingsGroup ja="練習" en="Practice">
        <div className="py-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-ink">目標アクセント</span>
            <select
              className="rounded border border-border bg-surface px-2 py-1 text-sm"
              value={profile?.targetAccent ?? DEFAULT_TARGET_ACCENT}
              onChange={(e) =>
                updateProfile({ targetAccent: e.target.value as Accent }).then(
                  setProfile,
                )
              }
            >
              {ACCENTS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.labelJa}
                </option>
              ))}
            </select>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-3">
            発音の採点基準。
            {profile
              ? getAccentInfo(profile.targetAccent).rhotic
                ? "car の /r/ を発音する前提で採点します"
                : "car の /r/ は発音しない前提で採点します"
              : null}
          </p>
        </div>
        <SettingsRow label="デイリーゴール">
          <select
            className="rounded border border-border bg-surface px-2 py-1 text-sm"
            value={profile?.dailyGoalMinutes ?? 5}
            onChange={(e) =>
              updateProfile({
                dailyGoalMinutes: Number(e.target.value) as 3 | 5 | 10,
              }).then(setProfile)
            }
          >
            <option value={3}>3分</option>
            <option value={5}>5分</option>
            <option value={10}>10分</option>
          </select>
        </SettingsRow>
        <SettingsRow label="サイレントモード（デフォルト）">
          <Switch checked={silentMode} onCheckedChange={setSilentMode} />
        </SettingsRow>
        <div className="py-4">
          <span className="mb-3 block text-sm text-ink">スピーキングレベル</span>
          <LevelSelector
            variant="inline"
            showPlacementLink={false}
            onLevelChange={() => getProfile().then(setProfile)}
          />
          <Button variant="link" size="sm" className="mt-2 h-auto p-0" asChild>
            <Link href="/placement">レベル診断をやり直す</Link>
          </Button>
        </div>
      </SettingsGroup>

      <SettingsGroup ja="表示" en="Display">
        <div className="py-4">
          <span className="mb-3 block text-sm text-ink">デザインスキン</span>
          <SkinToggle />
        </div>
        <SettingsRow label="言語">
          <select
            className="rounded border border-border bg-surface px-2 py-1 text-sm"
            value={locale}
            onChange={(e) => setLocale(e.target.value as "ja" | "en")}
          >
            <option value="ja">日本語</option>
            <option value="en">English</option>
          </select>
        </SettingsRow>
        <SettingsRow label="テーマ">
          <select
            className="rounded border border-border bg-surface px-2 py-1 text-sm"
            value={theme}
            onChange={(e) =>
              setTheme(e.target.value as "system" | "light" | "dark")
            }
          >
            <option value="system">システム</option>
            <option value="light">ライト</option>
            <option value="dark">ダーク</option>
          </select>
        </SettingsRow>
        <SettingsRow label="IPAを常に表示">
          <Switch
            checked={profile?.showIpaByDefault ?? false}
            onCheckedChange={(v) =>
              updateProfile({ showIpaByDefault: v }).then(setProfile)
            }
          />
        </SettingsRow>
      </SettingsGroup>

      <SettingsGroup ja="アクセシビリティ" en="Accessibility">
        <SettingsRow label="アニメーションを減らす">
          <Switch checked={reduceMotion} onCheckedChange={setReduceMotion} />
        </SettingsRow>
      </SettingsGroup>

      <SettingsGroup ja="アカウント" en="Account">
        <SettingsRow label="メール">
          <span className="text-sm text-ink-3">y***@example.com</span>
        </SettingsRow>
        <SettingsRow label="プラン">
          <Link href="/pricing" className="text-sm text-indigo">
            {profile?.plan ?? "free"}
          </Link>
        </SettingsRow>
        <div className="py-4">
          <Button variant="destructive" size="sm">
            アカウントを削除
          </Button>
        </div>
      </SettingsGroup>

      <p className="eyebrow" lang="en">
        {APP_NAME} v0.1.0
      </p>
    </>
  );
}
