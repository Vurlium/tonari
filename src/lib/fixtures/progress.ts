import type {
  ProgressStats,
  PhonemeMastery,
  Achievement,
  SessionSummary,
  Score,
} from "@/lib/types";
import { PHONEME_GROUPS } from "@/lib/fixtures/phonemes";

function dateOffset(daysAgo: number): string {
  const d = new Date("2026-07-27");
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

/** Deterministic noise for reproducible fixture data. */
function seededNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** Generates 90 days of noisy trend data with plateaus and dips. */
function generateTrend(
  startScore: number,
  endScore: number,
  days: number
): { date: string; score: Score }[] {
  const points: { date: string; score: Score }[] = [];
  let current = startScore;

  for (let i = days - 1; i >= 0; i--) {
    const progress = (days - 1 - i) / (days - 1);
    const target = startScore + (endScore - startScore) * progress;

    if (i > 60 && i < 75) {
      current = target + Math.sin(i * 0.5) * 3;
    } else if (i > 30 && i < 38) {
      current = target - 8 + seededNoise(i) * 4;
    } else if (i > 10 && i < 15) {
      current = target + 2 + Math.sin(i) * 2;
    } else {
      current = target + (seededNoise(i + 100) * 6 - 3);
    }

    if (i % 7 === 3 && seededNoise(i + 200) > 0.6) {
      continue;
    }

    points.push({
      date: dateOffset(i),
      score: Math.round(Math.max(35, Math.min(95, current))),
    });
  }

  return points;
}

function buildMastery(
  overrides: Record<
    string,
    Partial<PhonemeMastery> & { score: Score | null }
  >
): PhonemeMastery[] {
  return PHONEME_GROUPS.map((g) => {
    const o = overrides[g.slug];
    const score = o?.score ?? null;
    let status: PhonemeMastery["status"] = "untested";
    if (score !== null) {
      if (score >= 85) status = "mastered";
      else if (score >= 65) status = "practicing";
      else status = "weak";
    }
    if (o?.status) status = o.status;

    return {
      slug: g.slug,
      score,
      attempts: o?.attempts ?? (score !== null ? (seededNoise(g.slug.length) * 30 + 5) | 0 : 0),
      lastPracticedAt: o?.lastPracticedAt ?? (score !== null ? dateOffset(2) + "T10:00:00.000Z" : null),
      trend: o?.trend ?? (score !== null
        ? [
            { date: dateOffset(14), score: Math.max(0, (score ?? 0) - 12) },
            { date: dateOffset(7), score: Math.max(0, (score ?? 0) - 5) },
            { date: dateOffset(0), score: score ?? 0 },
          ]
        : []),
      status,
    };
  });
}

const activeMastery = buildMastery({
  "r-l": { score: 41, status: "weak", attempts: 34, lastPracticedAt: "2026-07-26T09:00:00.000Z" },
  th: { score: 72, status: "practicing", attempts: 52, lastPracticedAt: "2026-07-27T08:00:00.000Z" },
  "v-b": { score: 74, status: "practicing", attempts: 18 },
  "f-h": { score: 88, status: "mastered", attempts: 22 },
  "s-sh": { score: 69, status: "practicing", attempts: 15 },
  "z-dz": { score: null, status: "untested", attempts: 0, lastPracticedAt: null, trend: [] },
  "n-ng": { score: 91, status: "mastered", attempts: 28 },
  "dark-l": { score: null, status: "untested", attempts: 0, lastPracticedAt: null, trend: [] },
  "w-u": { score: 55, status: "weak", attempts: 12 },
  ae: { score: 63, status: "practicing", attempts: 25 },
  "i-vowels": { score: 77, status: "practicing", attempts: 20 },
  "u-vowels": { score: 86, status: "mastered", attempts: 19 },
  schwa: { score: 68, status: "practicing", attempts: 16 },
  er: { score: 58, status: "weak", attempts: 14 },
  clusters: { score: 38, status: "weak", attempts: 29, lastPracticedAt: "2026-07-25T20:00:00.000Z" },
  "final-consonants": { score: 70, status: "practicing", attempts: 31 },
  "word-stress": { score: 67, status: "practicing", attempts: 24 },
  rhythm: { score: 44, status: "weak", attempts: 21, lastPracticedAt: "2026-07-24T22:00:00.000Z" },
});

const firstWeekMastery = buildMastery({
  "r-l": { score: 28, status: "weak", attempts: 4 },
  th: { score: 35, status: "weak", attempts: 6 },
  "v-b": { score: 42, status: "weak", attempts: 3 },
  "f-h": { score: 55, status: "weak", attempts: 5 },
  "s-sh": { score: 38, status: "weak", attempts: 2 },
  "z-dz": { score: null, status: "untested", attempts: 0, lastPracticedAt: null, trend: [] },
  "n-ng": { score: 48, status: "weak", attempts: 4 },
  "dark-l": { score: null, status: "untested", attempts: 0, lastPracticedAt: null, trend: [] },
  "w-u": { score: 32, status: "weak", attempts: 2 },
  ae: { score: 40, status: "weak", attempts: 5 },
  "i-vowels": { score: 45, status: "weak", attempts: 4 },
  "u-vowels": { score: 52, status: "weak", attempts: 3 },
  schwa: { score: 30, status: "weak", attempts: 3 },
  er: { score: 35, status: "weak", attempts: 2 },
  clusters: { score: 22, status: "weak", attempts: 5 },
  "final-consonants": { score: 38, status: "weak", attempts: 6 },
  "word-stress": { score: 33, status: "weak", attempts: 4 },
  rhythm: { score: 25, status: "weak", attempts: 3 },
});

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "ach-streak-7",
    titleJa: "7日連続",
    descriptionJa: "7日間連続で練習しました",
    icon: "flame",
    unlockedAt: "2026-04-08T00:00:00.000Z",
  },
  {
    id: "ach-streak-14",
    titleJa: "14日連続",
    descriptionJa: "2週間連続で練習しました",
    icon: "flame",
    unlockedAt: "2026-04-15T00:00:00.000Z",
  },
  {
    id: "ach-streak-21",
    titleJa: "21日連続",
    descriptionJa: "3週間連続で練習しました",
    icon: "flame",
    unlockedAt: "2026-07-20T00:00:00.000Z",
  },
  {
    id: "ach-th-50",
    titleJa: "th を 50 回練習",
    descriptionJa: "/θ/ /ð/ を50回以上練習しました",
    icon: "mic",
    unlockedAt: "2026-06-10T00:00:00.000Z",
  },
  {
    id: "ach-no-repair",
    titleJa: "聞き返しなし",
    descriptionJa: "初めて言い直しをせずに会話を終えました",
    icon: "message-circle",
    unlockedAt: "2026-05-22T00:00:00.000Z",
  },
  {
    id: "ach-rewrite-10",
    titleJa: "教科書っぽさを10回直した",
    descriptionJa: "不自然な表現を10回以上修正しました",
    icon: "pen-line",
    unlockedAt: "2026-06-28T00:00:00.000Z",
  },
  {
    id: "ach-speaking-60",
    titleJa: "60分話した",
    descriptionJa: "累計60分の発話時間に到達",
    icon: "clock",
    unlockedAt: null,
    progress: { current: 47, target: 60 },
  },
  {
    id: "ach-master-5",
    titleJa: "5音をマスター",
    descriptionJa: "5つの音をマスターしました",
    icon: "award",
    unlockedAt: null,
    progress: { current: 3, target: 5 },
  },
  {
    id: "ach-scenario-5",
    titleJa: "5シナリオクリア",
    descriptionJa: "5つのシナリオを完了しました",
    icon: "map",
    unlockedAt: null,
    progress: { current: 4, target: 5 },
  },
  {
    id: "ach-clarity-80",
    titleJa: "通じる 80 到達",
    descriptionJa: "通じるスコアが80を超えました",
    icon: "trending-up",
    unlockedAt: null,
    progress: { current: 76, target: 80 },
  },
  {
    id: "ach-natural-80",
    titleJa: "自然さ 80 到達",
    descriptionJa: "自然さスコアが80を超えました",
    icon: "sparkles",
    unlockedAt: null,
    progress: { current: 72, target: 80 },
  },
  {
    id: "ach-silent-10",
    titleJa: "サイレント10回",
    descriptionJa: "サイレントモードで10回練習しました",
    icon: "volume-x",
    unlockedAt: null,
    progress: { current: 6, target: 10 },
  },
  {
    id: "ach-early-bird",
    titleJa: "早朝練習",
    descriptionJa: "朝7時前に練習しました",
    icon: "sunrise",
    unlockedAt: null,
    progress: { current: 0, target: 1 },
  },
  {
    id: "ach-streak-30",
    titleJa: "30日連続",
    descriptionJa: "30日間連続で練習しました",
    icon: "crown",
    unlockedAt: null,
    progress: { current: 23, target: 30 },
  },
];

