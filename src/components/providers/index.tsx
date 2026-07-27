"use client";

import type { ReactNode } from "react";
import type { Locale, UserProfile } from "@/lib/types";
import { AppProvider } from "./app-provider";
import { LocaleProvider } from "./locale-provider";
import { SessionProvider } from "./session-provider";
import { ThemeProvider } from "./theme-provider";
import { DevPanel } from "@/components/common/DevPanel";

interface ProvidersProps {
  children: ReactNode;
  initialLocale?: Locale;
  initialProfile?: UserProfile;
}

export function Providers({
  children,
  initialLocale,
  initialProfile,
}: ProvidersProps) {
  return (
    <LocaleProvider initialLocale={initialLocale ?? initialProfile?.locale}>
      <ThemeProvider initialTheme={initialProfile?.theme}>
        <AppProvider initialProfile={initialProfile}>
          <SessionProvider>
            {children}
            <DevPanel />
          </SessionProvider>
        </AppProvider>
      </ThemeProvider>
    </LocaleProvider>
  );
}
