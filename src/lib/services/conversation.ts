import {
  CONVERSATION_HINTS,
  getPersona,
  getScenarioBySlug,
  getConversationTranslation,
  PARTNER_REPLIES,
} from "@/lib/fixtures";
import {
  fetchConversationSession,
  loadConversationSession,
  persistConversationSession,
} from "@/lib/storage/conversation-sessions";
import { recordCefrEstimate } from "@/lib/storage/level-history";
import { LEVELS } from "@/lib/levels";
import {
  fetchConversationHints,
  fetchPartnerNudge,
  fetchPartnerOpening,
  fetchPartnerReply,
} from "@/lib/api/openrouter-client";
import { computeSessionTtsRate } from "@/lib/conversation/persona-behavior";
import { pickNudgeT1 } from "@/lib/fixtures/nudges";
import type {
  ConversationSession,
  ConversationTurn,
  ConversationTurnKind,
  Rewrite,
  ScenarioGoal,
  Score,
  SessionSummary,
} from "@/lib/types";
import { delay, getDevDelay, maybeFail } from "./_mock";
import { evaluateNaturalness } from "./naturalness";
import { analyzeUtterance } from "./pronunciation";
import { resolveUtteranceText } from "./speech";
import { getProfile } from "./profile";

const activeSessions = new Map<string, ConversationSession>();

function resolveSession(sessionId: string): ConversationSession | null {
  const cached = activeSessions.get(sessionId);
  if (cached) return cached;

  const stored = loadConversationSession(sessionId);
  if (stored) {
    activeSessions.set(sessionId, stored);
    return stored;
  }

  return null;
}

async function resolveSessionAsync(
  sessionId: string,
): Promise<ConversationSession | null> {
  const cached = resolveSession(sessionId);
  if (cached) return cached;

  const remote = await fetchConversationSession(sessionId);
  if (remote) {
    activeSessions.set(sessionId, remote);
    return remote;
  }

  return null;
}

