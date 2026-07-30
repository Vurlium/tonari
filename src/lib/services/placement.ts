import {
  fetchPlacementRating,
  fetchTranscription,
} from "@/lib/api/openrouter-client";
import {
  LEVEL_ORDER,
  LEVELS,
  levelRank,
  type Level,
} from "@/lib/levels";
import { analyzeUtterance } from "./pronunciation";

export interface PlacementStep {
  id: string;
  kind: "read" | "answer" | "describe" | "opinion" | "roleplay";
  promptJa: string;
  promptEn: string;
  targetText?: string;
}

export const PLACEMENT_STEPS: PlacementStep[] = [
  {
    id: "p1",
    kind: "read",
    promptJa: "次の文を声に出して読んでください",
    promptEn: "Hello, nice to meet you.",
    targetText: "Hello, nice to meet you.",
  },
  {
    id: "p2",
    kind: "answer",
    promptJa: "自己紹介してください（名前、出身、仕事など）",
    promptEn: "Tell me about yourself.",
  },
  {
    id: "p3",
    kind: "describe",
    promptJa: "昨日したことを2–3文で話してください",
    promptEn: "What did you do yesterday?",
  },
  {
    id: "p4",
    kind: "opinion",
    promptJa: "リモートワークについて、あなたの意見を述べてください",
    promptEn: "What do you think about remote work?",
  },
  {
    id: "p5",
    kind: "roleplay",
    promptJa: "カフェで注文する場面を想像して、注文してください",
    promptEn: "Order a drink at a coffee shop.",
  },
];

export interface StepResult {
  stepId: string;
  transcript: string;
  band: Level;
  rangeScore: number;
  fluencyScore: number;
  complexityScore: number;
  clarityScore: number;
  reasonJa: string;
}

export interface PlacementResult {
  recommendedLevel: Level;
  stepResults: StepResult[];
  summaryJa: string;
}

function medianBand(bands: Level[]): Level {
  const ranks = bands.map((b) => levelRank(b)).sort((a, b) => a - b);
  const mid = Math.floor(ranks.length / 2);
  const medianRank =
    ranks.length % 2 === 0
      ? Math.round((ranks[mid - 1]! + ranks[mid]!) / 2)
      : ranks[mid]!;
  return LEVEL_ORDER[medianRank] ?? "A2H";
}

export async function runPlacementStep(
  step: PlacementStep,
  stepIndex: number,
  audio: Blob,
): Promise<StepResult> {
  const transcript = await fetchTranscription(audio);

  const [rating, pronunciation] = await Promise.all([
    fetchPlacementRating({
      userText: transcript,
      placementPrompt: step.promptEn,
      placementStep: stepIndex + 1,
    }),
    step.targetText
      ? analyzeUtterance({ targetText: step.targetText, audio }).catch(() => null)
      : Promise.resolve(null),
  ]);

  return {
    stepId: step.id,
    transcript,
    band: rating.band,
    rangeScore: rating.rangeScore,
    fluencyScore: rating.fluencyScore,
    complexityScore: rating.complexityScore,
    clarityScore: pronunciation?.clarity ?? 0,
    reasonJa: rating.reasonJa,
  };
}

export function aggregatePlacement(results: StepResult[]): PlacementResult {
  const recommendedLevel = medianBand(results.map((r) => r.band));
  const meta = LEVELS[recommendedLevel];

  return {
    recommendedLevel,
    stepResults: results,
    summaryJa: `あなたのスピーキングレベルは ${meta.nicknameJa}（${meta.cefr} / ${meta.eikenJa}）です。`,
  };
}