export const SESSION_HISTORY: SessionSummary[] = [
  {
    sessionId: "sess-041",
    kind: "daily",
    clarity: 76,
    naturalness: 72,
    clarityDelta: 3,
    naturalnessDelta: 1,
    headlineJa: "r-l と ae に集中 — ラージの区別が少し良くなりました",
    soundsPracticed: [
      { slug: "r-l", before: 38, after: 41 },
      { slug: "ae", before: 60, after: 63 },
    ],
    rewrites: [],
    speakingSeconds: 312,
    xpEarned: 45,
    streakAfter: 23,
    tomorrowPreviewJa: "明日は clusters と rhythm を重点的に",
  },
  {
    sessionId: "sess-040",
    kind: "scenario",
    clarity: 54,
    naturalness: 88,
    clarityDelta: -2,
    naturalnessDelta: 5,
    headlineJa: "注文は自然だったが、large の /l/ がまだ弱い",
    soundsPracticed: [{ slug: "r-l", before: 40, after: 38 }],
    rewrites: [],
    speakingSeconds: 245,
    xpEarned: 38,
    streakAfter: 22,
    tomorrowPreviewJa: "r-l の最小対をもう1セット",
  },
  {
    sessionId: "sess-039",
    kind: "daily",
    clarity: 68,
    naturalness: 65,
    clarityDelta: 2,
    naturalnessDelta: -1,
    headlineJa: "th は安定。word-stress にまだ平坦さが残る",
    soundsPracticed: [
      { slug: "th", before: 70, after: 72 },
      { slug: "word-stress", before: 65, after: 67 },
    ],
    rewrites: [
      {
        id: "rw-s039",
        original: "I would like to confirm the schedule.",
        natural: "Can we confirm the schedule?",
        reasonJa: "would like to confirm は堅い",
        register: "business",
        impact: "medium",
      },
    ],
    speakingSeconds: 298,
    xpEarned: 42,
    streakAfter: 21,
    tomorrowPreviewJa: "明日は th の文の中での練習",
  },
  {
    sessionId: "sess-038",
    kind: "free-talk",
    clarity: 71,
    naturalness: 78,
    clarityDelta: 1,
    naturalnessDelta: 3,
    headlineJa: "フリートーク — 話題を維持できた",
    soundsPracticed: [],
    rewrites: [],
    speakingSeconds: 420,
    xpEarned: 35,
    streakAfter: 20,
    tomorrowPreviewJa: "clusters のドリル",
  },
  {
    sessionId: "sess-037",
    kind: "scenario",
    clarity: 62,
    naturalness: 76,
    clarityDelta: -5,
    naturalnessDelta: 2,
    headlineJa: "straight → ストレイト — 子音連続に母音が入った",
    soundsPracticed: [{ slug: "clusters", before: 42, after: 38 }],
    rewrites: [],
    speakingSeconds: 310,
    xpEarned: 40,
    streakAfter: 19,
    tomorrowPreviewJa: "street / straight の最小対",
  },
  {
    sessionId: "sess-036",
    kind: "daily",
    clarity: 74,
    naturalness: 70,
    clarityDelta: 4,
    naturalnessDelta: 0,
    headlineJa: "schwa の弱化が少し自然に",
    soundsPracticed: [{ slug: "schwa", before: 64, after: 68 }],
    rewrites: [],
    speakingSeconds: 275,
    xpEarned: 44,
    streakAfter: 18,
    tomorrowPreviewJa: "final-consonants の語末",
  },
  {
    sessionId: "sess-035",
    kind: "daily",
    clarity: 70,
    naturalness: 68,
    clarityDelta: 0,
    naturalnessDelta: 2,
    headlineJa: "リズム練習 — not at all の連結",
    soundsPracticed: [{ slug: "rhythm", before: 42, after: 44 }],
    rewrites: [],
    speakingSeconds: 260,
    xpEarned: 41,
    streakAfter: 17,
    tomorrowPreviewJa: "what do you の連結",
  },
  {
    sessionId: "sess-034",
    kind: "scenario",
    clarity: 78,
    naturalness: 82,
    clarityDelta: 3,
    naturalnessDelta: 4,
    headlineJa: "近所の人との立ち話 — 自然に会話できた",
    soundsPracticed: [{ slug: "rhythm", before: 40, after: 42 }],
    rewrites: [],
    speakingSeconds: 340,
    xpEarned: 48,
    streakAfter: 16,
    tomorrowPreviewJa: "r-l の復習",
  },
  {
    sessionId: "sess-033",
    kind: "daily",
    clarity: 65,
    naturalness: 60,
    clarityDelta: -3,
    naturalnessDelta: -2,
    headlineJa: "疲れている日 — スコアは下がったが、練習自体は価値がある",
    soundsPracticed: [{ slug: "ae", before: 66, after: 63 }],
    rewrites: [],
    speakingSeconds: 180,
    xpEarned: 30,
    streakAfter: 15,
    tomorrowPreviewJa: "短めのウォームアップから",
  },
  {
    sessionId: "sess-032",
    kind: "scenario",
    clarity: 82,
    naturalness: 75,
    clarityDelta: 5,
    naturalnessDelta: 1,
    headlineJa: "朝会 — 進捗報告は簡潔にできた",
    soundsPracticed: [{ slug: "th", before: 68, after: 70 }],
    rewrites: [],
    speakingSeconds: 290,
    xpEarned: 46,
    streakAfter: 14,
    tomorrowPreviewJa: "word-stress: comfortable",
  },
  {
    sessionId: "sess-031",
    kind: "daily",
    clarity: 72,
    naturalness: 74,
    clarityDelta: 2,
    naturalnessDelta: 3,
    headlineJa: "I think that's a great idea — ほぼネイティブに近い",
    soundsPracticed: [{ slug: "th", before: 65, after: 68 }],
    rewrites: [],
    speakingSeconds: 305,
    xpEarned: 50,
    streakAfter: 13,
    tomorrowPreviewJa: "think の /θ/ をもう少し",
  },
  {
    sessionId: "sess-030",
    kind: "free-talk",
    clarity: 69,
    naturalness: 80,
    clarityDelta: 1,
    naturalnessDelta: 5,
    headlineJa: "Emma とのフリートーク — 自然さが上がった",
    soundsPracticed: [],
    rewrites: [
      {
        id: "rw-s030",
        original: "I would like to purchase a coffee.",
        natural: "Can I get a coffee?",
        reasonJa: "purchase は店では使いません",
        register: "casual",
        impact: "high",
      },
    ],
    speakingSeconds: 380,
    xpEarned: 36,
    streakAfter: 12,
    tomorrowPreviewJa: "カフェ注文シナリオの復習",
  },
  {
    sessionId: "sess-029",
    kind: "daily",
    clarity: 67,
    naturalness: 66,
    clarityDelta: 1,
    naturalnessDelta: 0,
    headlineJa: "final-consonants — cat の語末が改善",
    soundsPracticed: [{ slug: "final-consonants", before: 67, after: 70 }],
    rewrites: [],
    speakingSeconds: 270,
    xpEarned: 43,
    streakAfter: 11,
    tomorrowPreviewJa: "stop / bag の語末",
  },
  {
    sessionId: "sess-028",
    kind: "scenario",
    clarity: 75,
    naturalness: 70,
    clarityDelta: 2,
    naturalnessDelta: -1,
    headlineJa: "給湯室の雑談 — Long day? が使えた",
    soundsPracticed: [{ slug: "i-vowels", before: 74, after: 77 }],
    rewrites: [],
    speakingSeconds: 250,
    xpEarned: 39,
    streakAfter: 10,
    tomorrowPreviewJa: "雑談フレーズの復習",
  },
  {
    sessionId: "sess-027",
    kind: "daily",
    clarity: 73,
    naturalness: 71,
    clarityDelta: 3,
    naturalnessDelta: 2,
    headlineJa: "n-ng — sing と sin の区別がつき始めた",
    soundsPracticed: [{ slug: "n-ng", before: 87, after: 91 }],
    rewrites: [],
    speakingSeconds: 285,
    xpEarned: 47,
    streakAfter: 9,
    tomorrowPreviewJa: "f-h の復習",
  },
  {
    sessionId: "sess-026",
    kind: "scenario",
    clarity: 58,
    naturalness: 85,
    clarityDelta: -4,
    naturalnessDelta: 6,
    headlineJa: "カフェ注文 — 言い方は自然、発音に課題",
    soundsPracticed: [
      { slug: "r-l", before: 44, after: 40 },
      { slug: "ae", before: 65, after: 60 },
    ],
    rewrites: [],
    speakingSeconds: 220,
    xpEarned: 37,
    streakAfter: 8,
    tomorrowPreviewJa: "large latte の反復",
  },
  {
    sessionId: "sess-025",
    kind: "daily",
    clarity: 64,
    naturalness: 62,
    clarityDelta: 0,
    naturalnessDelta: 1,
    headlineJa: "u-vowels — full と fool の区別が安定",
    soundsPracticed: [{ slug: "u-vowels", before: 82, after: 86 }],
    rewrites: [],
    speakingSeconds: 295,
    xpEarned: 44,
    streakAfter: 7,
    tomorrowPreviewJa: "r-l に戻る",
  },
  {
    sessionId: "sess-024",
    kind: "daily",
    clarity: 60,
    naturalness: 58,
    clarityDelta: -2,
    naturalnessDelta: -1,
    headlineJa: "w-u — would の /w/ に母音が入りやすい",
    soundsPracticed: [{ slug: "w-u", before: 58, after: 55 }],
    rewrites: [],
    speakingSeconds: 265,
    xpEarned: 38,
    streakAfter: 6,
    tomorrowPreviewJa: "would / wood の聞き分け",
  },
  {
    sessionId: "sess-023",
    kind: "scenario",
    clarity: 70,
    naturalness: 73,
    clarityDelta: 2,
    naturalnessDelta: 3,
    headlineJa: "電話予約 — 聞き返しフレーズが役立った",
    soundsPracticed: [{ slug: "th", before: 62, after: 65 }],
    rewrites: [],
    speakingSeconds: 350,
    xpEarned: 42,
    streakAfter: 5,
    tomorrowPreviewJa: "電話シナリオの再挑戦",
  },
  {
    sessionId: "sess-022",
    kind: "daily",
    clarity: 55,
    naturalness: 52,
    clarityDelta: 5,
    naturalnessDelta: 4,
    headlineJa: "初めての練習 — ベースラインを記録",
    soundsPracticed: [
      { slug: "r-l", before: null, after: 28 },
      { slug: "th", before: null, after: 35 },
    ],
    rewrites: [],
    speakingSeconds: 240,
    xpEarned: 50,
    streakAfter: 1,
    tomorrowPreviewJa: "th の最小対から始めましょう",
  },
];

