import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase";

export const runtime = "nodejs";

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

export async function PATCH(req: NextRequest, ctx: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const { id } = ctx.params;

  const body = await req.json();
  const patch: Record<string, unknown> = {};
  if (body.mood != null) patch.mood = clamp(Number(body.mood), 1, 10);
  if (body.sleep_hours != null) patch.sleep_hours = clamp(Number(body.sleep_hours), 0, 24);
  if (body.water_glasses != null) patch.water_glasses = clamp(Number(body.water_glasses), 0, 30);
  if (body.exercise_minutes != null)
    patch.exercise_minutes = clamp(Number(body.exercise_minutes), 0, 600);
  if (body.note !== undefined) patch.note = body.note ? String(body.note).slice(0, 500) : null;

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  const sb = getSupabase();
  const { data, error } = await sb
    .from("wellness_entries")
    .update(patch)
    .eq("id", id)
    .eq("user_id", session.uid)
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ entry: data });
}

export async function DELETE(_req: NextRequest, ctx: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const { id } = ctx.params;

  const sb = getSupabase();
  const { error } = await sb.from("wellness_entries").delete().eq("id", id).eq("user_id", session.uid);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
