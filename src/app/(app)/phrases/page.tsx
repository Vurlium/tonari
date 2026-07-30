"use client";

import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listPhrases, deletePhrase } from "@/lib/services/phrases";
import type { SavedPhrase } from "@/lib/types";
import { registerLabelJa } from "@/lib/utils";

export default function PhrasesPage() {
  const [phrases, setPhrases] = useState<SavedPhrase[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listPhrases().then((p) => {
      setPhrases(p);
      setLoading(false);
    });
  }, []);

  const filtered = phrases.filter(
    (p) =>
      !q ||
      p.en.toLowerCase().includes(q.toLowerCase()) ||
      p.glossJa.includes(q),
  );

  if (loading) {
    return <div className="h-64 animate-pulse rounded-xl bg-surface-sunk" />;
  }

  if (phrases.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="保存した表現はまだありません"
        actionLabel="会話を始める"
        onAction={() => {
          window.location.href = "/talk";
        }}
      />
    );
  }

  return (
    <>
      <PageHeader
        title="保存した表現"
        eyebrow="Saved phrases"
        description={`${phrases.length}件`}
        action={
          <Button size="sm" variant="secondary">
            まとめて練習
          </Button>
        }
      />
      <Input
        placeholder="検索…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="mb-6"
      />
      {/* A ruled list, not stacked cards: these are lines of a notebook and
          reading down them shouldn't mean crossing 20 borders */}
      <ul className="divide-y divide-border border-t border-border">
        {filtered.map((p) => (
          <li
            key={p.id}
            className="group flex items-start justify-between gap-4 py-4"
          >
            <div className="min-w-0">
              <p className="font-en text-base leading-relaxed text-ink" lang="en">
                {p.en}
              </p>
              <p className="mt-1.5 text-xs text-ink-3">
                {p.sourceJa} · {registerLabelJa(p.register)}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1 opacity-70 transition-opacity group-hover:opacity-100">
              <Button size="sm" variant="ghost">
                練習する
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-ink-3 hover:text-vermilion"
                onClick={() =>
                  deletePhrase(p.id).then(() =>
                    setPhrases((prev) => prev.filter((x) => x.id !== p.id)),
                  )
                }
              >
                削除
              </Button>
            </div>
          </li>
        ))}
      </ul>
      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-ink-3">
          「{q}」に一致する表現はありません
        </p>
      ) : null}
    </>
  );
}
