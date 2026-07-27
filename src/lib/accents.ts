import type { Accent } from "@/lib/types";

export interface AccentInfo {
  id: Accent;
  labelEn: string;
  labelJa: string;
  regionJa: string;
  /**
   * Whether /r/ is pronounced when no vowel follows (car, water, bird).
   * This flips the expected phoneme sequence, so it must reach the scorer —
   * a correct non-rhotic "car" would otherwise be marked as a dropped /r/.
   */
  rhotic: boolean;
  summaryJa: string;
  /**
   * Keyed by PhonemeGroup slug. Present only where the target for this accent
   * genuinely differs from General American, so the UI can explain a mismatch
   * instead of silently scoring against the wrong reference.
   */
  variantNotesJa: Record<string, string>;
}

export const ACCENTS: AccentInfo[] = [
  {
    id: "us-west",
    labelEn: "US West",
    labelJa: "アメリカ西海岸",
    regionJa: "シアトル・サンフランシスコ",
    rhotic: true,
    summaryJa: "いちばん教材が多く、標準的。迷ったらこれ",
    variantNotesJa: {
      rhythm:
        "water や better の /t/ は「ワラー」「ベラー」のように弾く音（フラッピング）になります。",
    },
  },
  {
    id: "us-east",
    labelEn: "US East",
    labelJa: "アメリカ東海岸",
    regionJa: "ニューヨーク・ボストン",
    rhotic: true,
    summaryJa: "早口ではっきり。会議やプレゼンが多い人向け",
    variantNotesJa: {
      rhythm:
        "西海岸よりテンポが速く、機能語の省略が強めです。",
      ae: "coffee や talk の母音が「オー」寄りに伸びる話し方が残っています。",
    },
  },
  {
    id: "uk",
    labelEn: "UK",
    labelJa: "イギリス英語",
    regionJa: "ロンドン（RP寄り）",
    rhotic: false,
    summaryJa: "car の r を発音しない。ヨーロッパで働く人に人気",
    variantNotesJa: {
      "r-l":
        "car・water・bird のように後ろに母音が来ない /r/ は発音しません（非R音性）。アメリカ英語との最大の違いです。",
      er:
        "bird・work の母音は /ɜː/ とまっすぐ伸ばし、舌を丸めません。アメリカ式の /ɝ/ にすると過剰になります。",
      ae:
        "bath・can't・dance は /ɑː/（アー）です。アメリカ式の /æ/ とは別の母音になります。",
      "dark-l":
        "milk・feel の /l/ が「ウ」に近づくことがあります（L母音化）。",
      "word-stress":
        "garage・advertisement など、アメリカ英語と強勢の位置が違う単語があります。",
    },
  },
  {
    id: "au",
    labelEn: "Australia",
    labelJa: "オーストラリア英語",
    regionJa: "メルボルン・シドニー",
    rhotic: false,
    summaryJa: "イギリス寄りで母音が独特。ワーホリ・移住向け",
    variantNotesJa: {
      "r-l":
        "イギリス英語と同じく、母音が続かない /r/ は発音しません（非R音性）。",
      "i-vowels":
        "day・face の母音が「ダイ」寄りに聞こえるほど大きく動きます。",
      "u-vowels":
        "goose・boat の母音が前寄りになり、日本語の「ウ」「オウ」から離れます。",
      schwa:
        "語末の弱い母音が更に弱く、very が「ヴェリィ」より曖昧になります。",
    },
  },
  {
    id: "ca",
    labelEn: "Canada",
    labelJa: "カナダ英語",
    regionJa: "トロント・バンクーバー",
    rhotic: true,
    summaryJa: "アメリカに近く、ゆっくり聞き取りやすい",
    variantNotesJa: {
      "u-vowels":
        "about・house の母音が「アボウト」寄りになります（カナダ式上昇）。",
      rhythm:
        "アメリカ英語と同じくフラッピングがありますが、全体のテンポは穏やかです。",
    },
  },
];

/** General American is the safest default: the largest body of study material. */
export const DEFAULT_TARGET_ACCENT: Accent = "us-west";

export function getAccentInfo(id: Accent): AccentInfo {
  const found = ACCENTS.find((a) => a.id === id);
  if (!found) throw new Error(`Unknown accent: ${id}`);
  return found;
}

export function accentLabelJa(id: Accent): string {
  return getAccentInfo(id).labelJa;
}

/** Note for a phoneme group under the given accent, or null when it matches GA. */
export function accentVariantNote(id: Accent, slug: string): string | null {
  return getAccentInfo(id).variantNotesJa[slug] ?? null;
}

/**
 * Phoneme groups whose scoring reference shifts for this accent.
 * Used to badge the sounds list so a learner knows which drills are
 * accent-sensitive before they start.
 */
export function accentSensitiveSlugs(id: Accent): string[] {
  return Object.keys(getAccentInfo(id).variantNotesJa);
}
