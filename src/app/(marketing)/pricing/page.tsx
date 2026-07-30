"use client";

import { useState } from "react";
import Link from "next/link";
import { SectionTitle } from "@/components/marketing/SectionTitle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Switch } from "@/components/ui/switch";

import { useT } from "@/lib/i18n/useT";

const TIERS = [
  {
    id: "free",
    name: "無料",
    monthly: 0,
    annual: 0,
    features: ["1セッション/日", "発音スコア", "シナリオ3つ"],
  },
  {
    id: "standard",
    name: "スタンダード",
    monthly: 1480,
    annual: 14800,
    features: ["無制限セッション", "全シナリオ", "フリートーク", "Sound Lab", "進捗履歴"],
    popular: true,
  },
  {
    id: "coach",
    name: "コーチ",
    monthly: 4800,
    annual: 48000,
    features: ["スタンダードのすべて", "月1コーチレビュー", "カスタムシナリオ", "職場語彙パック"],
  },
];

export default function PricingPage() {
  const { t } = useT();
  const [annual, setAnnual] = useState(false);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
      <div className="grid grid-cols-12 items-end gap-x-6 border-b border-border pb-8">
        <div className="col-span-12 md:col-span-6">
          <p className="eyebrow" lang="en">
            Pricing
          </p>
          <h1 className="mt-4 font-display text-3xl leading-tight text-ink">
            料金プラン
          </h1>
        </div>
        <div className="col-span-12 mt-6 flex items-center gap-3 md:col-span-5 md:col-start-8 md:mt-0 md:justify-end">
          <span className={`text-sm ${!annual ? "text-ink" : "text-ink-3"}`}>
            月払い
          </span>
          <Switch checked={annual} onCheckedChange={setAnnual} />
          <span className={`text-sm ${annual ? "text-ink" : "text-ink-3"}`}>
            年払い <span className="text-moss">2ヶ月分お得</span>
          </span>
        </div>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {TIERS.map((tier) => (
          <Card
            key={tier.id}
            className={tier.popular ? "border-indigo-600/40 bg-surface" : ""}
          >
            <CardHeader>
              {tier.popular ? (
                <p className="eyebrow mb-1" lang="en">
                  Most chosen
                </p>
              ) : null}
              <CardTitle>{tier.name}</CardTitle>
              <p className="mt-2 font-brand text-4xl font-light leading-none tabular-nums text-ink">
                ¥{(annual ? tier.annual : tier.monthly).toLocaleString()}
                <span className="ml-1 text-sm font-normal tracking-normal text-ink-3">
                  {tier.monthly === 0 ? "" : annual ? "/年" : "/月"}
                </span>
              </p>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border border-t border-border text-sm text-ink-2">
                {tier.features.map((f) => (
                  <li key={f} className="py-2.5">
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                className="mt-6 w-full"
                variant={tier.popular ? "default" : "secondary"}
                asChild
              >
                <Link href="/signup">はじめる</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="mt-20 grid grid-cols-12 gap-x-6 border-t border-border pt-12">
        <SectionTitle en="FAQ" className="col-span-12 md:col-span-4">
          よくある質問
        </SectionTitle>
        <Accordion
          type="single"
          collapsible
          className="col-span-12 mt-6 md:col-span-7 md:col-start-6 md:mt-0"
        >
          {[
            { q: "音声データはどう扱われますか？", a: "分析後、端末内で処理されます。外部に保存されません（デモ版）。" },
            { q: "いつでも解約できますか？", a: "はい。次の更新日まで利用できます。" },
            { q: "TOEIC対策になりますか？", a: t("marketing.faqToeic") },
            { q: "マイクは必須ですか？", a: "発音練習には必要ですが、サイレントモードでリスニング練習も可能です。" },
            { q: "オフラインで使えますか？", a: "現在はオンライン接続が必要です。" },
          ].map((item, i) => (
            <AccordionItem key={item.q} value={`faq-${i}`}>
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}
