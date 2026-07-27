"use client";

import Link from "next/link";
import { ChevronRight, Volume2 } from "lucide-react";
import { MinimalPairDrill } from "@/components/practice/MinimalPairDrill";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { PHONEME_GROUPS } from "@/lib/fixtures/phonemes";
import { usePlayback } from "@/lib/audio/usePlayback";
import { useT } from "@/lib/i18n/useT";
import type { PhonemeScore } from "@/lib/types";
import { formatScore, scoreBandText } from "@/lib/utils";

interface PhonemeSheetProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  phoneme?: PhonemeScore;
  slug?: string;
  ipa?: string;
  userAudioUrl?: string | null;
}

export function PhonemeSheet({
  open,
  onOpenChange,
  onClose,
  phoneme: phonemeProp,
  slug,
  ipa,
  userAudioUrl,
}: PhonemeSheetProps) {
  const { t } = useT();
  const { playText } = usePlayback();

  const resolvedSlug = phonemeProp?.groupSlug ?? slug ?? "th";
  const group = PHONEME_GROUPS.find((g) => g.slug === resolvedSlug);
  const phoneme: PhonemeScore =
    phonemeProp ??
    ({
      ipa: ipa ? (ipa.startsWith("/") ? ipa : `/${ipa}/`) : group?.displayIpa ?? "/?/",
      groupSlug: resolvedSlug,
      score: 0,
      band: "none",
    } satisfies PhonemeScore);

  const handleOpenChange = (next: boolean) => {
    onOpenChange?.(next);
    if (!next) onClose?.();
  };

  if (!group) return null;

  const statusLabel =
    phoneme.score >= 85
      ? t("scores.mastered")
      : phoneme.score >= 65
        ? t("scores.practicing")
        : t("scores.weak");

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent title={`${group.displayIpa} phoneme details`}>
        <SheetHeader>
          <div className="flex items-center justify-between gap-3 pr-8">
            <SheetTitle className="font-en">{group.displayIpa}</SheetTitle>
            <Badge variant={phoneme.score >= 85 ? "success" : phoneme.score >= 65 ? "warning" : "destructive"}>
              {t("scores.scoreLabel", {
                sound: group.displayIpa,
                score: formatScore(phoneme.score),
              })}
            </Badge>
          </div>
          <p className={`text-sm ${scoreBandText(phoneme.band)}`}>{statusLabel}</p>
        </SheetHeader>

        <div className="space-y-5 px-5 pb-8">
          <figure
            className="flex aspect-[4/3] items-center justify-center rounded-xl border border-border bg-surface-sunk"
            aria-label={group.articulationJa.join(" ")}
          >
            <span className="text-xs text-ink-3">
              TODO: {group.displayIpa} の口の断面図
            </span>
          </figure>

          <div className="space-y-2 text-sm leading-loose text-ink-2">
            {group.articulationJa.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>

          <ol className="list-decimal space-y-1 pl-5 text-sm text-ink-2">
            {group.articulationJa.map((line, i) => (
              <li key={i}>{line.split("：")[1] ?? line}</li>
            ))}
          </ol>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                playText(group.exampleWords[0] ?? "", "native", undefined, "normal")
              }
            >
              <Volume2 className="h-4 w-4" />
              {t("practice.nativeAudio")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                playText(group.exampleWords[0] ?? "", "slow", undefined, "slow")
              }
            >
              {t("practice.slowAudio")}
            </Button>
            {userAudioUrl ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => playText("", "user", userAudioUrl)}
              >
                自分の録音
              </Button>
            ) : null}
          </div>

          {group.minimalPairs.length > 0 ? (
            <div>
              <p className="mb-2 text-sm font-medium text-ink">
                {t("sounds.listening")}: {group.minimalPairs[0].a} / {group.minimalPairs[0].b}
              </p>
              <MinimalPairDrill pair={group.minimalPairs[0]} compact />
            </div>
          ) : null}

          <Button className="w-full" asChild>
            <Link href={`/sounds/${group.slug}`}>
              この音をじっくり練習する
              <ChevronRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
