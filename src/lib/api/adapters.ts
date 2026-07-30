import type { GopPhoneme, GopResult } from "@/lib/api/types";
import {
  countArpabetTokens,
  ipaToGroupSlug,
  type PhonemeContext,
} from "@/lib/api/phoneme-map";
import type {
  Accent,
  PhonemeScore,
  PronunciationReport,
  RhythmReport,
  WordScore,
} from "@/lib/types";
import { scoreToBand } from "@/lib/utils";

function toScore(raw: number): number {
  return Math.round(Math.max(0, Math.min(1, raw)) * 100);
}

function buildTipJa(p: GopPhoneme): string {
  if (p.diagnosis.status === "ok") {
    return p.diagnosis.message || "This sound was clear.";
  }
  const expected = p.expected.label || `/${p.expected.ipa}/`;
  const heard = p.acoustic_evidence.closest_competitor.ipa
    ? `/${p.acoustic_evidence.closest_competitor.ipa}/`
    : "?";
  return `${expected} の代わりに ${heard} に聞こえました。`;
}

function partitionPhonemes(
  gop: GopResult,
): { word: string; ipa: string; phonemes: GopPhoneme[] }[] {
  const resolved = gop.input.resolved_words;
  const all = gop.phonemes;
  const parts: { word: string; ipa: string; phonemes: GopPhoneme[] }[] = [];
  let offset = 0;

  for (const rw of resolved) {
    const count = countArpabetTokens(rw.arpabet);
    const slice = all.slice(offset, offset + count);
    parts.push({ word: rw.text, ipa: rw.ipa, phonemes: slice });
    offset += count;
  }

  if (offset < all.length && parts.length > 0) {
    parts[parts.length - 1].phonemes.push(...all.slice(offset));
  } else if (parts.length === 0 && all.length > 0) {
    parts.push({
      word: gop.input.word ?? "utterance",
      ipa: gop.input.expected_ipa,
      phonemes: all,
    });
  }

  return parts;
}

function mapPhonemeScore(p: GopPhoneme, ctx: PhonemeContext): PhonemeScore {
  const score = toScore(p.communication_score);
  const producedAs =
    p.diagnosis.status === "issue" &&
    p.acoustic_evidence.closest_competitor.ipa
      ? p.acoustic_evidence.closest_competitor.ipa
      : undefined;

  return {
    ipa: p.expected.ipa,
    groupSlug: ipaToGroupSlug(p.expected.ipa, p.expected.category, ctx),
    score,
    band: scoreToBand(score),
    producedAs,
    tipJa: buildTipJa(p),
  };
}

function buildRhythm(gop: GopResult): RhythmReport {
  const durationMs = Math.round(gop.input.audio_duration_sec * 1000);
  const phonemeCount = gop.phonemes.length;
  const perPhoneme =
    phonemeCount > 0 ? Math.round(durationMs / phonemeCount) : durationMs;

  const targetBeats = gop.phonemes.map((p, i) => ({
    syllable: p.expected.label,
    stress: (i === 0 ? 1 : 0) as 0 | 1 | 2,
    durationMs: perPhoneme,
  }));

  const issues: RhythmReport["issues"] = [];
  if (gop.scores.communication_score < 0.65 && gop.scores.detail_score < 0.65) {
    issues.push("flat-mora-timing");
  }

  return {
    targetBeats,
    producedBeats: targetBeats,
    score: toScore(gop.scores.overall_score),
    issues,
    captionJa:
      gop.summary.learner_message ||
      (issues.length > 0 ? "リズムに改善の余地があります" : "リズムは自然です"),
  };
}

export function adaptGopResult(
  gop: GopResult,
  opts: {
    targetText: string;
    referenceAccent: Accent;
    userAudioUrl?: string | null;
    nativeAudioUrl?: string | null;
  },
): PronunciationReport {
  const durationMs = Math.round(gop.input.audio_duration_sec * 1000);
  const parts = partitionPhonemes(gop);
  const totalPhonemes = gop.phonemes.length;

  let globalIndex = 0;
  const words: WordScore[] = parts.map((part) => {
    const wordPhonemeCount = part.phonemes.length;
    const phonemeScores: PhonemeScore[] = part.phonemes.map((p, i) => {
      const ctx: PhonemeContext = {
        index: globalIndex,
        wordIndex: i,
        wordPhonemeCount,
        isWordFinal: i === wordPhonemeCount - 1,
        isUtteranceFinal: globalIndex === totalPhonemes - 1,
      };
      globalIndex++;
      return mapPhonemeScore(p, ctx);
    });

    const wordScore =
      phonemeScores.length > 0
        ? Math.round(
            phonemeScores.reduce((s, ps) => s + ps.score, 0) /
              phonemeScores.length,
          )
        : toScore(gop.scores.overall_score);

    const start =
      totalPhonemes > 0
        ? Math.round(
            ((globalIndex - wordPhonemeCount) / totalPhonemes) * durationMs,
          )
        : 0;
    const end =
      totalPhonemes > 0
        ? Math.round((globalIndex / totalPhonemes) * durationMs)
        : durationMs;

    return {
      word: part.word,
      ipa: part.ipa,
      score: wordScore,
      band: scoreToBand(wordScore),
      phonemes: phonemeScores,
      start,
      end,
    };
  });

  const allPhonemeScores = words.flatMap((w) => w.phonemes);
  const topIssues = [...allPhonemeScores]
    .filter((ps) => ps.producedAs)
    .sort((a, b) => a.score - b.score)
    .slice(0, 5);

  return {
    id: `gop-${Date.now()}`,
    targetText: opts.targetText,
    transcript: gop.recognized.ipa_like || gop.input.expected_ipa,
    clarity: toScore(gop.scores.communication_score),
    detail: toScore(gop.scores.detail_score),
    recognizedIpa: gop.recognized.ipa_like,
    learnerMessage: gop.summary.learner_message,
    words,
    rhythm: buildRhythm(gop),
    topIssues,
    userAudioUrl: opts.userAudioUrl ?? null,
    nativeAudioUrl: opts.nativeAudioUrl ?? null,
    durationMs,
    createdAt: new Date().toISOString(),
    referenceAccent: opts.referenceAccent,
  };
}

export function isNoSpeechDetected(gop: GopResult): boolean {
  const heard = gop.recognized.arpabet_like?.trim() ?? "";
  return heard.length === 0;
}
