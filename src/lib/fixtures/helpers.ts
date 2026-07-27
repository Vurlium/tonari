import type { NaturalnessReport, UtteranceResult } from "@/lib/types";
import {
  highClarityLowNaturalness,
  lowClarityHighNaturalness,
  clusterFailure,
  strongResult,
  MOCK_REPORTS,
} from "./reports";

const REPORT_BY_TEXT: Record<string, UtteranceResult> = {
  [highClarityLowNaturalness.pronunciation.targetText.toLowerCase()]:
    highClarityLowNaturalness,
  [lowClarityHighNaturalness.pronunciation.targetText.toLowerCase()]:
    lowClarityHighNaturalness,
  [clusterFailure.pronunciation.targetText.toLowerCase()]: clusterFailure,
  [strongResult.pronunciation.targetText.toLowerCase()]: strongResult,
};

export function findUtteranceResult(text: string): UtteranceResult {
  const key = text.toLowerCase().trim();
  if (REPORT_BY_TEXT[key]) return REPORT_BY_TEXT[key];

  if (key.includes("purchase") || key.includes("would like")) {
    return highClarityLowNaturalness;
  }
  if (key.includes("latte") || key.includes("large")) {
    return lowClarityHighNaturalness;
  }
  if (key.includes("straight") || key.includes("street")) {
    return clusterFailure;
  }
  if (key.includes("think") || key.includes("great idea")) {
    return strongResult;
  }

  return strongResult;
}

export function toPronunciationReport(result: UtteranceResult) {
  return result.pronunciation;
}

export const DEFAULT_NATURALNESS: NaturalnessReport =
  lowClarityHighNaturalness.naturalness;

export const TEXTBOOK_NATURALNESS: NaturalnessReport =
  highClarityLowNaturalness.naturalness;

export { MOCK_REPORTS };
