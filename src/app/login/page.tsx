"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!r.ok) {
        const data = await r.json().catch(() => ({}));
        throw new Error(data.error ?? "Login failed");
      }
      router.push("/dashboard");
    } catch (e: any) {
      setErr(e.message);
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen grid place-items-center px-6 relative overflow-hidden">
      <div className="hero-halo" />
      <div className="card card-pad relative z-10 w-full max-w-md" style={{ padding: 28 }}>
        <Link href="/" className="text-sm text-ink-mute hover:text-ink">← Back</Link>
        <h1 className="mt-3 text-2xl font-extrabold">Welcome back</h1>
        <p className="text-sm text-ink-soft mt-1">Log in to see your trends.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="label">Email</label>
            <input
              className="input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              className="input"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          {err && <div className="text-sm text-rose">{err}</div>}
          <button className="btn btn-primary w-full" disabled={loading}>
            {loading ? "Logging in…" : "Log in"}
          </button>
        </form>
        <div className="mt-4 text-sm text-ink-soft">
          New here?{" "}
          <Link href="/signup" className="text-rose font-semibold">
            Create an account
          </Link>
        </div>
      </div>
    </main>
  );
}
