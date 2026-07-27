"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Switch } from "@/components/ui/switch";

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
  const [annual, setAnnual] = useState(false);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-center font-display text-3xl text-ink">料金プラン</h1>
      <div className="mt-6 flex items-center justify-center gap-2">
        <span className={!annual ? "text-ink" : "text-ink-3"}>月払い</span>
        <Switch checked={annual} onCheckedChange={setAnnual} />
        <span className={annual ? "text-ink" : "text-ink-3"}>
          年払い <span className="text-moss">2ヶ月分お得</span>
        </span>
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {TIERS.map((tier) => (
          <Card
            key={tier.id}
            className={tier.popular ? "border-indigo ring-2 ring-indigo/20" : ""}
          >
            <CardHeader>
              <CardTitle>{tier.name}</CardTitle>
              <p className="text-3xl font-semibold text-indigo">
                ¥{(annual ? tier.annual : tier.monthly).toLocaleString()}
                <span className="text-sm font-normal text-ink-3">
                  {tier.monthly === 0 ? "" : annual ? "/年" : "/月"}
                </span>
              </p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-ink-2">
                {tier.features.map((f) => (
                  <li key={f}>✓ {f}</li>
                ))}
              </ul>
              <Button className="mt-6 w-full" asChild>
                <Link href="/signup">はじめる</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="mt-16">
        <h2 className="text-xl font-semibold">よくある質問</h2>
        <Accordion type="single" collapsible className="mt-4">
          {[
            { q: "音声データはどう扱われますか？", a: "分析後、端末内で処理されます。外部に保存されません（デモ版）。" },
            { q: "いつでも解約できますか？", a: "はい。次の更新日まで利用できます。" },
            { q: "TOEIC対策になりますか？", a: "読解・リスニング試験対策ではなく、スピーキングの自然さに特化しています。" },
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
