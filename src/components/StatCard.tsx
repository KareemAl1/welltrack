type Tone = "rose" | "amber" | "teal" | "violet";

const TONES: Record<Tone, { wash: string; ink: string; dot: string }> = {
  rose: { wash: "var(--rose-wash)", ink: "var(--rose)", dot: "#FDA4AF" },
  amber: { wash: "var(--amber-wash)", ink: "#92400E", dot: "#FCD34D" },
  teal: { wash: "var(--teal-wash)", ink: "#0F766E", dot: "#5EEAD4" },
  violet: { wash: "var(--violet-wash)", ink: "#5B21B6", dot: "#C4B5FD" },
};

export default function StatCard({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint?: string;
  tone: Tone;
}) {
  const t = TONES[tone];
  return (
    <div className="card card-pad">
      <div className="flex items-center gap-3">
        <div
          className="h-10 w-10 rounded-2xl grid place-items-center"
          style={{ background: t.wash }}
        >
          <span className="h-3 w-3 rounded-full" style={{ background: t.dot }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs uppercase tracking-wide font-semibold text-ink-soft">{label}</div>
          <div className="text-2xl font-extrabold" style={{ color: t.ink }}>
            {value}
          </div>
          {hint && <div className="text-xs text-ink-mute mt-0.5">{hint}</div>}
        </div>
      </div>
    </div>
  );
}
