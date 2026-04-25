"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import TrendChart from "@/components/TrendChart";

type Entry = {
  id: string;
  date: string;
  mood: number;
  sleep_hours: number;
  water_glasses: number;
  exercise_minutes: number;
  note: string | null;
};

function fillMissingDays(entries: Entry[], days = 30): Entry[] {
  const map = new Map(entries.map((e) => [e.date, e]));
  const out: Entry[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    out.push(
      map.get(iso) ?? {
        id: `placeholder-${iso}`,
        date: iso,
        mood: 0,
        sleep_hours: 0,
        water_glasses: 0,
        exercise_minutes: 0,
        note: null,
      }
    );
  }
  return out;
}

export default function TrendsPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/entries?days=30")
      .then((r) => r.json())
      .then((d) => {
        setEntries(d.entries ?? []);
        setLoading(false);
      });
  }, []);

  const filled = useMemo(() => fillMissingDays(entries, 30), [entries]);

  const series = useMemo(
    () => ({
      mood: filled.map((e) => ({ date: e.date, value: e.mood })),
      sleep: filled.map((e) => ({ date: e.date, value: e.sleep_hours })),
      water: filled.map((e) => ({ date: e.date, value: e.water_glasses })),
      exercise: filled.map((e) => ({ date: e.date, value: e.exercise_minutes })),
    }),
    [filled]
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Trends</h1>
          <p className="text-sm text-ink-soft mt-1">
            The last 30 days, day by day. Empty days show as zero — log a few in a row to see the
            shapes settle in.
          </p>
        </div>

        {loading ? (
          <div className="card card-pad text-ink-mute">Loading charts…</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            <TrendChart title="Mood" unit="/ 10" data={series.mood} tone="rose" yDomain={[0, 10]} />
            <TrendChart title="Sleep" unit="hours" data={series.sleep} tone="teal" yDomain={[0, 12]} />
            <TrendChart title="Water" unit="glasses" data={series.water} tone="amber" />
            <TrendChart title="Exercise" unit="minutes" data={series.exercise} tone="violet" />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
