export const APP_NAME = "Tonari";
export const APP_NAME_JA = "隣";
export const APP_TAGLINE = "通じる英語から、\"自然な\"英語へ。";

/**
 * Visual skin.
 * - "washi"   — original warm off-white theme, soft indigo
 * - "yasashi" — bright high-contrast Japanese editorial minimal
 * Switch at runtime in /settings; this is only the initial value.
 */
export type Skin = "washi" | "yasashi";
export const DEFAULT_SKIN: Skin = "yasashi";

export const MOCK_FAILURE_RATE = 0;

export const DEV_FLAGS = {
  forceMicDenied: false,
  forceLowNaturalness: false,
  forceHighClarity: false,
  forceEmptyStates: false,
  forceError: false,
  slowNetwork: false,
  useNewUser: false,
};
