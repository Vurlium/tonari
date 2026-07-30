/**
 * CEFR-J-style speaking ladder for Japanese learners.
 * Primary axis: 7 bands. Secondary label: 英検 equivalence.
 */

export type Level = "A1" | "A2L" | "A2H" | "B1L" | "B1H" | "B2" | "C1";

export type CefrBand = "A1" | "A2" | "B1" | "B2" | "C1";

export interface LevelTuning {
  partnerWordsPerTurn: [number, number];
  partnerVocabHint: string;
  ttsSpeed: number;
  turnCapMultiplier: number;
  hintPolicy: "always" | "when-stuck" | "never";
  allowIdioms: boolean;
  targetSentenceWords: [number, number];
}

export interface LevelMeta {
  id: Level;
  rank: number;
  cefr: CefrBand;
  cefrJ: string;
  nicknameJa: string;
  eikenJa: string;
  canDoJa: string[];
  tuning: LevelTuning;
}

export const LEVEL_ORDER: Level[] = [
  "A1",
  "A2L",
  "A2H",
  "B1L",
  "B1H",
  "B2",
  "C1",
];

/** Map old 4-value CEFR self-report to new bands. */
export const LEGACY_LEVEL_MAP: Record<string, Level> = {
  A1: "A1",
  A2: "A2H",
  B1: "B1L",
  B2: "B2",
  C1: "C1",
  A2L: "A2L",
  A2H: "A2H",
  B1L: "B1L",
  B1H: "B1H",
};

export function normalizeLevel(raw: string | undefined | null): Level {
  if (!raw) return "A2H";
  return LEGACY_LEVEL_MAP[raw] ?? "A2H";
}

export function levelRank(level: Level): number {
  return LEVEL_ORDER.indexOf(level);
}

export function compareLevel(a: Level, b: Level): number {
  return levelRank(a) - levelRank(b);
}

export function levelByRank(rank: number): Level {
  const clamped = Math.max(0, Math.min(LEVEL_ORDER.length - 1, rank));
  return LEVEL_ORDER[clamped]!;
}

export function nextLevel(level: Level): Level | null {
  const rank = levelRank(level);
  if (rank >= LEVEL_ORDER.length - 1) return null;
  return LEVEL_ORDER[rank + 1]!;
}

export function prevLevel(level: Level): Level | null {
  const rank = levelRank(level);
  if (rank <= 0) return null;
  return LEVEL_ORDER[rank - 1]!;
}

export function levelLabelJa(level: Level | string): string {
  const meta = LEVELS[normalizeLevel(level)];
  return meta?.nicknameJa ?? level;
}

export function levelEikenJa(level: Level | string): string {
  const meta = LEVELS[normalizeLevel(level)];
  return meta?.eikenJa ?? "";
}

export function levelCefrDisplay(level: Level | string): string {
  const meta = LEVELS[normalizeLevel(level)];
  if (!meta) return String(level);
  return `${meta.cefr} (${meta.cefrJ})`;
}

export function levelsInWindow(
  center: Level,
  below = 1,
  above = 1,
): Level[] {
  const centerRank = levelRank(center);
  return LEVEL_ORDER.filter((_, i) => {
    return i >= centerRank - below && i <= centerRank + above;
  });
}

export function scenarioFit(
  userLevel: Level,
  minLevel: Level,
  maxLevel: Level,
): "in-range" | "above" | "below" {
  const user = levelRank(userLevel);
  const min = levelRank(minLevel);
  const max = levelRank(maxLevel);
  if (user < min) return "above";
  if (user > max) return "below";
  return "in-range";
}

export function minLevelBadgeJa(minLevel: Level): string {
  return `${LEVELS[minLevel].cefr}から`;
}

