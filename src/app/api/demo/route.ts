import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSupabase } from "@/lib/supabase";
import { buildCookie, signSession } from "@/lib/jwt";
import { DEMO_EMAIL, generateDemoEntries } from "@/lib/demo";

export const runtime = "nodejs";

// Logs the user in as the shared demo user. Idempotently ensures the demo
// account exists and that it has a fresh-looking 30-day backfill of entries.
export async function POST() {
  try {
    const sb = getSupabase();

    // 1. Ensure demo user exists.
    let { data: user } = await sb
      .from("welltrack_users")
      .select("id, email, is_demo")
      .eq("email", DEMO_EMAIL)
      .maybeSingle();

    if (!user) {
      const password_hash = await bcrypt.hash("demo-not-used", 10);
      const insert = await sb
        .from("welltrack_users")
        .insert({ email: DEMO_EMAIL, password_hash, is_demo: true })
        .select("id, email, is_demo")
        .single();
      if (insert.error || !insert.data) {
        return NextResponse.json({ error: "Could not initialise demo." }, { status: 500 });
      }
      user = insert.data;
    }

    // 2. Reseed entries for the last 30 days (delete-then-insert keeps the demo "fresh").
    await sb.from("wellness_entries").delete().eq("user_id", user.id);
    const seed = generateDemoEntries().map((e) => ({ ...e, user_id: user!.id }));
    const { error: seedErr } = await sb.from("wellness_entries").insert(seed);
    if (seedErr) {
      return NextResponse.json({ error: "Could not seed demo data." }, { status: 500 });
    }

    // 3. Sign session.
    const token = await signSession({ uid: user.id, email: user.email, demo: true });
    const res = NextResponse.json({ ok: true });
    res.headers.append("Set-Cookie", buildCookie(token));
    return res;
  } catch {
    return NextResponse.json({ error: "Demo failed to start." }, { status: 500 });
  }
}
