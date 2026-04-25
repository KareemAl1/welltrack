"use client";

import { useState } from "react";

export type ListEntry = {
  id: string;
  date: string;
  mood: number;
  sleep_hours: number;
  water_glasses: number;
  exercise_minutes: number;
  note: string | null;
};

export default function EntryList({
  entries,
  onChanged,
}: {
  entries: ListEntry[];
  onChanged: () => void;
}) {
  const [editing, setEditing] = useState<string | null>(null);

  if (entries.length === 0) {
    return (
      <div className="card card-pad text-center text-ink-soft">
        No entries yet. Use the quick-log form on your dashboard to add today.
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <ul>
        {entries.map((e, i) => (
          <li
            key={e.id}
            className={`px-5 py-4 ${i !== 0 ? "border-t border-line" : ""}`}
          >
            {editing === e.id ? (
              <EditRow
                entry={e}
                onCancel={() => setEditing(null)}
                onSaved={() => {
                  setEditing(null);
                  onChanged();
                }}
              />
            ) : (
              <ViewRow
                entry={e}
                onEdit={() => setEditing(e.id)}
                onDeleted={onChanged}
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ViewRow({
  entry,
  onEdit,
  onDeleted,
}: {
  entry: ListEntry;
  onEdit: () => void;
  onDeleted: () => void;
}) {
  const [busy, setBusy] = useState(false);

  async function del() {
    if (!confirm(`Delete entry for ${entry.date}?`)) return;
    setBusy(true);
    const r = await fetch(`/api/entries/${entry.id}`, { method: "DELETE" });
    setBusy(false);
    if (r.ok) onDeleted();
  }

  return (
    <div className="flex items-center gap-4 flex-wrap">
      <div className="w-24 shrink-0">
        <div className="text-xs uppercase tracking-wide text-ink-mute font-semibold">
          {prettyDate(entry.date)}
        </div>
        <div className="font-extrabold text-lg">{entry.date.slice(5)}</div>
      </div>
      <div className="flex-1 min-w-[220px] grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
        <Stat label="Mood" value={`${entry.mood}/10`} color="var(--rose)" />
        <Stat label="Sleep" value={`${entry.sleep_hours}h`} color="#0F766E" />
        <Stat label="Water" value={`${entry.water_glasses}g`} color="#92400E" />
        <Stat label="Exercise" value={`${entry.exercise_minutes}m`} color="#5B21B6" />
      </div>
      <div className="flex items-center gap-2">
        <button onClick={onEdit} className="btn btn-ghost" style={{ height: 34 }}>
          Edit
        </button>
        <button onClick={del} disabled={busy} className="btn btn-soft" style={{ height: 34 }}>
          {busy ? "…" : "Delete"}
        </button>
      </div>
      {entry.note && (
        <div className="basis-full text-sm text-ink-soft pl-24 italic">"{entry.note}"</div>
      )}
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wide text-ink-mute font-semibold">{label}</div>
      <div className="font-bold" style={{ color }}>
        {value}
      </div>
    </div>
  );
}

function EditRow({
  entry,
  onCancel,
  onSaved,
}: {
  entry: ListEntry;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [mood, setMood] = useState(entry.mood);
  const [sleep, setSleep] = useState(entry.sleep_hours);
  const [water, setWater] = useState(entry.water_glasses);
  const [ex, setEx] = useState(entry.exercise_minutes);
  const [note, setNote] = useState(entry.note ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    setErr(null);
    const r = await fetch(`/api/entries/${entry.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mood,
        sleep_hours: sleep,
        water_glasses: water,
        exercise_minutes: ex,
        note,
      }),
    });
    setBusy(false);
    if (!r.ok) {
      const data = await r.json().catch(() => ({}));
      setErr(data.error ?? "Could not save");
      return;
    }
    onSaved();
  }

  return (
    <div className="space-y-3">
      <div className="text-xs uppercase tracking-wide text-ink-mute font-semibold">
        Editing {entry.date}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <NumField label="Mood (1-10)" v={mood} setV={setMood} min={1} max={10} step={1} />
        <NumField label="Sleep (h)" v={sleep} setV={setSleep} min={0} max={24} step={0.25} />
        <NumField label="Water (g)" v={water} setV={setWater} min={0} max={30} step={1} />
        <NumField label="Exercise (m)" v={ex} setV={setEx} min={0} max={600} step={5} />
      </div>
      <textarea
        className="input"
        rows={2}
        value={note}
        maxLength={500}
        onChange={(e) => setNote(e.target.value)}
      />
      {err && <div className="text-sm text-rose">{err}</div>}
      <div className="flex gap-2">
        <button onClick={save} disabled={busy} className="btn btn-primary">
          {busy ? "Saving…" : "Save"}
        </button>
        <button onClick={onCancel} className="btn btn-ghost">
          Cancel
        </button>
      </div>
    </div>
  );
}

function NumField({
  label,
  v,
  setV,
  min,
  max,
  step,
}: {
  label: string;
  v: number;
  setV: (n: number) => void;
  min: number;
  max: number;
  step: number;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      <input
        className="input"
        type="number"
        min={min}
        max={max}
        step={step}
        value={v}
        onChange={(e) => setV(Number(e.target.value))}
      />
    </div>
  );
}

function prettyDate(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, { weekday: "short" });
}
