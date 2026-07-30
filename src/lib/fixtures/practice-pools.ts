import type { Level } from "@/lib/levels";
import type { PracticeItem } from "@/lib/types";

export interface PooledShadow {
  kind: "shadow";
  id: string;
  text: string;
  nativeAudioUrl: string;
  level: Level;
  targetPhonemeSlugs: string[];
}

export interface PooledSentenceRep {
  kind: "sentence-rep";
  id: string;
  text: string;
  targetPhonemeSlugs: string[];
  level: Level;
}

export interface PooledRewritePick {
  kind: "rewrite-pick";
  id: string;
  textbook: string;
  options: string[];
  correctIndex: number;
  reasonJa: string;
  level: Level;
}

export type PooledItem = PooledShadow | PooledSentenceRep | PooledRewritePick;

const SHADOW_POOL: PooledShadow[] = [
  { kind: "shadow", id: "sh-a1-1", text: "Hello.", nativeAudioUrl: "/audio/shadow/hello.mp3", level: "A1", targetPhonemeSlugs: ["rhythm"] },
  { kind: "shadow", id: "sh-a1-2", text: "Thank you.", nativeAudioUrl: "/audio/shadow/thank-you.mp3", level: "A1", targetPhonemeSlugs: ["th"] },
  { kind: "shadow", id: "sh-a2l-1", text: "Can I get a coffee?", nativeAudioUrl: "/audio/shadow/coffee.mp3", level: "A2L", targetPhonemeSlugs: ["r-l", "ae"] },
  { kind: "shadow", id: "sh-a2l-2", text: "For here, please.", nativeAudioUrl: "/audio/shadow/for-here.mp3", level: "A2L", targetPhonemeSlugs: ["r-l"] },
  { kind: "shadow", id: "sh-a2h-1", text: "I'm good, thanks.", nativeAudioUrl: "/audio/shadow/im-good.mp3", level: "A2H", targetPhonemeSlugs: ["final-consonants"] },
  { kind: "shadow", id: "sh-a2h-2", text: "How's it going?", nativeAudioUrl: "/audio/shadow/how-going.mp3", level: "A2H", targetPhonemeSlugs: ["rhythm"] },
  { kind: "shadow", id: "sh-b1l-1", text: "I finished the report yesterday.", nativeAudioUrl: "/audio/shadow/report.mp3", level: "B1L", targetPhonemeSlugs: ["final-consonants", "word-stress"] },
  { kind: "shadow", id: "sh-b1l-2", text: "Could you say that again?", nativeAudioUrl: "/audio/shadow/say-again.mp3", level: "B1L", targetPhonemeSlugs: ["th", "ae"] },
  { kind: "shadow", id: "sh-b1h-1", text: "I'm blocked on the deployment.", nativeAudioUrl: "/audio/shadow/blocked.mp3", level: "B1H", targetPhonemeSlugs: ["clusters", "word-stress"] },
  { kind: "shadow", id: "sh-b2-1", text: "Let me walk you through the timeline.", nativeAudioUrl: "/audio/shadow/timeline.mp3", level: "B2", targetPhonemeSlugs: ["th", "rhythm"] },
  { kind: "shadow", id: "sh-c1-1", text: "I'd appreciate your perspective on this.", nativeAudioUrl: "/audio/shadow/perspective.mp3", level: "C1", targetPhonemeSlugs: ["schwa", "word-stress"] },
];

