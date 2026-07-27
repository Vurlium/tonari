import type { UtteranceResult, PhonemeScore, WordScore } from "@/lib/types";
import { scoreToBand } from "@/lib/utils";

function ps(
  ipa: string,
  groupSlug: string,
  score: number,
  extras?: Partial<PhonemeScore>
): PhonemeScore {
  return {
    ipa,
    groupSlug,
    score,
    band: scoreToBand(score),
    ...extras,
  };
}

function ws(
  word: string,
  ipa: string,
  score: number,
  phonemes: PhonemeScore[],
  start: number,
  end: number
): WordScore {
  return { word, ipa, score, band: scoreToBand(score), phonemes, start, end };
}

export const highClarityLowNaturalness: UtteranceResult = {
  pronunciation: {
    id: "rep-coffee-purchase",
    targetText: "I would like to purchase a coffee.",
    transcript: "I would like to purchase a coffee.",
    clarity: 91,
    words: [
      ws("I", "/aɪ/", 95, [ps("aɪ", "i-vowels", 95)], 0, 1),
      ws("would", "/wʊd/", 92, [ps("w", "w-u", 90), ps("ʊ", "u-vowels", 94), ps("d", "final-consonants", 92)], 2, 7),
      ws("like", "/laɪk/", 93, [ps("l", "r-l", 91), ps("aɪ", "i-vowels", 94), ps("k", "final-consonants", 94)], 8, 12),
      ws("to", "/tə/", 90, [ps("t", "final-consonants", 88), ps("ə", "schwa", 92)], 13, 15),
      ws("purchase", "/ˈpɝtʃəs/", 89, [
        ps("p", "final-consonants", 90),
        ps("ɝ", "er", 88),
        ps("tʃ", "s-sh", 87),
        ps("ə", "schwa", 90),
        ps("s", "s-sh", 91),
      ], 16, 24),
      ws("a", "/ə/", 94, [ps("ə", "schwa", 94)], 25, 26),
      ws("coffee.", "/ˈkɔfi/", 92, [
        ps("k", "final-consonants", 93),
        ps("ɔ", "ae", 90),
        ps("f", "f-h", 94),
        ps("i", "i-vowels", 91),
      ], 27, 34),
    ],
    rhythm: {
      targetBeats: [
        { syllable: "would", stress: 0, durationMs: 120 },
        { syllable: "like", stress: 1, durationMs: 180 },
        { syllable: "pur", stress: 2, durationMs: 220 },
        { syllable: "chase", stress: 0, durationMs: 130 },
        { syllable: "a", stress: 0, durationMs: 80 },
        { syllable: "cof", stress: 2, durationMs: 210 },
        { syllable: "fee", stress: 0, durationMs: 140 },
      ],
      producedBeats: [
        { syllable: "would", stress: 0, durationMs: 150 },
        { syllable: "like", stress: 1, durationMs: 160 },
        { syllable: "pur", stress: 1, durationMs: 170 },
        { syllable: "chase", stress: 1, durationMs: 165 },
        { syllable: "a", stress: 0, durationMs: 145 },
        { syllable: "cof", stress: 1, durationMs: 155 },
        { syllable: "fee", stress: 1, durationMs: 160 },
      ],
      score: 72,
      issues: ["flat-mora-timing", "wrong-stress-position"],
      captionJa: "どの音節も同じ長さで、強い音が弱くなっています",
    },
    topIssues: [
      ps("ɝ", "er", 88, { tipJa: "舌を丸めて短く" }),
      ps("tʃ", "s-sh", 87, { tipJa: "舌を少し丸める" }),
    ],
    userAudioUrl: "/audio/fixtures/coffee-purchase-user.mp3",
    nativeAudioUrl: "/audio/fixtures/coffee-purchase-native.mp3",
    durationMs: 3200,
    createdAt: "2026-07-20T08:15:00.000Z",
    referenceAccent: "us-west",
  },
  naturalness: {
    naturalness: 38,
    isTextbook: true,
    detectedRegister: "polite",
    expectedRegister: "casual",
    rewrites: [
      {
        id: "rw-coffee-1",
        original: "I would like to purchase a coffee.",
        natural: "Can I get a coffee?",
        reasonJa: "purchase は店では使いません。would like も堅いです。",
        register: "casual",
        impact: "high",
        audioUrl: "/audio/fixtures/coffee-natural.mp3",
      },
      {
        id: "rw-coffee-2",
        original: "I would like to purchase a coffee.",
        natural: "I'll have a coffee, please.",
        reasonJa: "カフェでは I'll have が定番です。",
        register: "polite",
        impact: "medium",
      },
    ],
  },
};

