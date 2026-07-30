import {
  SESSION_STORAGE_KEY,
  SESSION_SUMMARIES,
  getPersona,
} from "@/lib/fixtures";
import {
  pickPoolItems,
  PRACTICE_POOLS,
  toPracticeItem,
} from "@/lib/fixtures/practice-pools";
import { fetchPartnerOpening } from "@/lib/api/openrouter-client";
import { levelsInWindow, LEVELS, type Level } from "@/lib/levels";
import type {
  ConversationTurn,
  PracticeSession,
  SessionPhase,
  SessionSummary,
  UtteranceResult,
} from "@/lib/types";
import { delay, getDevDelay, maybeFail } from "./_mock";
import { getProfile } from "./profile";
import { nextReviewItems } from "./srs";

const PRACTICE_DIALOGUE: Record<
  Level,
  {
    personaId: string;
    topic: string;
    situationEn: string;
    userIntentsJa: string[];
    fallbackOpening: { text: string; translationJa: string };
  }
> = {
  A1: {
    personaId: "emma",
    topic: "カフェ",
    situationEn: "Ordering at a coffee shop",
    userIntentsJa: ["注文する", "サイズを言う", "お礼を言う"],
    fallbackOpening: {
      text: "Hi! What would you like?",
      translationJa: "こんにちは！何にしますか？",
    },
  },
  A2L: {
    personaId: "emma",
    topic: "カフェ",
    situationEn: "Ordering at a busy coffee shop",
    userIntentsJa: ["注文する", "カスタマイズを頼む", "お礼を言う"],
    fallbackOpening: {
      text: "Hey, what can I get you today?",
      translationJa: "こんにちは！今日は何にしますか？",
    },
  },
  A2H: {
    personaId: "mia",
    topic: "近所の立ち話",
    situationEn: "Chatting with a neighbour about bin day",
    userIntentsJa: ["挨拶する", "ゴミ出しの日を聞く", "短く雑談する"],
    fallbackOpening: {
      text: "Hey! Do you know if it's recycling tomorrow?",
      translationJa: "ねえ、明日リサイクルの日かな？",
    },
  },
  B1L: {
    personaId: "daniel",
    topic: "仕事の定例",
    situationEn: "Daily standup at work",
    userIntentsJa: ["昨日の進捗を伝える", "今日の予定を言う", "ブロッカーを共有する"],
    fallbackOpening: {
      text: "Morning! What did you work on yesterday?",
      translationJa: "おはよう！昨日は何を進めましたか？",
    },
  },
  B1H: {
    personaId: "aisha",
    topic: "クライアントとの雑談",
    situationEn: "Small talk before a client meeting",
    userIntentsJa: ["近況を聞く", "天気の話をする", "会議の目的を確認する"],
    fallbackOpening: {
      text: "Good to see you — how's the week going so far?",
      translationJa: "お会いできて嬉しいです — 今週はどうですか？",
    },
  },
  B2: {
    personaId: "daniel",
    topic: "プレゼンのQ&A",
    situationEn: "Q&A after a team presentation",
    userIntentsJa: ["質問に答える", "詳細を説明する", "次のステップを提案する"],
    fallbackOpening: {
      text: "Thanks for the presentation — could you walk us through the timeline?",
      translationJa: "プレゼンありがとう — タイムラインを説明してもらえますか？",
    },
  },
  C1: {
    personaId: "liam",
    topic: "面接",
    situationEn: "Job interview in English",
    userIntentsJa: ["経験を説明する", "強みを述べる", "質問を返す"],
    fallbackOpening: {
      text: "Thanks for joining today — could you tell me about a project you're proud of?",
      translationJa: "本日はありがとうございます — 誇りに思うプロジェクトについて教えてください。",
    },
  },
};

async function buildDialogueItem(level: Level) {
  const cfg = PRACTICE_DIALOGUE[level];
  const persona = getPersona(cfg.personaId);
  let openingText = cfg.fallbackOpening.text;
  let openingTranslation = cfg.fallbackOpening.translationJa;

  try {
    const opening = await fetchPartnerOpening({
      level,
      persona: persona
        ? {
            name: persona.name,
            city: persona.city,
            personalityJa: persona.personalityJa,
            registerDefault: persona.registerDefault,
          }
        : undefined,
      topic: cfg.topic,
      situationEn: cfg.situationEn,
    });
    openingText = opening.text;
    openingTranslation = opening.translationJa || cfg.fallbackOpening.translationJa;
  } catch (err) {
    console.warn("[tonari:session] dialogue opening fallback:", err);
  }

  const openingTurn: ConversationTurn = {
    id: "dlg-1-p1",
    speaker: "partner",
    text: openingText,
    translationJa: openingTranslation,
    createdAt: new Date().toISOString(),
  };

  return {
    kind: "dialogue" as const,
    id: "dlg-1",
    personaId: cfg.personaId,
    script: [openingTurn],
    userIntentsJa: cfg.userIntentsJa,
    topic: cfg.topic,
    situationEn: cfg.situationEn,
  };
}

function readStoredSession(): PracticeSession | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PracticeSession;
  } catch {
    return null;
  }
}

