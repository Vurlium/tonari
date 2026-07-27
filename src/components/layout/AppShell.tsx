import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { APP_TAGLINE } from "@/lib/config";
import { LocaleToggle } from "@/components/common/LocaleToggle";
import { BottomNav, SidebarNav } from "@/components/layout/BottomNav";
import { TopBar } from "@/components/layout/TopBar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh bg-washi">
      <SidebarNav />
      <div className="flex min-h-dvh flex-1 flex-col">
        <TopBar showSilentToggle />
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-24 pt-4 lg:pb-8">
          {children}
        </main>
        <BottomNav />
      </div>
    </div>
  );
}

export function MarketingShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-washi">
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Logo href="/" />
          <nav className="hidden items-center gap-6 text-sm text-ink-2 md:flex">
            <Link href="/about" className="hover:text-indigo">使い方</Link>
            <Link href="/pricing" className="hover:text-indigo">料金</Link>
            <Link href="/login" className="hover:text-indigo">ログイン</Link>
          </nav>
          <div className="flex items-center gap-2">
            <LocaleToggle />
            <Link
              href="/demo"
              className="rounded-lg bg-indigo px-3 py-1.5 text-sm text-white hover:bg-indigo-600"
            >
              無料で試す
            </Link>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="border-t border-border bg-surface py-12">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-4">
          <div>
            <Logo href="/" variant="full" />
            <p className="mt-3 text-sm text-ink-2">{APP_TAGLINE}</p>
          </div>
          <div className="space-y-2 text-sm text-ink-2">
            <Link href="/about" className="block hover:text-indigo">使い方</Link>
            <Link href="/pricing" className="block hover:text-indigo">料金</Link>
            <Link href="/about" className="block hover:text-indigo">会社概要</Link>
          </div>
          <div className="space-y-2 text-sm text-ink-2">
            <Link href="#" className="block hover:text-indigo">プライバシー</Link>
            <Link href="#" className="block hover:text-indigo">利用規約</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
