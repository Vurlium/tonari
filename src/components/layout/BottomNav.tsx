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
  { href: "/home", label: "ホーム", icon: House },
  { href: "/practice/today", label: "練習", icon: Mic },
  { href: "/talk", label: "会話", icon: MessageSquare },
  { href: "/sounds", label: "発音", icon: AudioLines },
  { href: "/progress", label: "記録", icon: ChartLine },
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
      <Logo href="/home" className="mb-6 px-1" />
      <div className="flex flex-col gap-1">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm",
              active
                ? "bg-indigo-50 font-medium text-indigo"
                : "text-ink-2 hover:bg-surface-sunk",
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        );
      })}
      </div>
    </nav>
  );
}
