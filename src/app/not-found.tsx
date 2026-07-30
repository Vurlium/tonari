import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-washi px-4 text-center">
      <p className="font-brand text-7xl font-light tracking-widest text-ink-3">
        404
      </p>
      <h1 className="mt-6 font-display text-xl text-ink">
        ページが見つかりません
      </h1>
      <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-2">
        リンクが古いか、URLが間違っている可能性があります。
      </p>
      <div className="mt-8 flex gap-3">
        <Button asChild>
          <Link href="/home">ホームへ</Link>
        </Button>
        <Button variant="secondary" asChild>
          <Link href="/">トップへ</Link>
        </Button>
      </div>
    </div>
  );
}
