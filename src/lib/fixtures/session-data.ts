import type { PracticeSession, PracticeSentence } from "@/lib/types";
import { PRACTICE_SENTENCES } from "./sentences";

export const SESSION_STORAGE_KEY = "tonari-practice-session";

export const TODAY_SESSION: PracticeSession = {
  id: "session-today-template",
  date: "2026-07-27",
  themeJa: "カフェと日常の発音",
  profileLevel: "A2H",
  targetPhonemeSlugs: ["r-l", "clusters"],
  estimatedMinutes: 5,
  phases: [
    {
      phase: "warmup",
      items: [
        {
          kind: "shadow",
          id: "warm-1",
          text: "Can I get a coffee?",
          nativeAudioUrl: "/audio/shadow/coffee.mp3",
        },
        {
          kind: "shadow",
          id: "warm-2",
          text: "For here, please.",
          nativeAudioUrl: "/audio/shadow/for-here.mp3",
        },
        {
          kind: "shadow",
          id: "warm-3",
          text: "I'm good, thanks.",
          nativeAudioUrl: "/audio/shadow/im-good.mp3",
        },
      ],
    },
    {
      phase: "drill",
      items: [
        {
          kind: "minimal-pair",
          id: "drill-1",
          groupSlug: "r-l",
          pairs: [
            { a: "right", b: "light", ipaA: "/ɹaɪt/", ipaB: "/laɪt/" },
            { a: "rice", b: "lice", ipaA: "/ɹaɪs/", ipaB: "/laɪs/" },
          ],
        },
        {
          kind: "minimal-pair",
          id: "drill-2",
          groupSlug: "clusters",
          pairs: [
            { a: "street", b: "sutoreeto", ipaA: "/stɹiːt/", ipaB: "/sutoreːto/" },
            { a: "strength", b: "sutoren", ipaA: "/stɹɛŋθ/", ipaB: "/sutoren/" },
          ],
        },
      ],
    },
    {
      phase: "dialogue",
      items: [
        {
          kind: "dialogue",
          id: "dlg-1",
          personaId: "emma",
          script: [
            {
              id: "dlg-1-p1",
              speaker: "partner",
              text: "Hey, what can I get you?",
              translationJa: "こんにちは！何にしますか？",
              createdAt: "2026-07-27T08:00:00.000Z",
            },
          ],
          userIntentsJa: ["注文する", "サイズを言う", "お礼を言う"],
        },
      ],
    },
    {
      phase: "naturalness",
      items: [
        {
          kind: "rewrite-pick",
          id: "nat-1",
          textbook: "I would like to purchase a coffee.",
          options: [
            "Can I get a coffee?",
            "I want buy coffee please.",
            "Coffee me give.",
          ],
          correctIndex: 0,
          reasonJa: "purchase は店では使いません",
        },
      ],
    },
    {
      phase: "wrapup",
      items: [
        {
          kind: "sentence-rep",
          id: "wrap-1",
          text: PRACTICE_SENTENCES[0].text,
          targetPhonemeSlugs: ["r-l"],
        },
        {
          kind: "sentence-rep",
          id: "wrap-2",
          text: PRACTICE_SENTENCES[24].text,
          targetPhonemeSlugs: ["clusters", "r-l"],
        },
      ],
    },
  ],
  currentPhaseIndex: 0,
  currentItemIndex: 0,
  results: {},
  deferredItemIds: [],
  completedAt: null,
  silentMode: false,
};

export const CONVERSATION_HINTS = [
  "Can I get a large latte?",
  "For here, please.",
  "Could you make it oat milk?",
];

export const PARTNER_REPLIES = [
  "Hey! What can I get started for you?",
  "Sure — what size?",
  "Got it. Anything else?",
  "That'll be $5.50. Name for the order?",
  "Thanks! It'll be ready at the end of the bar.",
];

/** Japanese gloss for partner lines and common user utterances in conversation UI. */
export const CONVERSATION_TRANSLATIONS: Record<string, string> = {
  "Hey! What can I get started for you?": "こんにちは！何になさいますか？",
  "Hey, what can I get you?": "こんにちは！何にしますか？",
  "Sure — what size?": "はい、サイズは？",
  "Got it. Anything else?": "了解。他に何かありますか？",
  "That'll be $5.50. Name for the order?": "5.50ドルです。お名前は？",
  "Thanks! It'll be ready at the end of the bar.":
    "ありがとう！カウンター端でお渡しします。",
  "Can I get a large latte?": "ラージのラテをください。",
  "Can I get a coffee?": "コーヒーをください。",
  "For here, please.": "店内でお願いします。",
  "I'm good, thanks.": "大丈夫です、ありがとう。",
  "Could you make it oat milk?": "オーツミルクにできますか？",
  "Sorry, could you say that again?": "すみません、もう一度言ってもらえますか？",
};

export function getConversationTranslation(text: string): string | undefined {
  const trimmed = text.trim();
  return (
    CONVERSATION_TRANSLATIONS[trimmed] ??
    PRACTICE_SENTENCES.find((s: PracticeSentence) => s.text === trimmed)
      ?.translationJa
  );
}