export const lowClarityHighNaturalness: UtteranceResult = {
  pronunciation: {
    id: "rep-latte-order",
    targetText: "Can I get a large latte?",
    transcript: "Can I get a large latte?",
    clarity: 54,
    words: [
      ws("Can", "/kæn/", 78, [ps("k", "final-consonants", 80), ps("æ", "ae", 76), ps("n", "n-ng", 78)], 0, 3),
      ws("I", "/aɪ/", 88, [ps("aɪ", "i-vowels", 88)], 4, 5),
      ws("get", "/ɡɛt/", 82, [ps("ɡ", "final-consonants", 84), ps("ɛ", "ae", 80), ps("t", "final-consonants", 82)], 6, 9),
      ws("a", "/ə/", 85, [ps("ə", "schwa", 85)], 10, 11),
      ws("large", "/lɑɹdʒ/", 48, [
        ps("l", "r-l", 41, {
          producedAs: "ɾ",
          producedKatakanaised: "ラージ",
          tipJa: "舌先を歯茎に当て、丸めない",
        }),
        ps("ɑ", "ae", 58, { tipJa: "口を大きく開いて /ɑ/" }),
        ps("ɹ", "r-l", 44, { producedAs: "ɾ", tipJa: "舌を丸める" }),
        ps("dʒ", "z-dz", 52),
      ], 12, 17),
      ws("latte?", "/ˈlɑteɪ/", 55, [
        ps("l", "r-l", 46, { producedAs: "ɾ" }),
        ps("ɑ", "ae", 60),
        ps("t", "final-consonants", 58),
        ps("eɪ", "i-vowels", 62),
      ], 18, 24),
    ],
    rhythm: {
      targetBeats: [
        { syllable: "Can", stress: 0, durationMs: 100 },
        { syllable: "I", stress: 0, durationMs: 60 },
        { syllable: "get", stress: 0, durationMs: 90 },
        { syllable: "a", stress: 0, durationMs: 50 },
        { syllable: "large", stress: 2, durationMs: 240 },
        { syllable: "lat", stress: 2, durationMs: 200 },
        { syllable: "te", stress: 0, durationMs: 100 },
      ],
      producedBeats: [
        { syllable: "Can", stress: 1, durationMs: 155 },
        { syllable: "I", stress: 1, durationMs: 150 },
        { syllable: "get", stress: 1, durationMs: 158 },
        { syllable: "a", stress: 1, durationMs: 152 },
        { syllable: "large", stress: 1, durationMs: 160 },
        { syllable: "lat", stress: 1, durationMs: 158 },
        { syllable: "te", stress: 1, durationMs: 155 },
      ],
      score: 42,
      issues: ["flat-mora-timing"],
      captionJa: "すべての音節が等間隔 — モーラ拍の癖が残っています",
    },
    topIssues: [
      ps("l", "r-l", 41, {
        producedAs: "ɾ",
        producedKatakanaised: "ラージ",
        tipJa: "large の最初は /l/ — 舌先を歯茎に",
      }),
      ps("ɑ", "ae", 58, { tipJa: "large の母音は /ɑ/ — 口を大きく" }),
      ps("ɹ", "r-l", 44, { producedAs: "ɾ", tipJa: "舌を丸めて上顎に近づける" }),
    ],
    userAudioUrl: "/audio/fixtures/latte-user.mp3",
    nativeAudioUrl: "/audio/fixtures/latte-native.mp3",
    durationMs: 2100,
    createdAt: "2026-07-21T12:30:00.000Z",
    referenceAccent: "us-west",
  },
  naturalness: {
    naturalness: 88,
    isTextbook: false,
    detectedRegister: "casual",
    expectedRegister: "casual",
    rewrites: [],
  },
};

