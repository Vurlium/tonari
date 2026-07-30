export const APP_NAME = "Tonari";
export const APP_NAME_JA = "隣";
export const APP_HEADLINE = "通じる英語から、\"自然な\"英語へ。";
export const APP_SUBLINE =
  "発音と言い回しを直して、隣にいる人と普通に話せるようになる。";
/** Belonging subline — use APP_SUBLINE for new code. */
export const APP_TAGLINE = APP_SUBLINE;

/**
 * Visual skin.
 * - "washi"   — original warm off-white theme, soft indigo
 * - "yasashi" — bright high-contrast Japanese editorial minimal
 * Switch at runtime in /settings; this is only the initial value.
 */
export type Skin = "washi" | "yasashi";
export const DEFAULT_SKIN: Skin = "yasashi";

export const MOCK_FAILURE_RATE = 0;

/** When false, pronunciation/TTS services fall back to fixtures without calling /api routes. */
export const USE_LIVE_APIS =
  typeof process !== "undefined" &&
  process.env.NEXT_PUBLIC_USE_LIVE_APIS !== "false";

export const DEV_FLAGS = {
  forceMicDenied: false,
  forceLowNaturalness: false,
  forceHighClarity: false,
  forceEmptyStates: false,
  forceError: false,
  slowNetwork: false,
  useNewUser: false,
};
