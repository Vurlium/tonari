"use client";

import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ConversationTranslationToggleProps {
  show: boolean;
  onToggle: () => void;
}

export function ConversationTranslationToggle({
  show,
  onToggle,
}: ConversationTranslationToggleProps) {
  return (
    <Button
      type="button"
      size="sm"
      variant={show ? "secondary" : "ghost"}
      onClick={onToggle}
      aria-pressed={show}
      aria-label={show ? "訳を隠す" : "訳を表示"}
    >
      <Languages className="mr-1 h-3.5 w-3.5" />
      {show ? "訳を隠す" : "訳を表示"}
    </Button>
  );
}
