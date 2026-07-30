import type { Level } from "./levels";

export type { Level };
export type Score = number;
export type ScoreBand = "good" | "ok" | "poor" | "none";
export type Register = "casual" | "polite" | "business" | "slang";
export type Locale = "ja" | "en";
export type Accent = "us-west" | "us-east" | "uk" | "au" | "ca";
export type PhonemeCategory = "consonant" | "vowel" | "prosody";

export interface PhonemeGroup {
  slug: string;
  ipa: string[];
  displayIpa: string;
  nicknameJa: string;
  category: PhonemeCategory;
  whyHardJa: string;
  articulationJa: string[];
  minimalPairs: MinimalPair[];
  exampleWords: string[];
  exampleSentences: string[];
  diagramSlot: string;
}

export interface MinimalPair {
  a: string;
  b: string;
  ipaA: string;
  ipaB: string;
  audioA?: string;
  audioB?: string;
}

export interface PhonemeMastery {
  slug: string;
  score: Score | null;
  attempts: number;
  lastPracticedAt: string | null;
  trend: { date: string; score: Score }[];
  status: "untested" | "weak" | "practicing" | "mastered";
}

export interface UtteranceInput {
  targetText: string;
  audio: Blob | null;
  targetPhonemeSlugs?: string[];
  contextId?: string;
  /** Variety to score against. Falls back to the user's profile target. */
  targetAccent?: Accent;
}

export interface PhonemeScore {
  ipa: string;
  groupSlug: string;
  score: Score;
  band: ScoreBand;
  producedAs?: string;
  producedKatakanaised?: string;
  tipJa?: string;
}

export interface WordScore {
  word: string;
  ipa: string;
  score: Score;
  band: ScoreBand;
  phonemes: PhonemeScore[];
  start: number;
  end: number;
}

export interface StressBeat {
  syllable: string;
  stress: 0 | 1 | 2;
  durationMs: number;
}

export interface RhythmReport {
  targetBeats: StressBeat[];
  producedBeats: StressBeat[];
  score: Score;
  issues: (
    | "flat-mora-timing"
    | "wrong-stress-position"
    | "no-function-word-reduction"
    | "inserted-vowel"
    | "no-linking"
    | "flat-intonation"
  )[];
  captionJa: string;
}

export interface PronunciationReport {
  id: string;
  targetText: string;
  transcript: string;
  clarity: Score;
  /** Fine-grained phoneme accuracy from live GOP API (maps to detail_score). */
  detail?: Score;
  /** What the model heard, in IPA-like notation. */
  recognizedIpa?: string;
  /** Human-readable summary from the evaluation API. */
  learnerMessage?: string;
  words: WordScore[];
  rhythm: RhythmReport;
  topIssues: PhonemeScore[];
  userAudioUrl: string | null;
  nativeAudioUrl: string | null;
  durationMs: number;
  createdAt: string;
  /** Variety this report was scored against — shown so scores stay explainable. */
  referenceAccent: Accent;
}

export interface NaturalnessReport {
  /** Level-relative score (what the user sees). */
  naturalness: Score;
  /** Absolute CEFR band the utterance demonstrates (for recalibration). */
  cefrEstimate?: Level;
  isTextbook: boolean;
  detectedRegister: Register;
  expectedRegister: Register;
  rewrites: Rewrite[];
}

export interface Rewrite {
  id: string;
  original: string;
  natural: string;
  reasonJa: string;
  register: Register;
  impact: "high" | "medium" | "low";
  audioUrl?: string;
}

export interface UtteranceResult {
  pronunciation: PronunciationReport;
  naturalness: NaturalnessReport;
}

export interface Persona {
  id: string;
  name: string;
  city: string;
  accent: Accent;
  speed: 1 | 2 | 3 | 4 | 5;
  patience: 1 | 2 | 3 | 4 | 5;
  personalityJa: string;
  avatar: string;
  registerDefault: Register;
}

export type Speaker = "user" | "partner";

export type ConversationTurnKind = "speech" | "nudge" | "filler";

export interface ConversationTurn {
  id: string;
  speaker: Speaker;
  text: string;
  translationJa?: string;
  audioUrl?: string;
  pronunciation?: PronunciationReport;
  naturalness?: NaturalnessReport;
  /** Partner-only: nudge/filler lines are not scored or counted toward turn cap. */
  kind?: ConversationTurnKind;
  createdAt: string;
}

/** Turn-taking timings derived from persona speed/patience + learner level. */
export interface PartnerBehavior {
  speechStartDebounceMs: number;
  endOfTurnHangoverMs: number;
  minReplyGapMs: number;
  fillerThresholdMs: number;
  composeScale: number;
  nudgeTierMs: (tierIndex: number) => number;
  bargeInYieldMs: number;
  minRecordingMs: number;
  minSpeechRms: number;
}

export type TurnTakingState =
  | "connecting"
  | "partnerSpeaking"
  | "listening"
  | "userSpeaking"
  | "thinking"
  | "nudging"
  | "ended";

export interface ScenarioGoal {
  id: string;
  labelJa: string;
  status: "pending" | "partial" | "met";
  evidenceTurnId?: string;
}

export interface Scenario {
  slug: string;
  titleJa: string;
  situationEn: string;
  category: "work" | "daily" | "dining" | "medical" | "admin" | "social" | "travel";
  register: Register;
  minLevel: Level;
  maxLevel: Level;
  minutes: number;
  personaId: string;
  goals: Omit<ScenarioGoal, "status" | "evidenceTurnId">[];
  keyPhrases: KeyPhrase[];
  targetPhonemeSlugs: string[];
  turnCap: number;
  illustration: string;
  hardMode?: boolean;
  featured?: boolean;
}

