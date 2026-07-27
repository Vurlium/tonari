import { ScoreDialPair } from "@/components/practice/ScoreDialPair";
import { RhythmStrip } from "@/components/practice/RhythmStrip";
import { Card } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 prose prose-neutral">
      <h1 className="font-display text-3xl text-ink">Tonari の方法</h1>
      <p className="mt-4 text-lg text-ink-2">
        日本語はモーラ拍（すべての音が同じ長さ）ですが、英語は強勢拍（重要な音節が長く、弱い音節が短い）です。
        この違いが、通じるのに不自然に聞こえる原因のひとつです。
      </p>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-ink">カタカナの問題</h2>
        <p className="mt-2 text-ink-2">
          日本語話者は英語をカタカナで内部処理することが多く、存在しない音（/θ/、/ɹ/ と /l/ の区別など）が失われます。
          Tonari では IPA と口の形で覚えます。カタカナ表記は使いません。
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-ink">通じる ≠ 自然</h2>
        <p className="mt-2 text-ink-2">
          「I would like to purchase a coffee」は文法的に正しく、発音が良ければ通じます。
          しかし現地では「Can I get a coffee?」と言います。この差こそが Tonari が測る2つの軸です。
        </p>
        <Card className="mt-6">
          <ScoreDialPair clarity={91} naturalness={38} />
        </Card>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-ink">リズムと強勢</h2>
        <p className="mt-2 text-ink-2">
          すべての音節を同じ長さで発音すると、ネイティブは内容を追いにくくなります。
        </p>
        <RhythmStrip captionJa="すべての音を同じ長さで発音しています（モーラ拍）" />
      </section>
    </div>
  );
}
