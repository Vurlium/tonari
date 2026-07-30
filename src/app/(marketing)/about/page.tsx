"use client";

import { Enso } from "@/components/marketing/Enso";
import { AboutHero, AboutRow } from "@/components/marketing/AboutSections";
import { ScoreDialPair } from "@/components/practice/ScoreDialPair";
import { RhythmStrip } from "@/components/practice/RhythmStrip";
import { useT } from "@/lib/i18n/useT";

export default function AboutPage() {
  const { t } = useT();

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24">
      <div className="relative overflow-hidden">
        <Enso className="pointer-events-none absolute -top-24 right-[-12rem] h-[420px] w-[420px] text-ink-3/15" />
        <AboutHero />
      </div>

      <AboutRow en="Belonging" title={t("marketing.aboutBelongingTitle")}>
        <p className="leading-relaxed text-ink-2">
          {t("marketing.aboutBelongingBody")}
        </p>
      </AboutRow>

      <AboutRow en="Repair" title={t("marketing.aboutRepairTitle")}>
        <p className="leading-relaxed text-ink-2">
          {t("marketing.aboutRepairBody")}
        </p>
      </AboutRow>

      <AboutRow en="Katakana" title="カタカナの問題">
        <p className="leading-relaxed text-ink-2">
          日本語話者は英語をカタカナで内部処理することが多く、その過程で日本語に存在しない音が失われます。
          /θ/ が「ス」に、/ɹ/ と /l/ の区別が「ラ」に吸収されてしまう。
        </p>
        <p className="mt-6 leading-relaxed text-ink-2">
          Tonari では IPA と口の形で覚えます。カタカナ表記は使いません。
        </p>
      </AboutRow>

      <AboutRow en="Clear ≠ natural" title="通じる ≠ 自然">
        <p className="leading-relaxed text-ink-2">
          <span className="font-en text-ink" lang="en">
            I would like to purchase a coffee
          </span>
          {" "}は文法的に正しく、発音が良ければ確実に通じます。
          しかし現地では{" "}
          <span className="font-en text-ink" lang="en">
            Can I get a coffee?
          </span>
          {" "}と言います。この差こそが、Tonari が測る2つの軸です。
        </p>
        <div className="mt-8 border-y border-border py-6">
          <ScoreDialPair clarity={91} naturalness={38} />
        </div>
      </AboutRow>

      <AboutRow en="Rhythm" title="リズムと強勢">
        <p className="leading-relaxed text-ink-2">
          すべての音節を同じ長さで発音すると、ネイティブは内容を追いにくくなります。
          どこを強く、どこを弱く潰すか。それがリズムです。
        </p>
        <div className="mt-8">
          <RhythmStrip captionJa="すべての音を同じ長さで発音しています（モーラ拍）" />
        </div>
      </AboutRow>
    </div>
  );
}
