"use client";

import { useCallback, useContext } from "react";
import { LocaleContext } from "@/components/providers/locale-provider";
import { getDictionaryValue } from "@/lib/i18n";
import type { DictionaryKey } from "@/lib/i18n";

type InterpolationValues = Record<string, string | number>;

function interpolate(template: string, values?: InterpolationValues): string {
  if (!values) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    values[key] !== undefined ? String(values[key]) : `{${key}}`,
  );
}

export function useT() {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useT must be used within LocaleProvider");
  }

  const { locale } = ctx;

  const t = useCallback(
    (key: DictionaryKey, values?: InterpolationValues) => {
      const raw = getDictionaryValue(locale, key);
      return interpolate(raw, values);
    },
    [locale],
  );

  return { t, locale };
}
