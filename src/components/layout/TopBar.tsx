"use client";

import Link from "next/link";
import { User } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { LocaleToggle } from "@/components/common/LocaleToggle";
import { SilentModeToggle } from "@/components/common/SilentModeToggle";
import { Button } from "@/components/ui/button";

interface TopBarProps {
  showSilentToggle?: boolean;
  title?: string;
}

export function TopBar({ showSilentToggle, title }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur">
      {title ? (
        <p className="font-medium text-ink">{title}</p>
      ) : (
        <Logo href="/home" className="lg:hidden" />
      )}
      {!title ? <div className="hidden flex-1 lg:block" aria-hidden /> : null}
      <div className="flex items-center gap-1">
        {showSilentToggle ? <SilentModeToggle compact /> : null}
        <LocaleToggle />
        <Button variant="ghost" size="icon" asChild>
          <Link href="/profile" aria-label="プロフィール">
            <User className="h-5 w-5" />
          </Link>
        </Button>
      </div>
    </header>
  );
}
