// Demo data generator: produces a realistic 30-day stretch of wellness entries
// that ramps gently upward to keep the trend lines optimistic and varied.

export type SeedEntry = {
  date: string;
  mood: number;
  sleep_hours: number;
  water_glasses: number;
  exercise_minutes: number;
  note: string | null;
};

const NOTES = [
  "Felt clear-headed after the morning walk.",
  "A bit groggy, but a long shower helped.",
  "Crushed a workout — legs are toast.",
  "Slept well after putting the phone away early.",
  "Stress at work, but the afternoon tea reset me.",
  "Quiet day. Took it easy and that was the right call.",
  "Long stretch outdoors — sunlight made a difference.",
  "Good talk with a friend, mood lifted.",
  "Hydrated properly today and felt it.",
  "Slow morning, productive afternoon.",
  null,
  null,
];

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

export function generateDemoEntries(today = new Date()): SeedEntry[] {
  const out: SeedEntry[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);

    // Gentle upward trend across the month
    const progress = (29 - i) / 29; // 0..1
    const wobble = Math.sin(i * 1.7) * 0.6;

    const mood = clamp(Math.round(5.5 + progress * 2.5 + wobble), 3, 10);
    const sleep = clamp(Number((6.4 + progress * 1.2 + Math.sin(i * 0.9) * 0.6).toFixed(1)), 4.5, 9);
    const water = clamp(Math.round(5 + progress * 3 + Math.cos(i * 1.1) * 1.2), 2, 12);
    const ex = clamp(
      Math.round(15 + progress * 30 + (i % 3 === 0 ? 25 : 0) + Math.sin(i) * 10),
      0,
      90
    );

    out.push({
      date: iso,
      mood,
      sleep_hours: sleep,
      water_glasses: water,
      exercise_minutes: ex,
      note: pick(NOTES, i),
    });
  }
  return out;
}

export const DEMO_EMAIL = "demo@welltrack.app";
