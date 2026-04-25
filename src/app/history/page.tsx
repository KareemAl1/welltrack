"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import EntryList, { ListEntry } from "@/components/EntryList";

export default function HistoryPage() {
  const [entries, setEntries] = useState<ListEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const r = await fetch("/api/entries?days=30");
    const d = await r.json();
    // newest first
    const sorted = (d.entries ?? []).slice().sort((a: ListEntry, b: ListEntry) =>
      a.date < b.date ? 1 : -1
    );
    setEntries(sorted);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">History</h1>
          <p className="text-sm text-ink-soft mt-1">
            Your most recent 30 entries. Edit a row to refine, or delete one to remove it.
          </p>
        </div>
        {loading ? (
          <div className="card card-pad text-ink-mute">Loading…</div>
        ) : (
          <EntryList entries={entries} onChanged={load} />
        )}
      </div>
    </DashboardLayout>
  );
}
