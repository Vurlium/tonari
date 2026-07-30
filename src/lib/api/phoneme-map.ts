/** Map API IPA symbols to Tonari phoneme group slugs. */

export interface PhonemeContext {
  index: number;
  wordIndex: number;
  wordPhonemeCount: number;
  isWordFinal: boolean;
  isUtteranceFinal: boolean;
}

const FINAL_STOPS = new Set(["t", "d", "p", "b", "k", "g"]);

export function ipaToGroupSlug(
  ipa: string,
  category: string,
  ctx: PhonemeContext,
): string {
  const sym = ipa.trim();

  if (sym === "l" && ctx.isWordFinal) return "dark-l";
  if (ctx.isWordFinal && FINAL_STOPS.has(sym)) return "final-consonants";
  if (category.includes("STRESS") || category === "PRIMARY_STRESS") {
    return "word-stress";
  }

  const table: Record<string, string> = {
    ɹ: "r-l",
    r: "r-l",
    l: "r-l",
    θ: "th",
    ð: "th",
    v: "v-b",
    b: "v-b",
    f: "f-h",
    h: "f-h",
    s: "s-sh",
    ʃ: "s-sh",
    z: "z-dz",
    n: "n-ng",
    ŋ: "n-ng",
    w: "w-u",
    u: "u-vowels",
    "uː": "u-vowels",
    æ: "ae",
    ʌ: "ae",
    ɑ: "ae",
    "ɑː": "ae",
    ɪ: "i-vowels",
    "iː": "i-vowels",
    i: "i-vowels",
    ʊ: "u-vowels",
    ə: "schwa",
    ɚ: "er",
    ɝ: "er",
    "ɜː": "er",
    eɪ: "ae",
    aɪ: "i-vowels",
    oʊ: "u-vowels",
    aʊ: "ae",
    ɔɪ: "ae",
    st: "clusters",
    str: "clusters",
    sk: "clusters",
    ks: "clusters",
    m: "n-ng",
    t: "final-consonants",
    d: "final-consonants",
    p: "final-consonants",
    k: "final-consonants",
    g: "final-consonants",
    ʤ: "s-sh",
    ʧ: "s-sh",
    j: "w-u",
    ɾ: "r-l",
  };

  if (table[sym]) return table[sym];
  if (category.includes("R_COLORED") || category.includes("ER")) return "er";
  if (category.includes("SCHWA") || category.includes("AH_VOWEL")) return "schwa";
  if (category.includes("DIPHTHONG")) return "ae";
  if (category.includes("VOWEL")) return "ae";
  if (category.includes("CLUSTER")) return "clusters";

  return "rhythm";
}

export function countArpabetTokens(arpabet: string): number {
  return arpabet.trim().split(/\s+/).filter(Boolean).length;
}

export function normalizeTargetText(text: string): string {
  return text
    .trim()
    .replace(/[.,!?;:'"()]/g, "")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function personaSpeedToTtsRate(speed: 1 | 2 | 3 | 4 | 5): number {
  const map: Record<number, number> = {
    1: 0.75,
    2: 0.9,
    3: 1.0,
    4: 1.15,
    5: 1.3,
  };
  return map[speed] ?? 1.0;
}

export function playbackSpeedToTtsRate(speed: "normal" | "slow"): number {
  return speed === "slow" ? 0.75 : 1.0;
}

export function ttsApiUrl(text: string, speed = 1.0, voice?: string): string {
  const params = new URLSearchParams({ text, speed: String(speed) });
  if (voice) params.set("voice", voice);
  return `/api/tts?${params.toString()}`;
}

/** Local fixture paths that were never shipped — always prefer live TTS instead. */
export function isStaticFixtureAudioUrl(url?: string | null): boolean {
  if (!url?.trim()) return false;
  if (url.includes("placeholder")) return true;
  if (url.startsWith("/audio/")) return true;
  return false;
}
