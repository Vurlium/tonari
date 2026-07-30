"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AudioLines,
  ChartLine,
  House,
  MessageSquare,
  Mic,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/home", label: "ホーム", en: "Home", icon: House },
  { href: "/practice/today", label: "練習", en: "Practice", icon: Mic },
  { href: "/talk", label: "会話", en: "Talk", icon: MessageSquare },
  { href: "/sounds", label: "発音", en: "Sounds", icon: AudioLines },
  { href: "/progress", label: "記録", en: "Progress", icon: ChartLine },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface lg:hidden">
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px]",
                active ? "text-indigo" : "text-ink-3",
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="hidden w-56 shrink-0 flex-col border-r border-border bg-surface p-4 lg:flex">
      <Logo href="/home" className="mb-8 px-1" />
      <div className="flex flex-col">
        {NAV.map(({ href, label, en, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              /* Bilingual rows on a ruled column. The indent marker replaces the
                 filled pill: a moved edge reads as quieter than a tinted block,
                 and keeps every row on the same optical axis. */
              className={cn(
                "group relative border-b border-border py-3 pl-4 pr-2 transition-colors",
                active ? "text-indigo" : "text-ink-2 hover:text-ink",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "absolute inset-y-3 left-0 w-px transition-colors",
                  active ? "bg-indigo" : "bg-transparent",
                )}
              />
              <span className="flex items-center gap-2.5">
                <Icon
                  className="h-4 w-4 shrink-0"
                  strokeWidth={active ? 2 : 1.5}
                />
                <span className={cn("text-sm", active && "font-medium")}>
                  {label}
                </span>
              </span>
              <span className="eyebrow mt-0.5 block pl-[26px] text-[9px]" lang="en">
                {en}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
