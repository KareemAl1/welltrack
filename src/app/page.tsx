"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import LandingMockup from "@/components/LandingMockup";

export default function LandingPage() {
  const router = useRouter();
  const [demoLoading, setDemoLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function startDemo() {
    setDemoLoading(true);
    setErr(null);
    try {
      const r = await fetch("/api/demo", { method: "POST" });
      if (!r.ok) throw new Error((await r.json()).error ?? "Could not start demo");
      router.push("/dashboard");
    } catch (e: any) {
      setErr(e.message ?? "Could not start demo");
      setDemoLoading(false);
    }
  }

  return (
    <main className="relative overflow-hidden">
      <div className="hero-halo" />

      {/* Top nav */}
      <nav className="relative z-10 max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-2xl bg-rose-wash grid place-items-center">
            <span className="text-rose font-bold">W</span>
          </div>
          <span className="font-bold text-lg">WellTrack</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="btn btn-ghost">Log in</Link>
          <Link href="/signup" className="btn btn-primary">Create account</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pt-10 pb-16 text-center">
        <span className="chip mx-auto" style={{ background: "var(--rose-wash)", color: "var(--rose)" }}>
          calm tracking, no clutter
        </span>
        <h1 className="mt-4 text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.05]">
          Your wellness, <span className="text-rose">clearly.</span>
        </h1>
        <p className="mt-5 max-w-2xl mx-auto text-lg text-ink-soft leading-relaxed">
          Track mood, sleep, water and exercise in seconds. WellTrack turns your daily check-ins
          into gentle charts and a warm, AI-written weekly insight from Claude — so the patterns
          worth noticing actually surface.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/signup" className="btn btn-primary">Create account</Link>
          <button
            onClick={startDemo}
            disabled={demoLoading}
            className="btn btn-soft"
          >
            {demoLoading ? "Loading demo…" : "Try Demo"}
          </button>
          <Link href="/login" className="btn btn-ghost">Log in</Link>
        </div>
        {err && <div className="mt-4 text-sm text-rose">{err}</div>}
        <div className="mt-3 text-xs text-ink-mute">
          Demo mode signs you in instantly with 30 days of pre-seeded data — no signup needed.
        </div>
      </section>

      {/* Mockup */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pb-20">
        <LandingMockup />
      </section>

      {/* Feature trio */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pb-24 grid md:grid-cols-3 gap-4">
        {[
          {
            tint: "var(--rose-wash)",
            color: "var(--rose)",
            title: "Two-tap daily log",
            body: "Mood, sleep, water, exercise, and an optional note. Built so you'll actually do it.",
          },
          {
            tint: "var(--teal-wash)",
            color: "#0F766E",
            title: "Trends, not noise",
            body: "Pastel charts over the last 30 days that highlight direction without judgement.",
          },
          {
            tint: "var(--violet-wash)",
            color: "#5B21B6",
            title: "Weekly AI reflection",
            body: "A short, warm summary written by Claude based only on the days you've logged.",
          },
        ].map((f) => (
          <div key={f.title} className="card card-pad">
            <div className="h-9 w-9 rounded-2xl mb-3" style={{ background: f.tint }} />
            <div className="font-bold" style={{ color: f.color }}>{f.title}</div>
            <p className="text-sm text-ink-soft mt-1 leading-relaxed">{f.body}</p>
          </div>
        ))}
      </section>

      <footer className="relative z-10 max-w-6xl mx-auto px-6 pb-10 text-center text-sm text-ink-mute">
        Built to demonstrate full-stack health data visualization and AI integration.
      </footer>
    </main>
  );
}
