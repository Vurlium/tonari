import type { RepairPhrase } from "@/lib/types";

export const REPAIR_PHRASES: RepairPhrase[] = [
  {
    en: "Sorry, I didn't catch that.",
    glossJa: "聞き取れませんでした",
  },
  {
    en: "Could you say that a bit more slowly?",
    glossJa: "もう少しゆっくり話してもらえますか？",
  },
  {
    en: "What does ___ mean?",
    glossJa: "___ ってどういう意味？",
  },
  {
    en: "Do you mean ___?",
    glossJa: "___ という意味ですか？",
  },
  {
    en: "Sorry, one second — let me think.",
    glossJa: "ちょっと待って、考えさせて",
  },
  {
    en: "How do you say ___ in English?",
    glossJa: "___ を英語で何と言う？",
  },
  {
    en: "Is it OK if I say it again?",
    glossJa: "もう一度言ってもいい？",
  },
  {
    en: "Could you repeat the last part?",
    glossJa: "最後の部分をもう一度お願いします",
  },
];

export const REPAIR_PHRASE_AUDIO: Record<string, string> = {
  "Sorry, I didn't catch that.": "/audio/repair/catch-that.mp3",
  "Could you say that a bit more slowly?": "/audio/repair/slowly.mp3",
  "What does ___ mean?": "/audio/repair/what-mean.mp3",
  "Do you mean ___?": "/audio/repair/do-you-mean.mp3",
  "Sorry, one second — let me think.": "/audio/repair/let-me-think.mp3",
  "How do you say ___ in English?": "/audio/repair/how-say.mp3",
  "Is it OK if I say it again?": "/audio/repair/say-again.mp3",
  "Could you repeat the last part?": "/audio/repair/repeat-last.mp3",
};
