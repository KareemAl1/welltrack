"use client";

import { useState } from "react";

export type QuickLogValues = {
  mood: number;
  sleep_hours: number;
  water_glasses: number;
  exercise_minutes: number;
  note: string;
};

export default function QuickLogForm({
  initial,
  onSaved,
}: {
  initial?: Partial<QuickLogValues>;
  onSaved?: () => void;
}) {
  const [mood, setMood] = useState<number>(initial?.mood ?? 7);
  const [sleep, setSleep] = useState<number>(initial?.sleep_hours ?? 7.5);
  const [water, setWater] = useState<number>(initial?.water_glasses ?? 6);
  const [exercise, setExercise] = useState<number>(initial?.exercise_minutes ?? 20);
  const [note, setNote] = useState<string>(initial?.note ?? "");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    setMsg(null);
    try {
      const r = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mood,
          sleep_hours: sleep,
          water_glasses: water,
          exercise_minutes: exercise,
          note,
        }),
      });
      if (!r.ok) {
        const data = await r.json().catch(() => ({}));
        throw new Error(data.error ?? "Could not save");
      }
      setMsg("Saved.");
      onSaved?.();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="card card-pad">
      <div className="flex items-baseline justify-between flex-wrap gap-2">
        <div>
          <div className="text-xs uppercase tracking-wide font-semibold text-ink-soft">Today</div>
          <h2 className="text-xl font-extrabold">Quick log</h2>
        </div>
        <div className="text-xs text-ink-mute">
          Saving overwrites today's entry — log in seconds and refine later.
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Mood */}
        <div>
          <label className="label">Mood {mood}/10</label>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={mood}
            onChange={(e) => setMood(Number(e.target.value))}
            className="w-full accent-rose"
          />
          <div className="flex justify-between text-[10px] text-ink-mute mt-1">
            <span>rough</span>
            <span>great</span>
          </div>
        </div>

        {/* Sleep */}
        <div>
          <label className="label">Sleep (hours)</label>
          <input
            type="number"
            min={0}
            max={24}
            step={0.25}
            value={sleep}
            onChange={(e) => setSleep(Number(e.target.value))}
            className="input"
          />
        </div>

        {/* Water */}
        <div>
          <label className="label">Water (glasses)</label>
          <input
            type="number"
            min={0}
            max={30}
            step={1}
            value={water}
            onChange={(e) => setWater(Number(e.target.value))}
            className="input"
          />
        </div>

        {/* Exercise */}
        <div>
          <label className="label">Exercise (min)</label>
          <input
            type="number"
            min={0}
            max={600}
            step={5}
            value={exercise}
            onChange={(e) => setExercise(Number(e.target.value))}
            className="input"
          />
        </div>
      </div>

      <div className="mt-4">
        <label className="label">Note (optional)</label>
        <textarea
          className="input"
          rows={2}
          maxLength={500}
          value={note}
          placeholder="Anything worth remembering about today?"
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button className="btn btn-primary" disabled={saving} type="submit">
          {saving ? "Saving…" : "Save today"}
        </button>
        {msg && <span className="text-sm text-teal" style={{ color: "#0F766E" }}>{msg}</span>}
        {err && <span className="text-sm text-rose">{err}</span>}
      </div>
    </form>
  );
}
