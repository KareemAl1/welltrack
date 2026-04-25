import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase";

export const runtime = "nodejs";

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const url = new URL(req.url);
  const days = clamp(Number(url.searchParams.get("days") ?? 30), 1, 365);

  const since = new Date();
  since.setDate(since.getDate() - (days - 1));
  const sinceIso = since.toISOString().slice(0, 10);

  const sb = getSupabase();
  const { data, error } = await sb
    .from("wellness_entries")
    .select("*")
    .eq("user_id", session.uid)
    .gte("date", sinceIso)
    .order("date", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ entries: data ?? [] });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const body = await req.json();
  const date = (body.date ?? todayISO()) as string;
  const mood = clamp(Number(body.mood ?? 5), 1, 10);
  const sleep_hours = clamp(Number(body.sleep_hours ?? 7), 0, 24);
  const water_glasses = clamp(Number(body.water_glasses ?? 0), 0, 30);
  const exercise_minutes = clamp(Number(body.exercise_minutes ?? 0), 0, 600);
  const note = (body.note ?? "").toString().slice(0, 500) || null;

  const sb = getSupabase();
  // Upsert by (user_id, date) so logging the "same day" twice updates instead of duplicating.
  const { data, error } = await sb
    .from("wellness_entries")
    .upsert(
      {
        user_id: session.uid,
        date,
        mood,
        sleep_hours,
        water_glasses,
        exercise_minutes,
        note,
      },
      { onConflict: "user_id,date" }
    )
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ entry: data });
}
