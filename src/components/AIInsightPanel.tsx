"use client";

import { useState } from "react";

export default function AIInsightPanel() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setErr(null);
    setText("");
    try {
      const resp = await fetch("/api/insight", { method: "POST" });
      if (!resp.ok || !resp.body) {
        const data = await resp.json().catch(() => ({}));
        throw new Error(data.error ?? "Could not generate insight.");
      }
      const reader = resp.body.getReader();
      const dec = new TextDecoder();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        setText((t) => t + dec.decode(value, { stream: true }));
      }
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card card-pad">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="chip"
              style={{ background: "var(--violet-wash)", color: "#5B21B6" }}
            >
              AI insight
            </span>
            <span className="text-xs text-ink-mute">streamed from Claude</span>
          </div>
          <h2 className="text-xl font-extrabold mt-2">Your week, reflected back</h2>
          <p className="text-sm text-ink-soft mt-1 max-w-prose">
            A short, warm summary based only on the days you've logged this week. One bright spot,
            one gentle nudge, one small suggestion.
          </p>
        </div>
        <button onClick={generate} disabled={loading} className="btn btn-primary">
          {loading ? "Reflecting…" : text ? "Re-generate" : "Generate weekly insight"}
        </button>
      </div>

      {err && <div className="mt-4 text-sm text-rose">{err}</div>}

      {(loading || text) && (
        <div
          className="mt-5 rounded-2xl p-5 leading-relaxed text-[15px] whitespace-pre-wrap"
          style={{
            background:
              "linear-gradient(140deg, var(--rose-wash) 0%, var(--amber-wash) 60%, var(--teal-wash) 100%)",
            color: "var(--ink)",
          }}
        >
          {text || "…"}
          {loading && <span className="inline-block w-2 h-4 align-middle ml-1 bg-rose animate-pulse" />}
        </div>
      )}
    </div>
  );
}
