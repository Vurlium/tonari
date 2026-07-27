import type { Locale } from "@/lib/types";
import { en } from "./en";
import { ja } from "./ja";
import type { Dictionary } from "./ja";

export { en, ja };
export type { Dictionary };
export { useT } from "./useT";

type Join<K, P> = K extends string | number
  ? P extends string | number
    ? `${K}.${P}`
    : never
  : never;

type Prev = [never, 0, 1, 2, 3, 4, 5, 6, 7];

type Paths<T, D extends number = 7> = [D] extends [never]
  ? never
  : T extends string
    ? never
    : T extends readonly (infer U)[]
      ? Paths<U, Prev[D]>
      : T extends object
        ? {
            [K in keyof T & string]: T[K] extends object
              ? K | Join<K, Paths<T[K], Prev[D]>>
              : K;
          }[keyof T & string]
        : never;

/** Dot-notation key for any string in the dictionary tree. */
export type DictionaryKey = Paths<Dictionary>;

/** Top-level dictionary section keys. */
export type DictionarySection = keyof Dictionary;

const dictionaries: Record<Locale, Dictionary> = {
  ja: ja as Dictionary,
  en,
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** Resolve a dot-notation key to its string value. */
export function getDictionaryValue(
  locale: Locale,
  key: DictionaryKey,
): string {
  const parts = key.split(".");
  let current: unknown = getDictionary(locale);

  for (const part of parts) {
    if (current === null || typeof current !== "object") {
      return key;
    }
    current = (current as Record<string, unknown>)[part];
  }

  return typeof current === "string" ? current : key;
}
