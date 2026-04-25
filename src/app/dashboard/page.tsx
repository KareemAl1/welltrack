"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import QuickLogForm from "@/components/QuickLogForm";
import StatCard from "@/components/StatCard";
import TodaySummary from "@/components/TodaySummary";
import AIInsightPanel from "@/components/AIInsightPanel";

type Entry = {
  id: string;
  date: string;
  mood: number;
  sleep_hours: number;
  water_glasses: number;
  exercise_minutes: number;
  note: string | null;
};

export default function DashboardPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const r = await fetch("/api/entries?days=30");
    const data = await r.json();
    setEntries(data.entries ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const week = useMemo(() => {
    if (entries.length === 0) return null;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 6);
    const cutoffIso = cutoff.toISOString().slice(0, 10);
    const recent = entries.filter((e) => e.date >= cutoffIso);
    if (recent.length === 0) return null;
    const avg = (k: keyof Entry) =>
      recent.reduce((s, e) => s + Number(e[k] ?? 0), 0) / recent.length;
    const total = (k: keyof Entry) => recent.reduce((s, e) => s + Number(e[k] ?? 0), 0);
    return {
      mood: avg("mood").toFixed(1),
      sleep: avg("sleep_hours").toFixed(1),
      water: avg("water_glasses").toFixed(1),
      exercise: total("exercise_minutes").toFixed(0),
      days: recent.length,
    };
  }, [entries]);

  const todays = useMemo(() => {
    const t = new Date().toISOString().slice(0, 10);
    return entries.find((e) => e.date === t);
  }, [entries]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <TodaySummary entries={entries} />

        <QuickLogForm
          initial={
            todays
              ? {
                  mood: todays.mood,
                  sleep_hours: todays.sleep_hours,
                  water_glasses: todays.water_glasses,
                  exercise_minutes: todays.exercise_minutes,
                  note: todays.note ?? "",
                }
              : undefined
          }
          onSaved={load}
        />

        <div>
          <h2 className="text-sm uppercase tracking-wide font-semibold text-ink-soft mb-3">
            This week {week ? `(${week.days} day${week.days === 1 ? "" : "s"})` : ""}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              label="Avg mood"
              value={loading ? "—" : week ? `${week.mood}/10` : "—"}
              hint="last 7 days"
              tone="rose"
            />
            <StatCard
              label="Avg sleep"
              value={loading ? "—" : week ? `${week.sleep}h` : "—"}
              hint="per night"
              tone="teal"
            />
            <StatCard
              label="Avg water"
              value={loading ? "—" : week ? `${week.water}g` : "—"}
              hint="glasses / day"
              tone="amber"
            />
            <StatCard
              label="Total exercise"
              value={loading ? "—" : week ? `${week.exercise}m` : "—"}
              hint="this week"
              tone="violet"
            />
          </div>
        </div>

        <AIInsightPanel />
      </div>
    </DashboardLayout>
  );
}