export const LEVELS: Record<Level, LevelMeta> = {
  A1: {
    id: "A1",
    rank: 0,
    cefr: "A1",
    cefrJ: "Pre-A1–A1.3",
    nicknameJa: "単語とジェスチャーで伝える",
    eikenJa: "英検3級前後",
    canDoJa: [
      "ゆっくり話してもらえれば、名前や好きなものについて短く答えられる",
      "決まったフレーズを使って注文や挨拶ができる",
    ],
    tuning: {
      partnerWordsPerTurn: [3, 6],
      partnerVocabHint:
        "Use only the 500 most common English words. One short sentence. No idioms or phrasal verbs.",
      ttsSpeed: 0.75,
      turnCapMultiplier: 0.7,
      hintPolicy: "always",
      allowIdioms: false,
      targetSentenceWords: [3, 6],
    },
  },
  A2L: {
    id: "A2L",
    rank: 1,
    cefr: "A2",
    cefrJ: "A2.1",
    nicknameJa: "決まった言い方なら言える",
    eikenJa: "英検準2級",
    canDoJa: [
      "身近な話題について、短い文で質問したり答えたりできる",
      "ゆっくり話してもらえれば、日常の簡単なやりとりができる",
    ],
    tuning: {
      partnerWordsPerTurn: [5, 10],
      partnerVocabHint:
        "Use high-frequency vocabulary only. 1 sentence of 5–10 words. No idioms, no phrasal verbs beyond get/go/come. Contractions OK for it's/that's.",
      ttsSpeed: 0.82,
      turnCapMultiplier: 0.85,
      hintPolicy: "always",
      allowIdioms: false,
      targetSentenceWords: [5, 9],
    },
  },
  A2H: {
    id: "A2H",
    rank: 2,
    cefr: "A2",
    cefrJ: "A2.2",
    nicknameJa: "言いたいことは半分伝わる",
    eikenJa: "英検準2級プラス",
    canDoJa: [
      "買い物や道案内など、身近な場面で必要な情報を伝えられる",
      "短い説明をして、相手の簡単な質問に答えられる",
    ],
    tuning: {
      partnerWordsPerTurn: [8, 14],
      partnerVocabHint:
        "Use everyday spoken English. 1–2 short sentences. Simple questions OK. Avoid rare idioms.",
      ttsSpeed: 0.88,
      turnCapMultiplier: 0.9,
      hintPolicy: "when-stuck",
      allowIdioms: false,
      targetSentenceWords: [7, 12],
    },
  },
  B1L: {
    id: "B1L",
    rank: 3,
    cefr: "B1",
    cefrJ: "B1.1",
    nicknameJa: "用件は伝わる",
    eikenJa: "英検2級",
    canDoJa: [
      "仕事や旅行で、目的を達成するために会話を続けられる",
      "経験や予定について、短く説明できる",
    ],
    tuning: {
      partnerWordsPerTurn: [10, 18],
      partnerVocabHint:
        "Natural spoken English. 1–2 sentences. Common phrasal verbs OK. Keep grammar straightforward.",
      ttsSpeed: 0.94,
      turnCapMultiplier: 1,
      hintPolicy: "when-stuck",
      allowIdioms: true,
      targetSentenceWords: [10, 16],
    },
  },
  B1H: {
    id: "B1H",
    rank: 4,
    cefr: "B1",
    cefrJ: "B1.2",
    nicknameJa: "会話を続けられる",
    eikenJa: "英検2級+",
    canDoJa: [
      "意見や理由を述べ、相手の反応に応じて会話を続けられる",
      "想定外の質問にも、言い換えて答えられる",
    ],
    tuning: {
      partnerWordsPerTurn: [12, 22],
      partnerVocabHint:
        "Natural conversational English. 2 sentences max. Idioms and phrasal verbs OK if common.",
      ttsSpeed: 0.97,
      turnCapMultiplier: 1,
      hintPolicy: "when-stuck",
      allowIdioms: true,
      targetSentenceWords: [12, 18],
    },
  },
  B2: {
    id: "B2",
    rank: 5,
    cefr: "B2",
    cefrJ: "B2.1–B2.2",
    nicknameJa: "責任ある仕事ができる",
    eikenJa: "英検準1級",
    canDoJa: [
      "会議やプレゼンで、要点を整理して伝えられる",
      "専門外の話題でも、質問して理解を深められる",
    ],
    tuning: {
      partnerWordsPerTurn: [15, 28],
      partnerVocabHint:
        "Fluent spoken English. Natural pace. Nuanced vocabulary and idioms OK. Ask follow-up questions.",
      ttsSpeed: 1,
      turnCapMultiplier: 1.1,
      hintPolicy: "never",
      allowIdioms: true,
      targetSentenceWords: [14, 22],
    },
  },
  C1: {
    id: "C1",
    rank: 6,
    cefr: "C1",
    cefrJ: "C1",
    nicknameJa: "自在に話せる",
    eikenJa: "英検1級",
    canDoJa: [
      "複雑な話題について、論点を整理して説明できる",
      "場面に応じてフォーマルさを調整できる",
    ],
    tuning: {
      partnerWordsPerTurn: [18, 35],
      partnerVocabHint:
        "Native-like spoken English. Full range of idioms, hedging, and discourse markers. Challenge the learner.",
      ttsSpeed: 1,
      turnCapMultiplier: 1.15,
      hintPolicy: "never",
      allowIdioms: true,
      targetSentenceWords: [16, 28],
    },
  },
};

export function partnerPromptConstraints(level: Level): string {
  const meta = LEVELS[level];
  const [minW, maxW] = meta.tuning.partnerWordsPerTurn;
  return `The learner is CEFR ${meta.cefrJ} (${meta.nicknameJa}).
Reply in ${minW}-${maxW} words per turn (1-2 short spoken sentences).
${meta.tuning.partnerVocabHint}
${meta.tuning.allowIdioms ? "Idioms allowed." : "No idioms or rare phrasal verbs."}`;
}

export function levelTabLabel(level: Level | string): string {
  const map: Record<Level, string> = {
    A1: "A1",
    A2L: "A2",
    A2H: "A2+",
    B1L: "B1",
    B1H: "B1+",
    B2: "B2",
    C1: "C1",
  };
  return map[normalizeLevel(String(level))];
}

export function allLevels(): LevelMeta[] {
  return LEVEL_ORDER.map((id) => LEVELS[id]);
}
