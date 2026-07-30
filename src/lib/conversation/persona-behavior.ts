import { LEVELS, type Level } from "@/lib/levels";
import { personaSpeedToTtsRate } from "@/lib/api/phoneme-map";
import type { PartnerBehavior, Persona } from "@/lib/types";

const HANGOVER_BY_SPEED: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 1200,
  2: 1000,
  3: 850,
  4: 700,
  5: 550,
};

const MIN_REPLY_GAP_BY_SPEED: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 650,
  2: 500,
  3: 350,
  4: 250,
  5: 180,
};

const COMPOSE_SCALE_BY_SPEED: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 1.35,
  2: 1.15,
  3: 1.0,
  4: 0.85,
  5: 0.7,
};

const PATIENCE_NUDGE_MULT: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 0.6,
  2: 0.8,
  3: 1.0,
  4: 1.3,
  5: 1.7,
};

/** Beginners get more silence before a nudge. */
const LEVEL_NUDGE_MULT: Record<Level, number> = {
  A1: 1.6,
  A2L: 1.45,
  A2H: 1.3,
  B1L: 1.15,
  B1H: 1.05,
  B2: 1.0,
  C1: 0.95,
};

const BASE_NUDGE_TIERS_MS = [6000, 15000, 28000] as const;
const NUDGE_REPEAT_MS = 30000;

/** ±15% randomization so timers don't feel robotic. */
export function jitterMs(baseMs: number, spread = 0.15): number {
  const delta = baseMs * spread;
  return Math.round(baseMs + (Math.random() * 2 - 1) * delta);
}

export function composeWindowMs(
  replyWordCount: number,
  speed: 1 | 2 | 3 | 4 | 5,
): number {
  const base = 600 + 35 * replyWordCount;
  const scaled = base * COMPOSE_SCALE_BY_SPEED[speed];
  return Math.min(2800, Math.round(scaled));
}

/** Synthetic reading delay when partner audio is muted (~200 wpm, floor 900ms). */
export function syntheticReadingMs(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const fromWpm = Math.round((words / 200) * 60_000);
  return Math.max(900, fromWpm);
}

function nudgeTierMs(
  tierIndex: number,
  patience: 1 | 2 | 3 | 4 | 5,
  level: Level,
): number {
  const patienceMult = PATIENCE_NUDGE_MULT[patience];
  const levelMult = LEVEL_NUDGE_MULT[level];
  if (tierIndex < BASE_NUDGE_TIERS_MS.length) {
    return jitterMs(BASE_NUDGE_TIERS_MS[tierIndex] * patienceMult * levelMult);
  }
  const repeatIndex = tierIndex - BASE_NUDGE_TIERS_MS.length;
  return jitterMs(
    (NUDGE_REPEAT_MS + repeatIndex * NUDGE_REPEAT_MS) * patienceMult * levelMult,
  );
}

/** Barge-in yield: impatient personas talk over the user briefly. */
export function bargeInYieldMs(patience: 1 | 2 | 3 | 4 | 5): number {
  if (patience <= 2) return 400;
  return 0;
}

export function deriveBehavior(persona: Persona, level: Level): PartnerBehavior {
  const speed = persona.speed;
  const patience = persona.patience;

  return {
    speechStartDebounceMs: 180,
    endOfTurnHangoverMs: HANGOVER_BY_SPEED[speed],
    minReplyGapMs: jitterMs(MIN_REPLY_GAP_BY_SPEED[speed]),
    fillerThresholdMs: 1100,
    composeScale: COMPOSE_SCALE_BY_SPEED[speed],
    nudgeTierMs: (tierIndex) => nudgeTierMs(tierIndex, patience, level),
    bargeInYieldMs: bargeInYieldMs(patience),
    minRecordingMs: 700,
    minSpeechRms: 0.018,
  };
}

export function computeSessionTtsRate(
  personaSpeed: 1 | 2 | 3 | 4 | 5,
  level: Level,
): number {
  return personaSpeedToTtsRate(personaSpeed) * LEVELS[level].tuning.ttsSpeed;
}