export const clusterFailure: UtteranceResult = {
  pronunciation: {
    id: "rep-straight-street",
    targetText: "I walked straight to the street.",
    transcript: "I walked straight to the street.",
    clarity: 62,
    words: [
      ws("I", "/aɪ/", 90, [ps("aɪ", "i-vowels", 90)], 0, 1),
      ws("walked", "/wɔkt/", 75, [
        ps("w", "w-u", 78),
        ps("ɔ", "ae", 72),
        ps("k", "final-consonants", 76),
        ps("t", "final-consonants", 74),
      ], 2, 8),
      ws("straight", "/stɹeɪt/", 38, [
        ps("s", "s-sh", 70),
        ps("t", "clusters", 35, {
          producedAs: "tə",
          producedKatakanaised: "ストレイト",
          tipJa: "st の間に母音を入れない",
        }),
        ps("ɹ", "clusters", 32, { producedAs: "ɾ", tipJa: "str を一続きの子音に" }),
        ps("eɪ", "i-vowels", 68),
        ps("t", "final-consonants", 55),
      ], 9, 17),
      ws("to", "/tə/", 82, [ps("t", "final-consonants", 80), ps("ə", "schwa", 84)], 18, 20),
      ws("the", "/ðə/", 78, [ps("ð", "th", 76), ps("ə", "schwa", 80)], 21, 24),
      ws("street.", "/stɹiːt/", 40, [
        ps("s", "s-sh", 72),
        ps("t", "clusters", 35, { producedKatakanaised: "ストリート" }),
        ps("ɹ", "r-l", 45, { producedAs: "ɾ" }),
        ps("iː", "i-vowels", 70),
        ps("t", "final-consonants", 58),
      ], 25, 32),
    ],
    rhythm: {
      targetBeats: [
        { syllable: "walked", stress: 2, durationMs: 220 },
        { syllable: "straight", stress: 2, durationMs: 260 },
        { syllable: "to", stress: 0, durationMs: 70 },
        { syllable: "the", stress: 0, durationMs: 60 },
        { syllable: "street", stress: 2, durationMs: 240 },
      ],
      producedBeats: [
        { syllable: "walked", stress: 1, durationMs: 180 },
        { syllable: "su", stress: 1, durationMs: 175 },
        { syllable: "to", stress: 1, durationMs: 178 },
        { syllable: "re", stress: 1, durationMs: 182 },
        { syllable: "i", stress: 1, durationMs: 176 },
        { syllable: "to", stress: 1, durationMs: 180 },
        { syllable: "to", stress: 1, durationMs: 174 },
        { syllable: "the", stress: 1, durationMs: 178 },
        { syllable: "su", stress: 1, durationMs: 181 },
        { syllable: "to", stress: 1, durationMs: 177 },
        { syllable: "ri", stress: 1, durationMs: 179 },
        { syllable: "to", stress: 1, durationMs: 183 },
      ],
      score: 35,
      issues: ["inserted-vowel", "flat-mora-timing"],
      captionJa: "straight が su-to-re-i-to に分解されています",
    },
    topIssues: [
      ps("t", "clusters", 35, {
        producedAs: "tə",
        producedKatakanaised: "ストレイト",
        tipJa: "子音連続に母音を挿入しない",
      }),
      ps("ɹ", "clusters", 32, { producedAs: "ɾ", tipJa: "str を一つの塊として発音" }),
      ps("t", "clusters", 35, { producedKatakanaised: "ストリート", tipJa: "street も同じ問題" }),
    ],
    userAudioUrl: "/audio/fixtures/straight-user.mp3",
    nativeAudioUrl: "/audio/fixtures/straight-native.mp3",
    durationMs: 2800,
    createdAt: "2026-07-22T19:00:00.000Z",
    referenceAccent: "us-west",
  },
  naturalness: {
    naturalness: 76,
    isTextbook: false,
    detectedRegister: "casual",
    expectedRegister: "casual",
    rewrites: [],
  },
};

