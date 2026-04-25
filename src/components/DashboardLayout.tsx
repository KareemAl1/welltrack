"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Me = { id: string; email: string; demo: boolean } | null;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = useState<Me>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (!alive) return;
        if (!data.user) {
          router.replace("/login");
          return;
        }
        setMe(data.user);
        setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, [router]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
  }

  if (!loaded) {
    return (
      <main className="min-h-screen grid place-items-center text-ink-mute">
        <div className="card card-pad">Loading…</div>
      </main>
    );
  }

  const tabs = [
    { href: "/dashboard", label: "Today" },
    { href: "/trends", label: "Trends" },
    { href: "/history", label: "History" },
  ];

  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-20 backdrop-blur bg-[rgba(250,250,248,0.85)] border-b border-line">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-2xl bg-rose-wash grid place-items-center">
                <span className="text-rose font-bold">W</span>
              </div>
              <span className="font-bold">WellTrack</span>
            </Link>
            <nav className="ml-4 flex items-center gap-1">
              {tabs.map((t) => {
                const active = pathname === t.href;
                return (
                  <Link
                    key={t.href}
                    href={t.href}
                    className={`px-3 py-1.5 rounded-full text-sm font-semibold transition ${
                      active
                        ? "bg-rose-wash text-rose"
                        : "text-ink-soft hover:bg-[#FFF8F8] hover:text-ink"
                    }`}
                  >
                    {t.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            {me?.demo && (
              <span className="chip" style={{ background: "var(--amber-wash)", color: "#92400E" }}>
                demo mode
              </span>
            )}
            <span className="text-ink-mute hidden sm:inline">{me?.email}</span>
            <button onClick={logout} className="btn btn-ghost" style={{ height: 34 }}>
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">{children}</div>
    </main>
  );
}
