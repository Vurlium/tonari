/** Tier-1 backchannel nudges — instant, no LLM. */
export const NUDGE_T1_BY_PERSONA: Record<string, string[]> = {
  emma: ["You still there?", "Mm-hm?", "Take your time."],
  liam: ["Still with me?", "No rush.", "You alright?"],
  aisha: ["It's okay — take your time.", "No pressure.", "Whenever you're ready."],
  daniel: ["You good?", "Still there?", "Need a sec?"],
  mia: ["You okay?", "No worries if you need a moment.", "Still thinking?"],
};

export const NUDGE_T1_DEFAULT = [
  "You still there?",
  "Take your time.",
  "Mm-hm?",
];

/** Short fillers while LLM is slow — spoken once, then real reply follows. */
export const THINKING_FILLERS = [
  "Hmm,",
  "Right,",
  "Okay, so—",
  "Let me see,",
  "Yeah,",
];

export function pickNudgeT1(personaId: string): string {
  const bank = NUDGE_T1_BY_PERSONA[personaId] ?? NUDGE_T1_DEFAULT;
  return bank[Math.floor(Math.random() * bank.length)] ?? NUDGE_T1_DEFAULT[0];
}

export function pickThinkingFiller(): string {
  return THINKING_FILLERS[Math.floor(Math.random() * THINKING_FILLERS.length)] ?? "Hmm,";
}
