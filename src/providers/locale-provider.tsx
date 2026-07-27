"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Locale } from "@/lib/types";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

const JA: Record<string, string> = {
  "nav.home": "ホーム",
  "nav.practice": "練習",
  "nav.talk": "会話",
  "nav.sounds": "発音",
  "nav.progress": "記録",
  "common.retry": "もう一度",
  "common.next": "次へ",
  "common.back": "戻る",
  "common.skip": "あとで",
  "common.loading": "読み込み中…",
  "silent.banner": "サイレントモード：声を出さずに練習しています",
};

const EN: Record<string, string> = {
  "nav.home": "Home",
  "nav.practice": "Practice",
  "nav.talk": "Talk",
  "nav.sounds": "Sounds",
  "nav.progress": "Progress",
  "common.retry": "Retry",
  "common.next": "Next",
  "common.back": "Back",
  "common.skip": "Later",
  "common.loading": "Loading…",
  "silent.banner": "Silent mode: practicing without speaking",
};

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("ja");

  useEffect(() => {
    const stored = localStorage.getItem("tonari-locale") as Locale | null;
    if (stored === "ja" || stored === "en") setLocaleState(stored);
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    localStorage.setItem("tonari-locale", next);
  }, []);

  const t = useCallback(
    (key: string) => {
      const dict = locale === "ja" ? JA : EN;
      return dict[key] ?? key;
    },
    [locale],
  );

  const value = useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}

export function useT() {
  return useLocale().t;
}
