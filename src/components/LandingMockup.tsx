// A static, decorative SVG-driven preview of the dashboard for the landing page.
// Pure React, no client interactivity required.
export default function LandingMockup() {
  // Sample 14-day pastel curves for the preview card.
  const days = Array.from({ length: 14 }, (_, i) => i);
  const mood = [6, 6, 7, 6, 7, 8, 7, 8, 8, 7, 8, 9, 8, 9];
  const sleep = [6.5, 7, 6.8, 7.4, 7.1, 7.6, 7.2, 7.8, 7.5, 7.1, 7.9, 8.0, 7.7, 8.1];

  function path(values: number[], min: number, max: number, w: number, h: number) {
    const stepX = w / (values.length - 1);
    return values
      .map((v, i) => {
        const x = i * stepX;
        const y = h - ((v - min) / (max - min)) * h;
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }

  return (
    <div className="relative mx-auto max-w-5xl">
      <div className="card card-pad" style={{ padding: 28 }}>
        {/* Mock top bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-2xl bg-rose-wash grid place-items-center">
              <span className="text-rose font-bold">W</span>
            </div>
            <div>
              <div className="text-sm text-ink-soft">Saturday morning</div>
              <div className="font-semibold">Hey, you’re on a 6-day streak</div>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <span className="chip" style={{ background: "var(--rose-wash)", color: "var(--rose)" }}>
              Mood 8.1
            </span>
            <span className="chip" style={{ background: "var(--teal-wash)", color: "#0F766E" }}>
              Sleep 7.6h
            </span>
            <span className="chip" style={{ background: "var(--amber-wash)", color: "#92400E" }}>
              Water 7g
            </span>
            <span className="chip" style={{ background: "var(--violet-wash)", color: "#5B21B6" }}>
              Exercise 38m
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Big curve preview */}
          <div className="md:col-span-2 card card-pad" style={{ background: "#FFFDFB" }}>
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-xs uppercase tracking-wide text-ink-soft font-semibold">
                  Last 14 days
                </div>
                <div className="text-lg font-bold mt-1">Mood &amp; sleep</div>
              </div>
            </div>
            <svg viewBox="0 0 600 180" className="w-full h-44 mt-2">
              <defs>
                <linearGradient id="moodFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#FDA4AF" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#FDA4AF" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="sleepFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#5EEAD4" stopOpacity="0.30" />
                  <stop offset="100%" stopColor="#5EEAD4" stopOpacity="0" />
                </linearGradient>
              </defs>
              <g>
                <path
                  d={`${path(mood, 4, 10, 600, 160)} L600,180 L0,180 Z`}
                  fill="url(#moodFill)"
                />
                <path d={path(mood, 4, 10, 600, 160)} fill="none" stroke="#F43F5E" strokeWidth="2.5" />
                <path
                  d={`${path(sleep, 5, 9, 600, 160)} L600,180 L0,180 Z`}
                  fill="url(#sleepFill)"
                />
                <path d={path(sleep, 5, 9, 600, 160)} fill="none" stroke="#14B8A6" strokeWidth="2.5" />
              </g>
              {days.map((d) => (
                <circle
                  key={d}
                  cx={(600 / (mood.length - 1)) * d}
                  cy={160 - ((mood[d] - 4) / 6) * 160}
                  r={3}
                  fill="#F43F5E"
                />
              ))}
            </svg>
          </div>

          {/* Today summary */}
          <div className="card card-pad" style={{ background: "#FFFDFB" }}>
            <div className="text-xs uppercase tracking-wide text-ink-soft font-semibold">Today</div>
            <div className="mt-2 text-lg font-bold">A gentle, steady week.</div>
            <p className="text-sm text-ink-soft mt-2 leading-relaxed">
              Your mood lifted 12% since last Sunday, and sleep is the most consistent it’s been all
              month. Consider a short walk after lunch — exercise tends to follow the days you log a
              note.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="chip" style={{ background: "var(--rose-wash)", color: "var(--rose)" }}>
                bright spot
              </span>
              <span className="chip" style={{ background: "var(--violet-wash)", color: "#5B21B6" }}>
                gentle nudge
              </span>
            </div>
          </div>
        </div>

        {/* Bottom mini stat strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
          {[
            { label: "Avg mood", value: "8.1", tint: "rose-wash", color: "var(--rose)" },
            { label: "Avg sleep", value: "7.6h", tint: "teal-wash", color: "#0F766E" },
            { label: "Avg water", value: "7g", tint: "amber-wash", color: "#92400E" },
            { label: "Exercise", value: "182m", tint: "violet-wash", color: "#5B21B6" },
          ].map((s) => (
            <div key={s.label} className="card card-pad flex items-center gap-3" style={{ padding: 14 }}>
              <div
                className="h-9 w-9 rounded-2xl"
                style={{ background: `var(--${s.tint})` }}
              />
              <div>
                <div className="text-xs text-ink-soft font-medium">{s.label}</div>
                <div className="text-lg font-bold" style={{ color: s.color }}>
                  {s.value}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
