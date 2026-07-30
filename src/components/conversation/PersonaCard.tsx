"use client";

import { MapPin, Zap } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { accentLabel, cn } from "@/lib/utils";
import type { Accent, Persona } from "@/lib/types";

interface PersonaCardProps {
  persona?: Persona;
  name?: string;
  city?: string;
  personalityJa?: string;
  selected?: boolean;
  onSelect?: () => void;
  className?: string;
  /** The learner's target variety, to flag partners who speak it. */
  targetAccent?: Accent;
}

export function PersonaCard({
  persona: personaProp,
  name,
  city,
  personalityJa,
  selected = false,
  onSelect,
  className,
  targetAccent,
}: PersonaCardProps) {
  const persona =
    personaProp ??
    ({
      id: "inline",
      name: name ?? "",
      city: city ?? "",
      accent: "us-west",
      speed: 3,
      patience: 3,
      personalityJa: personalityJa ?? "",
      avatar: "",
      registerDefault: "casual",
    } satisfies Persona);

  const matchesTarget = targetAccent === persona.accent;
  const reduce = useReducedMotion();

  const card = (
    <Card
      className={cn(
        "cursor-pointer transition-colors hover:border-indigo/40",
        selected && "border-indigo ring-2 ring-indigo/20",
        className,
      )}
      onClick={onSelect}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={
        onSelect
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") onSelect();
            }
          : undefined
      }
    >
      <CardContent className="flex items-start gap-3 pt-5">
        <Avatar className="h-12 w-12">
          <AvatarImage src={persona.avatar} alt={persona.name} />
          <AvatarFallback>{persona.name.slice(0, 1)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-en text-base font-semibold text-ink">
              {persona.name}
            </h3>
            <Badge
              variant="outline"
              className={cn(
                "font-en text-[10px]",
                matchesTarget && "border-moss/50 text-moss",
              )}
            >
              {accentLabel(persona.accent)}
            </Badge>
            {matchesTarget ? (
              <span className="text-[10px] text-moss">目標と同じ</span>
            ) : null}
          </div>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-3">
            <MapPin className="h-3 w-3" />
            {persona.city}
          </p>
          <p className="mt-2 text-sm leading-loose text-ink-2">
            {persona.personalityJa}
          </p>
          <div className="mt-2 flex gap-2 text-xs text-ink-3">
            <span className="inline-flex items-center gap-1">
              <Zap className="h-3 w-3" />
              速度 {persona.speed}/5
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (reduce) return card;

  return (
    <motion.div
      whileHover={{ y: -1 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {card}
    </motion.div>
  );
}
