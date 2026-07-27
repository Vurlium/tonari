"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface TrendChartProps {
  clarity: { date: string; score: number }[];
  naturalness?: { date: string; score: number }[];
  single?: boolean;
  title?: string;
}

export function TrendChart({
  clarity,
  naturalness,
  single,
}: TrendChartProps) {
  const data = clarity.map((c, i) => ({
    date: c.date.slice(5),
    clarity: c.score,
    naturalness: naturalness?.[i]?.score,
  }));

  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="var(--ink-3)" />
          <YAxis domain={[40, 100]} tick={{ fontSize: 10 }} stroke="var(--ink-3)" />
          <Tooltip />
          {!single && naturalness ? (
            <Legend formatter={(v) => (v === "clarity" ? "通じる" : "自然さ")} />
          ) : null}
          <Line
            type="monotone"
            dataKey="clarity"
            stroke="var(--indigo)"
            strokeWidth={2}
            dot={false}
            name="clarity"
          />
          {naturalness ? (
            <Line
              type="monotone"
              dataKey="naturalness"
              stroke="var(--moss)"
              strokeWidth={2}
              dot={false}
              name="naturalness"
            />
          ) : null}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AchievementBadge({
  titleJa,
  descriptionJa,
  unlocked,
}: {
  titleJa: string;
  descriptionJa: string;
  unlocked: boolean;
  icon?: string;
}) {
  return (
    <div
      className={`rounded-xl border p-3 ${
        unlocked
          ? "border-gold/40 bg-gold-50"
          : "border-border bg-surface-sunk opacity-60"
      }`}
    >
      <p className="text-sm font-medium text-ink">{titleJa}</p>
      <p className="mt-1 text-xs text-ink-3">{descriptionJa}</p>
    </div>
  );
}
