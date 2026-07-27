"use client";

import { Mic, Send } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/useT";
import { cn } from "@/lib/utils";

interface ChatComposerProps {
  mode?: "voice" | "text";
  onSend?: (text: string) => void;
  onRecord?: () => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

export function ChatComposer({
  mode = "voice",
  onSend,
  onRecord,
  disabled = false,
  placeholder,
  className,
}: ChatComposerProps) {
  const { t } = useT();
  const [text, setText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend?.(text.trim());
    setText("");
  };

  if (mode === "text") {
    return (
      <form
        onSubmit={handleSubmit}
        className={cn(
          "flex items-center gap-2 border-t border-border bg-surface px-4 py-3",
          className,
        )}
      >
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder ?? t("talk.topicPlaceholder")}
          disabled={disabled}
          className="flex-1"
        />
        <Button type="submit" size="icon" disabled={disabled || !text.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </form>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-2 border-t border-border bg-surface px-4 py-4",
        className,
      )}
    >
      <Button
        size="lg"
        className="h-14 w-14 rounded-full"
        onClick={onRecord}
        disabled={disabled}
        aria-label={t("practice.pressToSpeak")}
      >
        <Mic className="h-6 w-6" />
      </Button>
      <p className="text-xs text-ink-3">{t("practice.pressToSpeak")}</p>
    </div>
  );
}