const SENTENCE_REP_POOL: PooledSentenceRep[] = [
  { kind: "sentence-rep", id: "sr-a1-1", text: "Nice to meet you.", targetPhonemeSlugs: ["rhythm"], level: "A1" },
  { kind: "sentence-rep", id: "sr-a2l-1", text: "I would like a latte.", targetPhonemeSlugs: ["r-l", "ae"], level: "A2L" },
  { kind: "sentence-rep", id: "sr-a2h-1", text: "Is it recycling day tomorrow?", targetPhonemeSlugs: ["r-l", "schwa"], level: "A2H" },
  { kind: "sentence-rep", id: "sr-b1l-1", text: "Today I'm working on the frontend.", targetPhonemeSlugs: ["th", "word-stress"], level: "B1L" },
  { kind: "sentence-rep", id: "sr-b1h-1", text: "Does that align with your expectations?", targetPhonemeSlugs: ["schwa", "word-stress"], level: "B1H" },
  { kind: "sentence-rep", id: "sr-b2-1", text: "I'll follow up with the details by email.", targetPhonemeSlugs: ["final-consonants", "clusters"], level: "B2" },
  { kind: "sentence-rep", id: "sr-c1-1", text: "What does success look like in this role?", targetPhonemeSlugs: ["word-stress", "rhythm"], level: "C1" },
];

const REWRITE_POOL: PooledRewritePick[] = [
  {
    kind: "rewrite-pick",
    id: "rw-a2l-1",
    textbook: "I would like to purchase a coffee.",
    options: ["Can I get a coffee?", "I want buy coffee.", "Coffee please me."],
    correctIndex: 0,
    reasonJa: "カフェでは Can I get… が自然",
    level: "A2L",
  },
  {
    kind: "rewrite-pick",
    id: "rw-a2h-1",
    textbook: "I am fine, thank you, and you?",
    options: ["I'm good, thanks. You?", "Fine thank you.", "I am very well."],
    correctIndex: 0,
    reasonJa: "I'm good, thanks がカジュアルな定番",
    level: "A2H",
  },
  {
    kind: "rewrite-pick",
    id: "rw-b1l-1",
    textbook: "Shall we have lunch together?",
    options: ["Do you want to grab lunch?", "We lunch?", "Let's eating lunch."],
    correctIndex: 0,
    reasonJa: "grab lunch が口語で自然",
    level: "B1L",
  },
  {
    kind: "rewrite-pick",
    id: "rw-b1h-1",
    textbook: "I will do it.",
    options: ["I'll take care of it.", "I do it.", "It is my doing."],
    correctIndex: 0,
    reasonJa: "take care of it の方が頼もしく聞こえる",
    level: "B1H",
  },
  {
    kind: "rewrite-pick",
    id: "rw-b2-1",
    textbook: "That is a good question.",
    options: ["That's a great question.", "Good question you have.", "Question is good."],
    correctIndex: 0,
    reasonJa: "プレゼンQ&Aの定番フレーズ",
    level: "B2",
  },
];

export const PRACTICE_POOLS = {
  shadow: SHADOW_POOL,
  sentenceRep: SENTENCE_REP_POOL,
  rewrite: REWRITE_POOL,
};

export function pickPoolItems<T extends PooledItem>(
  pool: T[],
  allowedLevels: Level[],
  weakPhonemes: string[],
  count: number,
): T[] {
  const levelSet = new Set(allowedLevels);
  let candidates = pool.filter((item) => levelSet.has(item.level));

  if (weakPhonemes.length > 0) {
    const withWeak = candidates.filter((item) => {
      const slugs =
        item.kind === "rewrite-pick"
          ? []
          : item.targetPhonemeSlugs;
      return slugs.some((s) => weakPhonemes.includes(s));
    });
    if (withWeak.length >= count) {
      candidates = withWeak;
    }
  }

  const shuffled = [...candidates].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function toPracticeItem(item: PooledItem): PracticeItem {
  if (item.kind === "shadow") {
    return {
      kind: "shadow",
      id: item.id,
      text: item.text,
      nativeAudioUrl: item.nativeAudioUrl,
    };
  }
  if (item.kind === "sentence-rep") {
    return {
      kind: "sentence-rep",
      id: item.id,
      text: item.text,
      targetPhonemeSlugs: item.targetPhonemeSlugs,
    };
  }
  return {
    kind: "rewrite-pick",
    id: item.id,
    textbook: item.textbook,
    options: item.options,
    correctIndex: item.correctIndex,
    reasonJa: item.reasonJa,
  };
}
