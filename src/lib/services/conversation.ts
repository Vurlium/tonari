import {
  CONVERSATION_HINTS,
  findUtteranceResult,
  getPersona,
  getScenarioBySlug,
  getConversationTranslation,
  PARTNER_REPLIES,
  SESSION_SUMMARIES,
} from "@/lib/fixtures";
import type {
  ConversationSession,
  ConversationTurn,
  ScenarioGoal,
  SessionSummary,
} from "@/lib/types";
import { delay, getDevDelay, maybeFail } from "./_mock";
import { evaluateNaturalness } from "./naturalness";
import { analyzeUtterance } from "./pronunciation";

const activeSessions = new Map<string, ConversationSession>();

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Procedure (not implemented):
 * Create conversation session in backend; initialise persona, scenario goals, and settings.
 */
export async function startSession(init: {
  kind: ConversationSession["kind"];
  personaId: string;
  scenarioSlug?: string;
  topic?: string;
  settings: ConversationSession["settings"];
}): Promise<ConversationSession> {
  maybeFail();
  const { min, max } = getDevDelay(600, 1000);
  await delay(min, max);

  const scenario = init.scenarioSlug ? getScenarioBySlug(init.scenarioSlug) : undefined;
  const persona = getPersona(init.personaId);

  const openingText = PARTNER_REPLIES[0] ?? "Hey! How can I help you?";
  const openingTurn: ConversationTurn = {
    id: createId("turn"),
    speaker: "partner",
    text: openingText,
    translationJa: getConversationTranslation(openingText),
    createdAt: new Date().toISOString(),
  };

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
    settings: init.settings,
    startedAt: new Date().toISOString(),
    endedAt: null,
    repairPhrasesUsed: [],
    breakdownCount: 0,
  };

  activeSessions.set(session.id, session);
  return session;
}

/**
 * Procedure (not implemented):
 * 1. Stream audio to STT; run analyzeUtterance in parallel.
 * 2. Call evaluateNaturalness with recent turns as context.
 * 3. Generate partner reply with LLM (persona, level ceiling, unmet goals, stay in character).
 * 4. Evaluate goal satisfaction per unmet goal.
 * 5. Synthesise reply with TTS in persona accent at mapped rate; cache audio.
 * 6. Decide shouldEnd: goals met, turn cap, or target minutes exceeded.
 * 7. Return user turn with inline signals and partner turn with audio.
 */
export async function sendTurn(
  sessionId: string,
  input: { audio: Blob | null; text?: string },
): Promise<{
  userTurn: ConversationTurn;
  partnerTurn: ConversationTurn;
  goals: ScenarioGoal[];
  shouldEnd: boolean;
}> {
  maybeFail();
  const { min, max } = getDevDelay(1200, 1800);
  await delay(min, max);

  const session = activeSessions.get(sessionId);
  if (!session) {
    throw new Error(`Session not found: ${sessionId}`);
  }

  const transcript =
    input.text ??
    (input.audio ? "Can I get a large latte?" : "Can I get a large latte?");

  const utteranceResult = findUtteranceResult(transcript);
  const [pronunciation, naturalness] = await Promise.all([
    analyzeUtterance({ targetText: transcript, audio: input.audio }),
    evaluateNaturalness(transcript, {
      scenarioSlug: session.scenarioSlug,
      expectedRegister: "casual",
      recentTurns: session.turns,
    }),
  ]);

  void utteranceResult;

  const userTurn: ConversationTurn = {
    id: createId("turn"),
    speaker: "user",
    text: transcript,
    translationJa: getConversationTranslation(transcript),
    pronunciation,
    naturalness,
    createdAt: new Date().toISOString(),
  };

  const turnIndex = session.turns.filter((t) => t.speaker === "user").length;
  const partnerText =
    PARTNER_REPLIES[turnIndex % PARTNER_REPLIES.length] ?? "Sounds good!";

  const partnerTurn: ConversationTurn = {
    id: createId("turn"),
    speaker: "partner",
    text: partnerText,
    translationJa: getConversationTranslation(partnerText),
    createdAt: new Date().toISOString(),
  };

  session.turns.push(userTurn, partnerTurn);

  const scenario = session.scenarioSlug
    ? getScenarioBySlug(session.scenarioSlug)
    : undefined;
  const turnCap = scenario?.turnCap ?? 8;
  const userTurnCount = session.turns.filter((t) => t.speaker === "user").length;

  if (session.goals.length > 0 && userTurnCount >= 2) {
    session.goals[0] = { ...session.goals[0], status: "met", evidenceTurnId: userTurn.id };
  }

  const shouldEnd = userTurnCount >= turnCap || session.goals.every((g) => g.status === "met");
  activeSessions.set(sessionId, session);

  return {
    userTurn,
    partnerTurn,
    goals: session.goals,
    shouldEnd,
  };
}

/**
 * Procedure (not implemented):
 * Given conversation state and user level, generate three candidate next utterances
 * at increasing naturalness — safe, natural, native-casual.
 */
export async function getHints(sessionId: string): Promise<string[]> {
  maybeFail();
  const { min, max } = getDevDelay(400, 700);
  await delay(min, max);

  void sessionId;
  return CONVERSATION_HINTS;
}

/**
 * Procedure (not implemented):
 * Aggregate session turns into SessionSummary; persist history and update streak/XP.
 */
export async function endSession(sessionId: string): Promise<SessionSummary> {
  maybeFail();
  const { min, max } = getDevDelay(800, 1200);
  await delay(min, max);

  const session = activeSessions.get(sessionId);
  if (session) {
    session.endedAt = new Date().toISOString();
    activeSessions.set(sessionId, session);
  }

  return SESSION_SUMMARIES[0] ?? {
    sessionId,
    kind: "scenario",
    clarity: 72,
    naturalness: 68,
    clarityDelta: 2,
    naturalnessDelta: 1,
    headlineJa: "会話を完了しました",
    soundsPracticed: [],
    rewrites: [],
    speakingSeconds: 180,
    xpEarned: 30,
    streakAfter: 1,
    tomorrowPreviewJa: "明日も続けましょう",
  };
}
