import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { PageTransition } from "@/components/motion/Reveal";
import { APP_SUBLINE } from "@/lib/config";
import { LocaleToggle } from "@/components/common/LocaleToggle";
import { BottomNav, SidebarNav } from "@/components/layout/BottomNav";
import { TopBar } from "@/components/layout/TopBar";

const MARKETING_NAV = [
  { href: "/about", ja: "使い方", en: "Method" },
  { href: "/pricing", ja: "料金", en: "Pricing" },
  { href: "/login", ja: "ログイン", en: "Log in" },
];

const FOOTER_GROUPS = [
  {
    en: "Product",
    links: [
      { href: "/about", label: "使い方" },
      { href: "/pricing", label: "料金" },
      { href: "/demo", label: "発音診断" },
    ],
  },
  {
    en: "Legal",
    links: [
      { href: "#", label: "プライバシー" },
      { href: "#", label: "利用規約" },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh bg-washi">
      <SidebarNav />
      <div className="flex min-h-dvh flex-1 flex-col">
        <TopBar showSilentToggle />
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-24 pt-8 lg:pb-12">
          <PageTransition>{children}</PageTransition>
        </main>
        <BottomNav />
      </div>
    </div>
  );
}

export function MarketingShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-washi">
      {/* Hairline only, no drop shadow: the bar should read as a ruled edge of
          the page rather than a slab floating above it */}
      <header className="sticky top-0 z-30 border-b border-border bg-washi/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Logo href="/" />
          <nav className="hidden items-center gap-8 md:flex">
            {MARKETING_NAV.map(({ href, ja, en }) => (
              <Link key={ja} href={href} className="group text-center">
                <span className="block text-sm text-ink-2 transition-colors group-hover:text-indigo">
                  {ja}
                </span>
                <span className="eyebrow block text-[9px]" lang="en">
                  {en}
                </span>
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <LocaleToggle />
            <Link
              href="/demo"
              className="rounded-lg bg-indigo px-3.5 py-2 text-sm text-white transition-colors hover:bg-indigo-600"
            >
              無料で試す
            </Link>
          </div>
        </div>
      </header>
      <main>
        <PageTransition>{children}</PageTransition>
      </main>
      <footer className="border-t border-border py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-12 gap-x-6 gap-y-10 px-4">
          <div className="col-span-12 md:col-span-4">
            <Logo href="/" variant="full" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-2">
              {APP_SUBLINE}
            </p>
          </div>
          {FOOTER_GROUPS.map((group) => (
            <div key={group.en} className="col-span-6 md:col-span-3">
              <p className="eyebrow" lang="en">
                {group.en}
              </p>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-ink-2 transition-colors hover:text-indigo"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-16 max-w-6xl border-t border-border px-4 pt-6">
          <p className="eyebrow" lang="en">
            © {new Date().getFullYear()} Tonari
          </p>
        </div>
      </footer>
    </div>
  );
}