function writeStoredSession(session: PracticeSession): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

function clearStoredSession(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
}

const PHASE_MINUTES: Record<SessionPhase, number> = {
  warmup: 1.5,
  drill: 1.5,
  dialogue: 1,
  naturalness: 1,
  wrapup: 1,
};

/** Clear in-progress practice session so the next build picks up profile changes. */
export async function resetTodaySession(): Promise<void> {
  clearStoredSession();
}

export async function buildTodaySession(): Promise<PracticeSession> {
  maybeFail();
  const { min, max } = getDevDelay(900, 1400);
  await delay(min, max);

  const profile = await getProfile();

  const existing = readStoredSession();
  if (
    existing &&
    !existing.completedAt &&
    existing.profileLevel === profile.level
  ) {
    return existing;
  }

  const allowedLevels = levelsInWindow(profile.level, 1, 1);
  const review = await nextReviewItems(2);
  const weakPhonemes = review.phonemeSlugs;

  const shadows = pickPoolItems(
    PRACTICE_POOLS.shadow,
    allowedLevels,
    weakPhonemes,
    3,
  ).map(toPracticeItem);
  const sentences = pickPoolItems(
    PRACTICE_POOLS.sentenceRep,
    allowedLevels,
    weakPhonemes,
    2,
  ).map(toPracticeItem);
  const rewrites = pickPoolItems(
    PRACTICE_POOLS.rewrite,
    allowedLevels,
    weakPhonemes,
    1,
  ).map(toPracticeItem);

  const dialogueItem = await buildDialogueItem(profile.level);

  const phases: PracticeSession["phases"] = [
    { phase: "warmup", items: shadows },
    {
      phase: "drill",
      items: [
        {
          kind: "minimal-pair",
          id: "drill-1",
          groupSlug: weakPhonemes[0] ?? "r-l",
          pairs: [
            { a: "right", b: "light", ipaA: "/ɹaɪt/", ipaB: "/laɪt/" },
            { a: "rice", b: "lice", ipaA: "/ɹaɪs/", ipaB: "/laɪs/" },
          ],
        },
        {
          kind: "minimal-pair",
          id: "drill-2",
          groupSlug: weakPhonemes[1] ?? "th",
          pairs: [
            { a: "think", b: "sink", ipaA: "/θɪŋk/", ipaB: "/sɪŋk/" },
            { a: "three", b: "free", ipaA: "/θɹiː/", ipaB: "/fɹiː/" },
          ],
        },
      ],
    },
    { phase: "dialogue", items: [dialogueItem] },
    { phase: "naturalness", items: rewrites },
    { phase: "wrapup", items: sentences },
  ];

  let estimatedMinutes = phases.reduce(
    (sum, p) => sum + PHASE_MINUTES[p.phase],
    0,
  );

  while (estimatedMinutes > profile.dailyGoalMinutes && phases.length > 1) {
    const removed = phases.pop();
    if (removed) {
      estimatedMinutes -= PHASE_MINUTES[removed.phase];
    }
  }

  const session: PracticeSession = {
    id: `session-${Date.now()}`,
    date: new Date().toISOString().slice(0, 10),
    themeJa: `${LEVELS[profile.level].nicknameJa} · 発音`,
    profileLevel: profile.level,
    targetPhonemeSlugs: weakPhonemes,
    estimatedMinutes: Math.min(estimatedMinutes, profile.dailyGoalMinutes),
    phases,
    currentPhaseIndex: 0,
    currentItemIndex: 0,
    results: {},
    deferredItemIds: [],
    completedAt: null,
    silentMode: profile.silentModeDefault,
  };

  writeStoredSession(session);
  return session;
}

/** Persist item result into the in-progress session. */
export async function submitItem(
  sessionId: string,
  itemId: string,
  result: UtteranceResult | { skipped: true },
): Promise<void> {
  maybeFail();
  const { min, max } = getDevDelay(200, 400);
  await delay(min, max);

  const session = readStoredSession();
  if (!session || session.id !== sessionId) return;

  session.results[itemId] = result;
  if ("skipped" in result) {
    if (!session.deferredItemIds.includes(itemId)) {
      session.deferredItemIds.push(itemId);
    }
  }

  writeStoredSession(session);
}

/**
 * Procedure (not implemented):
 * Finalise session, compute SessionSummary, update progress stats and streak.
 */
export async function completeSession(sessionId: string): Promise<SessionSummary> {
  maybeFail();
  const { min, max } = getDevDelay(800, 1200);
  await delay(min, max);

  const session = readStoredSession();
  if (session && session.id === sessionId) {
    session.completedAt = new Date().toISOString();
    writeStoredSession(session);
    clearStoredSession();
  }

  const summary = SESSION_SUMMARIES[0];
  return { ...summary, sessionId };
}

/** Return resumable in-progress session from sessionStorage, if any. */
export async function getResumableSession(): Promise<PracticeSession | null> {
  maybeFail();
  const { min, max } = getDevDelay(100, 300);
  await delay(min, max);

  const session = readStoredSession();
  if (session && !session.completedAt) {
    return session;
  }
  return null;
}
