"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SignupPage() {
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
      const r = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!r.ok) {
        const data = await r.json().catch(() => ({}));
        throw new Error(data.error ?? "Signup failed");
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
        <h1 className="mt-3 text-2xl font-extrabold">Create your account</h1>
        <p className="text-sm text-ink-soft mt-1">Two minutes a day, gentle insights forever.</p>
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
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
            <div className="text-xs text-ink-mute mt-1">At least 6 characters.</div>
          </div>
          {err && <div className="text-sm text-rose">{err}</div>}
          <button className="btn btn-primary w-full" disabled={loading}>
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>
        <div className="mt-4 text-sm text-ink-soft">
          Already have an account?{" "}
          <Link href="/login" className="text-rose font-semibold">
            Log in
          </Link>
        </div>
      </div>
    </main>
  );
}
