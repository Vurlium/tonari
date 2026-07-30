"use client";

import { FadeUp, InViewSection, RevealItem } from "@/components/motion/Reveal";
import { SectionTitle } from "@/components/marketing/SectionTitle";

export function AboutHero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl grid-cols-12 gap-x-6 px-4 py-20 md:py-28">
        <FadeUp className="col-span-12 md:col-span-6">
          <p className="eyebrow" lang="en">
            The method
          </p>
          <h1 className="mt-4 font-display text-3xl leading-tight text-ink md:text-[2.5rem] md:leading-[1.35]">
            Tonari の方法
          </h1>
        </FadeUp>
        <FadeUp delay={0.1} className="col-span-12 mt-8 md:col-span-5 md:col-start-8 md:mt-0">
          <p className="text-lg leading-relaxed text-ink-2">
            日本語はモーラ拍。すべての音が同じ長さです。英語は強勢拍で、重要な音節が長く、弱い音節は短く潰れます。
            この一点の違いが、「通じるのに不自然に聞こえる」いちばん大きな原因です。
          </p>
        </FadeUp>
      </div>
    </section>
  );
}

export function AboutRow({
  en,
  title,
  children,
}: {
  en: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <InViewSection className="grid grid-cols-12 gap-x-6 border-t border-border py-12 md:py-16">
      <RevealItem className="col-span-12 md:col-span-4">
        <SectionTitle en={en}>{title}</SectionTitle>
      </RevealItem>
      <RevealItem className="col-span-12 mt-6 md:col-span-7 md:col-start-6 md:mt-0">
        {children}
      </RevealItem>
    </InViewSection>
  );
}
