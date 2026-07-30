/** External pronunciation evaluation API — mirrors live JSON shapes. */

export interface GopPhonemeExpected {
  arpabet: string;
  ipa: string;
  category: string;
  label: string;
}

export interface GopCompetitor {
  arpabet: string;
  ipa: string;
  category: string;
  probability: number;
}

export interface GopAcousticEvidence {
  expected_probability: number;
  closest_competitor: GopCompetitor;
  probability_margin: number;
  log_probability_ratio: number;
}

export interface GopDiagnosis {
  status: "ok" | "issue";
  severity: "none" | "medium" | "high";
  issue_type: string | null;
  message: string;
}

export interface GopPhoneme {
  index: number;
  expected: GopPhonemeExpected;
  display_score: number;
  detail_score: number;
  communication_score: number;
  display_score_type: string;
  weight: number;
  acoustic_evidence: GopAcousticEvidence;
  diagnosis: GopDiagnosis;
}

export interface GopResolvedWord {
  text: string;
  arpabet: string;
  ipa: string;
}

export interface GopInput {
  filename: string;
  word?: string;
  expected_arpabet: string;
  expected_ipa: string;
  audio_duration_sec: number;
  resolved_words: GopResolvedWord[];
}

export interface GopScores {
  overall_score: number;
  communication_score: number;
  detail_score: number;
}

export interface GopRecognized {
  arpabet_like: string;
  ipa_like: string;
}

export interface GopMainIssue {
  phoneme_index: number;
  expected: string;
  heard_closer_to: string;
  severity: "none" | "medium" | "high";
  message: string;
  issue_type: string;
}

export interface GopSummary {
  main_issue_count: number;
  main_issues: GopMainIssue[];
  learner_message: string;
}

export interface GopResult {
  ok: true;
  mode: "evaluation";
  schema_version: "gop_result_v1";
  input: GopInput;
  scores: GopScores;
  recognized: GopRecognized;
  phonemes: GopPhoneme[];
  summary: GopSummary;
}

export interface GopError {
  ok: false;
  error: {
    code: string;
    message: string;
  };
}

export type GopResponse = GopResult | GopError;

export interface ResolveResult {
  ok: true;
  mode: "resolve";
  target: {
    arpabet: string;
    ipa: string;
    word?: string;
    resolved_words: GopResolvedWord[];
  };
}

export interface DecodeResult {
  ok: true;
  mode: "decode";
  recognized: GopRecognized;
}

export interface ApiErrorBody {
  error: string;
  code?: string;
}