export const strongResult: UtteranceResult = {
  pronunciation: {
    id: "rep-great-idea",
    targetText: "I think that's a great idea.",
    transcript: "I think that's a great idea.",
    clarity: 89,
    words: [
      ws("I", "/aɪ/", 94, [ps("aɪ", "i-vowels", 94)], 0, 1),
      ws("think", "/θɪŋk/", 78, [
        ps("θ", "th", 71, { tipJa: "舌を歯で軽くはさむ — あと一歩" }),
        ps("ɪ", "i-vowels", 88),
        ps("ŋ", "n-ng", 85),
        ps("k", "final-consonants", 86),
      ], 2, 7),
      ws("that's", "/ðæts/", 86, [
        ps("ð", "th", 82),
        ps("æ", "ae", 88),
        ps("t", "final-consonants", 86),
        ps("s", "s-sh", 87),
      ], 8, 14),
      ws("a", "/ə/", 92, [ps("ə", "schwa", 92)], 15, 16),
      ws("great", "/ɡɹeɪt/", 90, [
        ps("ɡ", "final-consonants", 91),
        ps("ɹ", "r-l", 88),
        ps("eɪ", "i-vowels", 90),
        ps("t", "final-consonants", 91),
      ], 17, 22),
      ws("idea.", "/aɪˈdɪə/", 91, [
        ps("aɪ", "i-vowels", 92),
        ps("d", "final-consonants", 90),
        ps("ɪ", "i-vowels", 90),
        ps("ə", "schwa", 91),
      ], 23, 29),
    ],
    rhythm: {
      targetBeats: [
        { syllable: "think", stress: 2, durationMs: 230 },
        { syllable: "that's", stress: 0, durationMs: 100 },
        { syllable: "a", stress: 0, durationMs: 50 },
        { syllable: "great", stress: 2, durationMs: 220 },
        { syllable: "i", stress: 1, durationMs: 140 },
        { syllable: "de", stress: 0, durationMs: 90 },
        { syllable: "a", stress: 0, durationMs: 80 },
      ],
      producedBeats: [
        { syllable: "think", stress: 2, durationMs: 225 },
        { syllable: "that's", stress: 0, durationMs: 95 },
        { syllable: "a", stress: 0, durationMs: 48 },
        { syllable: "great", stress: 2, durationMs: 215 },
        { syllable: "i", stress: 1, durationMs: 135 },
        { syllable: "de", stress: 0, durationMs: 88 },
        { syllable: "a", stress: 0, durationMs: 78 },
      ],
      score: 86,
      issues: [],
      captionJa: "内容語の強調がはっきりしています",
    },
    topIssues: [
      ps("θ", "th", 71, { tipJa: "think の /θ/ — 舌を歯で軽くはさむ" }),
    ],
    userAudioUrl: "/audio/fixtures/great-idea-user.mp3",
    nativeAudioUrl: "/audio/fixtures/great-idea-native.mp3",
    durationMs: 2400,
    createdAt: "2026-07-23T07:45:00.000Z",
    referenceAccent: "us-west",
  },
  naturalness: {
    naturalness: 84,
    isTextbook: false,
    detectedRegister: "casual",
    expectedRegister: "casual",
    rewrites: [],
  },
};

export const MOCK_REPORTS = {
  highClarityLowNaturalness,
  lowClarityHighNaturalness,
  clusterFailure,
  strongResult,
} as const;

export type MockReportKey = keyof typeof MOCK_REPORTS;
