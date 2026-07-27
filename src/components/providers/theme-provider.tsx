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
import { DEFAULT_SKIN, type Skin } from "@/lib/config";
import type { UserProfile } from "@/lib/types";

type Theme = UserProfile["theme"];

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: Theme) => void;
  /** Visual skin: "washi" (warm original) or "yasashi" (bright editorial). */
  skin: Skin;
  setSkin: (skin: Skin) => void;
  toggleSkin: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const SKIN_KEY = "tonari-skin";
const THEME_KEY = "tonari-theme";

function resolveTheme(theme: Theme): "light" | "dark" {
  if (theme === "system") {
    if (typeof window !== "undefined") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
    return "light";
  }
  return theme;
}

interface ThemeProviderProps {
  children: ReactNode;
  initialTheme?: Theme;
}

export function ThemeProvider({
  children,
  initialTheme = "system",
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(initialTheme);
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");
  const [skin, setSkinState] = useState<Skin>(DEFAULT_SKIN);

  // Restore persisted skin + theme
  useEffect(() => {
    const storedSkin = localStorage.getItem(SKIN_KEY) as Skin | null;
    const storedTheme = localStorage.getItem(THEME_KEY) as Theme | null;

    if (storedSkin === "washi" || storedSkin === "yasashi") {
      setSkinState(storedSkin);
      if (storedTheme) setThemeState(storedTheme);
      return;
    }

    // No skin chosen yet: show DEFAULT_SKIN at its intended brightness.
    setSkinState(DEFAULT_SKIN);
    setThemeState(DEFAULT_SKIN === "yasashi" ? "light" : (storedTheme ?? "system"));
  }, []);

  // Apply skin to <html data-skin>
  useEffect(() => {
    document.documentElement.dataset.skin = skin;
  }, [skin]);

  useEffect(() => {
    const resolved = resolveTheme(theme);
    setResolvedTheme(resolved);

    const root = document.documentElement;
    root.classList.remove("light", "dark");
    if (theme !== "system") {
      root.classList.add(theme);
    } else {
      root.classList.add(resolved);
    }
  }, [theme]);

  useEffect(() => {
    if (theme !== "system") return;

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => {
      const resolved = mq.matches ? "dark" : "light";
      setResolvedTheme(resolved);
      document.documentElement.classList.remove("light", "dark");
      document.documentElement.classList.add(resolved);
    };

    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    localStorage.setItem(THEME_KEY, next);
  }, []);

  const setSkin = useCallback(
    (next: Skin) => {
      setSkinState(next);
      localStorage.setItem(SKIN_KEY, next);
      // The yasashi skin is designed light-first; land on light when switching in.
      if (next === "yasashi") setTheme("light");
    },
    [setTheme],
  );

  const toggleSkin = useCallback(() => {
    setSkin(skin === "washi" ? "yasashi" : "washi");
  }, [skin, setSkin]);

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, skin, setSkin, toggleSkin }),
    [theme, resolvedTheme, setTheme, skin, setSkin, toggleSkin],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}
