type Entry = {
  date: string;
  mood: number;
  sleep_hours: number;
  water_glasses: number;
  exercise_minutes: number;
  note: string | null;
};

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function TodaySummary({ entries }: { entries: Entry[] }) {
  const today = todayISO();
  const todays = entries.find((e) => e.date === today);
  const streak = computeStreak(entries);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 5) return "Late night";
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  })();

  return (
    <div className="card card-pad" style={{
      background: "linear-gradient(135deg, #FFFDFB 0%, var(--rose-wash) 130%)",
    }}>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="text-sm text-ink-soft">{greeting}</div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mt-1">
            {todays
              ? "Today is logged. Nice."
              : "Take 10 seconds and log today."}
          </h1>
          <p className="text-sm text-ink-soft mt-2 max-w-xl">
            {streak > 1
              ? `You're on a ${streak}-day streak — keep the rhythm gentle.`
              : "Small, consistent check-ins are how the patterns surface. There's no streak to keep — just a soft routine."}
          </p>
        </div>
        {todays && (
          <div className="grid grid-cols-2 gap-2">
            <Pill label="Mood" value={`${todays.mood}/10`} bg="var(--rose-wash)" color="var(--rose)" />
            <Pill label="Sleep" value={`${todays.sleep_hours}h`} bg="var(--teal-wash)" color="#0F766E" />
            <Pill label="Water" value={`${todays.water_glasses}g`} bg="var(--amber-wash)" color="#92400E" />
            <Pill label="Exercise" value={`${todays.exercise_minutes}m`} bg="var(--violet-wash)" color="#5B21B6" />
          </div>
        )}
      </div>
    </div>
  );
}

function Pill({ label, value, bg, color }: { label: string; value: string; bg: string; color: string }) {
  return (
    <div className="rounded-2xl px-3 py-2" style={{ background: bg }}>
      <div className="text-[10px] uppercase tracking-wide font-semibold" style={{ color }}>
        {label}
      </div>
      <div className="font-bold" style={{ color }}>
        {value}
      </div>
    </div>
  );
}

function computeStreak(entries: Entry[]): number {
  const set = new Set(entries.map((e) => e.date));
  let count = 0;
  const d = new Date();
  while (set.has(d.toISOString().slice(0, 10))) {
    count++;
    d.setDate(d.getDate() - 1);
  }
  return count;
}
