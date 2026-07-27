"use client";

import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/providers/app-provider";

export function LocaleToggle() {
  const { locale, setLocale } = useLocale();
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setLocale(locale === "ja" ? "en" : "ja")}
      aria-label="Toggle language"
    >
      <Globe className="h-4 w-4" />
      {locale === "ja" ? "EN" : "JA"}
    </Button>
  );
}