export interface KeyPhrase {
  en: string;
  glossJa: string;
  ipaHint?: string;
  audioUrl?: string;
  register: Register;
}

export interface ConversationSession {
  id: string;
  kind: "scenario" | "free-talk" | "daily-dialogue";
  scenarioSlug?: string;
  personaId: string;
  topic?: string;
  turns: ConversationTurn[];
  goals: ScenarioGoal[];
  settings: {
    speed: 1 | 2 | 3 | 4 | 5;
    hints: "always" | "when-stuck" | "never";
    corrections: "silent" | "inline";
    targetMinutes?: number;
    /** Locked at session start — same rate for every partner utterance. */
    ttsRate?: number;
    /** Reserved for when TTS API exposes voice ids; locked for whole session. */
    ttsVoice?: string;
  };
  startedAt: string;
  endedAt: string | null;
  repairPhrasesUsed: string[];
  breakdownCount: number;
}

export type SessionPhase = "warmup" | "drill" | "dialogue" | "naturalness" | "wrapup";

export type PracticeItem =
  | { kind: "shadow"; id: string; text: string; nativeAudioUrl: string }
  | { kind: "minimal-pair"; id: string; groupSlug: string; pairs: MinimalPair[] }
  | { kind: "sentence-rep"; id: string; text: string; targetPhonemeSlugs: string[] }
  | {
      kind: "dialogue";
      id: string;
      personaId: string;
      script: ConversationTurn[];
      userIntentsJa: string[];
      topic?: string;
      situationEn?: string;
    }
  | {
      kind: "rewrite-pick";
      id: string;
      textbook: string;
      options: string[];
      correctIndex: number;
      reasonJa: string;
    };

export interface PracticeSession {
  id: string;
  date: string;
  themeJa: string;
  /** Level this session was built for — rebuilt when profile level changes. */
  profileLevel: Level;
  targetPhonemeSlugs: string[];
  estimatedMinutes: number;
  phases: { phase: SessionPhase; items: PracticeItem[] }[];
  currentPhaseIndex: number;
  currentItemIndex: number;
  results: Record<string, UtteranceResult | { skipped: true }>;
  deferredItemIds: string[];
  completedAt: string | null;
  silentMode: boolean;
}

export interface TurnScoreSummary {
  turnId: string;
  text: string;
  clarity: Score | null;
  naturalness: Score | null;
  createdAt: string;
}

export interface SessionSummary {
  sessionId: string;
  kind: "daily" | "scenario" | "free-talk";
  clarity: Score;
  naturalness: Score;
  clarityDelta: number;
  naturalnessDelta: number;
  headlineJa: string;
  /** Per-utterance scores aggregated into clarity/naturalness above. */
  turnScores?: TurnScoreSummary[];
  soundsPracticed: { slug: string; before: Score | null; after: Score }[];
  rewrites: Rewrite[];
  speakingSeconds: number;
  /** Times the learner used repair phrases or got stuck. */
  breakdownCount?: number;
  xpEarned: number;
  streakAfter: number;
  tomorrowPreviewJa: string;
}

export type Goal = "work" | "living-abroad" | "study-abroad" | "friends" | "travel";

export interface UserProfile {
  id: string;
  displayName: string;
  isGuest: boolean;
  homeCity: string;
  targetCity: string;
  /** The variety the learner wants to sound like; drives pronunciation scoring. */
  targetAccent: Accent;
  level: Level;
  goals: Goal[];
  interests: string[];
  dailyGoalMinutes: 3 | 5 | 10;
  reminderTime: string | null;
  practiceWeekdays: number[];
  locale: Locale;
  theme: "system" | "light" | "dark";
  silentModeDefault: boolean;
  showIpaByDefault: boolean;
  showTranslationsByDefault: boolean;
  plan: "free" | "standard" | "coach";
  joinedAt: string;
  onboardingCompleted: boolean;
}

export interface ProgressStats {
  streakDays: number;
  longestStreak: number;
  practicedDates: string[];
  totalSpeakingSeconds: number;
  weeklySpeakingSeconds: number[];
  clarityTrend: { date: string; score: Score }[];
  naturalnessTrend: { date: string; score: Score }[];
  mastery: PhonemeMastery[];
  masteryFirstWeek: PhonemeMastery[];
  achievements: Achievement[];
  history: SessionSummary[];
}

export interface Achievement {
  id: string;
  titleJa: string;
  descriptionJa: string;
  icon: string;
  unlockedAt: string | null;
  progress?: { current: number; target: number };
}

export interface SavedPhrase {
  id: string;
  en: string;
  glossJa: string;
  register: Register;
  sourceJa: string;
  audioUrl?: string;
  savedAt: string;
  practiceCount: number;
}

export interface PracticeSentence {
  text: string;
  phonemeSlugs: string[];
  translationJa?: string;
}

export interface RepairPhrase {
  en: string;
  glossJa: string;
}

export type MicErrorCode =
  | "permission-denied"
  | "no-device"
  | "device-lost"
  | "unsupported-browser"
  | "no-speech-detected"
  | "too-short"
  | "too-loud";

export interface AppError {
  code: MicErrorCode | "network" | "unknown";
  messageJa: string;
  recoverable: boolean;
}