function createId(prefix: string): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${rand}`;
}

/** Drop duplicate turn ids (guards against stale UI appends). */
function uniqueTurns(turns: ConversationTurn[]): ConversationTurn[] {
  const seen = new Set<string>();
  return turns.filter((t) => {
    if (seen.has(t.id)) return false;
    seen.add(t.id);
    return true;
  });
}

/**
 * The module-level session store is mutated as turns accumulate. Callers keep the
 * returned object in React state, so every hand-off must be a copy — otherwise the
 * caller's array is the same reference we push into and turns get rendered twice.
 */
function cloneSession(session: ConversationSession): ConversationSession {
  return {
    ...session,
    turns: [...session.turns],
    goals: session.goals.map((g) => ({ ...g })),
    repairPhrasesUsed: [...session.repairPhrasesUsed],
  };
}

function personaPayload(personaId: string) {
  const persona = getPersona(personaId);
  if (!persona) return undefined;
  return {
    name: persona.name,
    city: persona.city,
    personalityJa: persona.personalityJa,
    registerDefault: persona.registerDefault,
    accent: persona.accent,
    speed: persona.speed,
    patience: persona.patience,
  };
}

function countUserSpeechTurns(turns: ConversationTurn[]): number {
  return turns.filter(
    (t) => t.speaker === "user" && (t.kind == null || t.kind === "speech"),
  ).length;
}

export async function startSession(init: {
  kind: ConversationSession["kind"];
  personaId: string;
  scenarioSlug?: string;
  topic?: string;
  settings: ConversationSession["settings"];
}): Promise<ConversationSession> {
  maybeFail();

  const scenario = init.scenarioSlug ? getScenarioBySlug(init.scenarioSlug) : undefined;
  const persona = getPersona(init.personaId);
  const profile = await getProfile();
  const userLevel = profile.level;
  const tuning = LEVELS[userLevel].tuning;

  let openingText = PARTNER_REPLIES[0] ?? "Hey! How can I help you?";
  let openingTranslation = getConversationTranslation(openingText);

  try {
    const opening = await fetchPartnerOpening({
      level: userLevel,
      persona: personaPayload(init.personaId),
      topic: init.topic,
      scenarioSlug: init.scenarioSlug,
      situationEn: scenario?.situationEn,
    });
    openingText = opening.text;
    openingTranslation = opening.translationJa || getConversationTranslation(opening.text);
    console.log("[tonari:conversation] LLM opening:", openingText);
  } catch (err) {
    console.warn("[tonari:conversation] opening fallback:", err);
    const { min, max } = getDevDelay(400, 700);
    await delay(min, max);
  }

  const openingTurn: ConversationTurn = {
    id: createId("turn"),
    speaker: "partner",
    text: openingText,
    translationJa: openingTranslation,
    kind: "speech",
    createdAt: new Date().toISOString(),
  };

  const lockedTtsRate = persona
    ? computeSessionTtsRate(persona.speed, userLevel)
    : computeSessionTtsRate(3, userLevel);

  const session: ConversationSession = {
    id: createId("conv"),
    kind: init.kind,
    scenarioSlug: init.scenarioSlug,
    personaId: init.personaId,
    topic: init.topic,
    turns: [openingTurn],
    goals: scenario
      ? scenario.goals.map((g) => ({ ...g, status: "pending" as const }))
      : [],
    settings: {
      ...init.settings,
      hints: init.settings.hints ?? tuning.hintPolicy,
      ttsRate: lockedTtsRate,
    },
    startedAt: new Date().toISOString(),
    endedAt: null,
    repairPhrasesUsed: [],
    breakdownCount: 0,
  };

  activeSessions.set(session.id, session);
  await persistConversationSession(session);
  return cloneSession(session);
}

async function resolveTranscript(
  session: ConversationSession,
  input: { audio: Blob | null; text?: string; browserTranscript?: string },
): Promise<string> {
  const resolved = await resolveUtteranceText({
    audio: input.audio,
    text: input.text,
    browserTranscript: input.browserTranscript,
  });
  console.log("[tonari:conversation] transcript source:", resolved.source, resolved.text);
  return resolved.text;
}

export async function sendTurn(
  sessionId: string,
  input: { audio: Blob | null; text?: string; browserTranscript?: string },
): Promise<{
  userTurn: ConversationTurn;
  partnerTurn: ConversationTurn;
  /** Full canonical turn list — assign directly, do not append. */
  turns: ConversationTurn[];
  goals: ScenarioGoal[];
  shouldEnd: boolean;
  pronunciationError?: string;
}> {
  maybeFail();

  const session = resolveSession(sessionId);
  if (!session) {
    throw new Error(`Session not found: ${sessionId}`);
  }

  const transcript = await resolveTranscript(session, input);
  console.log("[tonari:conversation] sendTurn", {
    sessionId,
    transcript,
    hasAudio: Boolean(input.audio && input.audio.size > 0),
  });

  const scenario = session.scenarioSlug
    ? getScenarioBySlug(session.scenarioSlug)
    : undefined;

  const profile = await getProfile();
  const userLevel = profile.level;

  let pronunciationError: string | undefined;
  const hasAudio = Boolean(input.audio && input.audio.size > 0);

  const [pronunciation, naturalness] = await Promise.all([
    hasAudio
      ? analyzeUtterance({ targetText: transcript, audio: input.audio }).catch(
          (err: unknown) => {
            pronunciationError =
              err instanceof Error ? err.message : "発音評価に失敗しました";
            console.warn("[tonari:conversation] pronunciation skipped:", err);
            return undefined;
          },
        )
      : Promise.resolve(undefined),
    evaluateNaturalness(transcript, {
      level: userLevel,
      scenarioSlug: session.scenarioSlug,
      expectedRegister: scenario?.register ?? "casual",
      recentTurns: session.turns,
    }),
  ]);

  if (naturalness.cefrEstimate) {
    recordCefrEstimate(naturalness.cefrEstimate, sessionId);
  }

  const userTurn: ConversationTurn = {
    id: createId("turn"),
    speaker: "user",
    text: transcript,
    translationJa: getConversationTranslation(transcript),
    pronunciation,
    naturalness,
    kind: "speech",
    createdAt: new Date().toISOString(),
  };

  let partnerText =
    PARTNER_REPLIES[
      session.turns.filter((t) => t.speaker === "user").length %
        PARTNER_REPLIES.length
    ] ?? "Sounds good!";
  let partnerTranslation = getConversationTranslation(partnerText);

  try {
    const reply = await fetchPartnerReply({
      level: userLevel,
      persona: personaPayload(session.personaId),
      turns: [...session.turns, userTurn],
      userText: transcript,
      topic: session.topic,
      scenarioSlug: session.scenarioSlug,
    });
    partnerText = reply.text;
    partnerTranslation =
      reply.translationJa || getConversationTranslation(reply.text);
    console.log("[tonari:conversation] LLM reply:", partnerText);
  } catch (err) {
    console.warn("[tonari:conversation] reply fallback:", err);
    const { min, max } = getDevDelay(400, 700);
    await delay(min, max);
  }

  const partnerTurn: ConversationTurn = {
    id: createId("turn"),
    speaker: "partner",
    text: partnerText,
    translationJa: partnerTranslation,
    kind: "speech",
    createdAt: new Date().toISOString(),
  };

  session.turns = uniqueTurns([...session.turns, userTurn, partnerTurn]);
  activeSessions.set(sessionId, session);
  await persistConversationSession(session);

  const userTurnCount = countUserSpeechTurns(session.turns);
  const tuning = LEVELS[userLevel].tuning;
  const baseTurnCap =
    scenario?.turnCap ??
    Math.max(4, Math.min(12, Math.ceil((session.settings.targetMinutes ?? 5) * 1.5)));
  const turnCap = Math.max(4, Math.round(baseTurnCap * tuning.turnCapMultiplier));

  if (session.goals.length > 0 && userTurnCount >= 2) {
    session.goals[0] = { ...session.goals[0], status: "met", evidenceTurnId: userTurn.id };
  }

  const allGoalsMet =
    session.goals.length > 0 &&
    session.goals.every((g) => g.status === "met");
  const shouldEnd = userTurnCount >= turnCap || allGoalsMet;

  return {
    userTurn,
    partnerTurn,
    turns: [...session.turns],
    goals: session.goals.map((g) => ({ ...g })),
    shouldEnd,
    pronunciationError,
  };
}

export async function sendPartnerLine(
  sessionId: string,
  input: {
    text: string;
    translationJa?: string;
    kind: ConversationTurnKind;
  },
): Promise<{
  partnerTurn: ConversationTurn;
  turns: ConversationTurn[];
}> {
  maybeFail();

  const session = resolveSession(sessionId);
  if (!session) {
    throw new Error(`Session not found: ${sessionId}`);
  }

  const partnerTurn: ConversationTurn = {
    id: createId("turn"),
    speaker: "partner",
    text: input.text,
    translationJa:
      input.translationJa ?? getConversationTranslation(input.text),
    kind: input.kind,
    createdAt: new Date().toISOString(),
  };

  session.turns = uniqueTurns([...session.turns, partnerTurn]);
  activeSessions.set(sessionId, session);
  await persistConversationSession(session);

  return {
    partnerTurn,
    turns: [...session.turns],
  };
}

export async function sendNudgeTurn(
  sessionId: string,
  tier: number,
): Promise<{
  partnerTurn: ConversationTurn;
  turns: ConversationTurn[];
}> {
  maybeFail();

  const session = resolveSession(sessionId);
  if (!session) {
    throw new Error(`Session not found: ${sessionId}`);
  }

  const profile = await getProfile();
  let text = pickNudgeT1(session.personaId);
  let translationJa = getConversationTranslation(text);

  if (tier >= 2) {
    try {
      const nudge = await fetchPartnerNudge({
        level: profile.level,
        nudgeTier: tier,
        persona: personaPayload(session.personaId),
        turns: session.turns,
        topic: session.topic,
        scenarioSlug: session.scenarioSlug,
      });
      text = nudge.text;
      translationJa =
        nudge.translationJa || getConversationTranslation(nudge.text);
    } catch (err) {
      console.warn("[tonari:conversation] nudge fallback:", err);
      const { min, max } = getDevDelay(300, 500);
      await delay(min, max);
    }
  }

  return sendPartnerLine(sessionId, {
    text,
    translationJa,
    kind: "nudge",
  });
}

export async function getHints(sessionId: string): Promise<string[]> {
  maybeFail();

  const session = resolveSession(sessionId);
  if (!session) {
    return CONVERSATION_HINTS;
  }

  const profile = await getProfile();
  const hintPolicy = LEVELS[profile.level].tuning.hintPolicy;
  if (session.settings.hints === "never" || hintPolicy === "never") {
    return [];
  }

  try {
    const hints = await fetchConversationHints({
      level: profile.level,
      turns: session.turns,
      topic: session.topic,
      scenarioSlug: session.scenarioSlug,
    });
    if (hints.length > 0) return hints;
  } catch (err) {
    console.warn("[tonari:conversation] hints fallback:", err);
  }

  const { min, max } = getDevDelay(300, 500);
  await delay(min, max);
  return CONVERSATION_HINTS;
}

export async function endSession(sessionId: string): Promise<SessionSummary> {
  maybeFail();

  const session = await resolveSessionAsync(sessionId);

  if (session) {
    session.endedAt = new Date().toISOString();
    activeSessions.set(sessionId, session);
    await persistConversationSession(session);
    return buildSessionSummary(session);
  }

  const { min, max } = getDevDelay(400, 700);
  await delay(min, max);

  return emptySessionSummary(sessionId);
}

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function buildSessionSummary(session: ConversationSession): SessionSummary {
  const userTurns = session.turns.filter(
    (t) => t.speaker === "user" && (t.kind == null || t.kind === "speech"),
  );

  const clarityScores = userTurns
    .map((t) => t.pronunciation?.clarity)
    .filter((s): s is Score => s != null);
  const naturalnessScores = userTurns
    .map((t) => t.naturalness?.naturalness)
    .filter((s): s is Score => s != null);

  const clarity = Math.round(avg(clarityScores)) || 0;
  const naturalness = Math.round(avg(naturalnessScores)) || 0;

  const turnScores = userTurns.map((turn) => ({
    turnId: turn.id,
    text: turn.text,
    clarity: turn.pronunciation?.clarity ?? null,
    naturalness: turn.naturalness?.naturalness ?? null,
    createdAt: turn.createdAt,
  }));

  const rewrites: Rewrite[] = userTurns.flatMap((turn) =>
    (turn.naturalness?.rewrites ?? []).map((r) => ({
      ...r,
      id: r.id || `${turn.id}-${r.original.slice(0, 12)}`,
    })),
  );

  const weakSlugs = new Map<string, number>();
  for (const turn of userTurns) {
    for (const issue of turn.pronunciation?.topIssues ?? []) {
      if (issue.groupSlug) {
        weakSlugs.set(
          issue.groupSlug,
          (weakSlugs.get(issue.groupSlug) ?? 0) + 1,
        );
      }
    }
  }
  const topWeak = [...weakSlugs.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([slug]) => slug);

  const headlineJa = buildHeadlineJa(
    clarity,
    naturalness,
    topWeak,
    userTurns.length,
  );

  const speakingSeconds = Math.max(
    30,
    Math.round(
      userTurns.reduce(
        (sum, t) => sum + (t.pronunciation?.durationMs ?? 4000),
        0,
      ) / 1000,
    ),
  );

  const soundsPracticed = topWeak.map((slug) => {
    const scores = userTurns
      .flatMap((t) => t.pronunciation?.topIssues ?? [])
      .filter((i) => i.groupSlug === slug)
      .map((i) => i.score);
    const after = Math.round(avg(scores)) || clarity;
    return { slug, before: null, after };
  });

  return {
    sessionId: session.id,
    kind:
      session.kind === "daily-dialogue"
        ? "daily"
        : session.kind === "free-talk"
          ? "free-talk"
          : "scenario",
    clarity,
    naturalness,
    clarityDelta: 0,
    naturalnessDelta: 0,
    headlineJa,
    turnScores,
    soundsPracticed,
    rewrites: rewrites.slice(0, 5),
    speakingSeconds,
    breakdownCount: session.breakdownCount,
    xpEarned: Math.max(10, userTurns.length * 8),
    streakAfter: 1,
    tomorrowPreviewJa:
      topWeak.length > 0
        ? `明日は ${topWeak.join(" と ")} を重点的に`
        : "明日もフリートークで続けましょう",
  };
}

function buildHeadlineJa(
  clarity: Score,
  naturalness: Score,
  weakSlugs: string[],
  turnCount: number,
): string {
  if (turnCount === 0) {
    return "会話データがありません — もう一度話してみましょう";
  }
  if (weakSlugs.length > 0) {
    return `${weakSlugs.join(" と ")} に集中 — 通じる ${clarity} · 自然 ${naturalness}`;
  }
  if (clarity >= 75 && naturalness >= 75) {
    return `よく通じる会話ができました — 通じる ${clarity} · 自然 ${naturalness}`;
  }
  if (clarity < 65) {
    return `発音をもう少し — 通じる ${clarity} · 自然 ${naturalness}`;
  }
  if (naturalness < 65) {
    return `言い回しをカジュアルに — 通じる ${clarity} · 自然 ${naturalness}`;
  }
  return `会話おつかれさま — 通じる ${clarity} · 自然 ${naturalness}`;
}

function emptySessionSummary(sessionId: string): SessionSummary {
  return {
    sessionId,
    kind: "free-talk",
    clarity: 0,
    naturalness: 0,
    clarityDelta: 0,
    naturalnessDelta: 0,
    headlineJa: "セッションが見つかりませんでした。もう一度話してみてください。",
    turnScores: [],
    soundsPracticed: [],
    rewrites: [],
    speakingSeconds: 0,
    breakdownCount: 0,
    xpEarned: 0,
    streakAfter: 0,
    tomorrowPreviewJa: "フリートークから始めましょう",
  };
}
