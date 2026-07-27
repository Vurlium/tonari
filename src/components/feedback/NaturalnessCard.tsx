"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { NaturalnessReport } from "@/lib/types";
import { registerLabelJa, cn } from "@/lib/utils";

interface NaturalnessCardProps {
  report: NaturalnessReport;
  insight?: string;
  className?: string;
}

export function NaturalnessCard({
  report,
  insight,
  className,
}: NaturalnessCardProps) {
  return (
    <Card className={cn("border-indigo/20", className)}>
      <CardContent className="space-y-3 pt-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={report.isTextbook ? "warning" : "success"}>
            {report.isTextbook ? "教科書っぽい" : "自然"}
          </Badge>
          <Badge variant="outline">
            {registerLabelJa(report.detectedRegister)}
          </Badge>
        </div>
        {insight ? (
          <p className="rounded-lg bg-indigo-50 px-3 py-2 text-sm leading-loose text-indigo">
            {insight}
          </p>
        ) : null}
        {report.rewrites[0] ? (
          <p className="text-sm leading-loose text-ink-2">
            {report.rewrites[0].reasonJa}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