function buildPracticedDates(): string[] {
  const dates: string[] = [];
  for (let i = 0; i < 90; i++) {
    if (i < 23 || (i % 3 !== 0 && seededNoise(i + 300) > 0.35)) {
      dates.push(dateOffset(i));
    }
  }
  return dates.sort();
}

export const activeUserProgress: ProgressStats = {
  streakDays: 23,
  longestStreak: 23,
  practicedDates: buildPracticedDates(),
  totalSpeakingSeconds: 9840,
  weeklySpeakingSeconds: [1820, 2100, 1650, 1980, 2290],
  clarityTrend: generateTrend(52, 76, 90),
  naturalnessTrend: generateTrend(48, 72, 90),
  mastery: activeMastery,
  masteryFirstWeek: firstWeekMastery,
  achievements: ACHIEVEMENTS,
  history: SESSION_HISTORY,
};

export const newUserProgress: ProgressStats = {
  streakDays: 0,
  longestStreak: 0,
  practicedDates: [],
  totalSpeakingSeconds: 0,
  weeklySpeakingSeconds: [0, 0, 0, 0, 0],
  clarityTrend: [],
  naturalnessTrend: [],
  mastery: buildMastery({}),
  masteryFirstWeek: buildMastery({}),
  achievements: ACHIEVEMENTS.map((a) => ({ ...a, unlockedAt: null })),
  history: [],
};

export const PROGRESS = {
  newUser: newUserProgress,
  activeUser: activeUserProgress,
} as const;
