"use client";

import {
  AreaChart,
  Area,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AxisDomain } from "recharts/types/util/types";

type Tone = "rose" | "amber" | "teal" | "violet";

const COLORS: Record<Tone, { stroke: string; fill: string; ink: string }> = {
  rose: { stroke: "#F43F5E", fill: "#FDA4AF", ink: "var(--rose)" },
  amber: { stroke: "#F59E0B", fill: "#FCD34D", ink: "#92400E" },
  teal: { stroke: "#14B8A6", fill: "#5EEAD4", ink: "#0F766E" },
  violet: { stroke: "#8B5CF6", fill: "#C4B5FD", ink: "#5B21B6" },
};

type Datum = { date: string; value: number };

export default function TrendChart({
  title,
  unit,
  data,
  tone,
  yDomain,
}: {
  title: string;
  unit: string;
  data: Datum[];
  tone: Tone;
  yDomain?: [number, number] | "auto";
}) {
  const c = COLORS[tone];
  const gid = `g-${tone}`;
  return (
    <div className="card card-pad">
      <div className="flex items-baseline justify-between">
        <div>
          <div className="text-xs uppercase tracking-wide font-semibold text-ink-soft">{title}</div>
          <div className="text-lg font-bold" style={{ color: c.ink }}>
            Last 30 days
          </div>
        </div>
        <div className="text-xs text-ink-mute">{unit}</div>
      </div>
      <div className="mt-3" style={{ width: "100%", height: 200 }}>
        <ResponsiveContainer>
          <AreaChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
            <defs>
              <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={c.fill} stopOpacity={0.55} />
                <stop offset="100%" stopColor={c.fill} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#EFECE6" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={(d) => d.slice(5)}
              tick={{ fill: "#8A857F", fontSize: 11 }}
              axisLine={{ stroke: "#EFECE6" }}
              tickLine={false}
              minTickGap={20}
            />
            <YAxis
              tick={{ fill: "#8A857F", fontSize: 11 }}
              axisLine={{ stroke: "#EFECE6" }}
              tickLine={false}
              width={32}
              domain={yDomain as AxisDomain | undefined}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #EFECE6",
                boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
              }}
              labelFormatter={(d) => d as string}
              formatter={(v: number) => [`${v} ${unit}`, title]}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={c.stroke}
              strokeWidth={2.2}
              fill={`url(#${gid})`}
              activeDot={{ r: 4, fill: c.stroke }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
