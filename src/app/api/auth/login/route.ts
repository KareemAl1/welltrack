import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSupabase } from "@/lib/supabase";
import { buildCookie, signSession } from "@/lib/jwt";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required." }, { status: 400 });
    }
    const sb = getSupabase();
    const normalized = String(email).trim().toLowerCase();

    const { data: user } = await sb
      .from("welltrack_users")
      .select("id, email, password_hash, is_demo")
      .eq("email", normalized)
      .maybeSingle();

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const token = await signSession({ uid: user.id, email: user.email, demo: user.is_demo });
    const res = NextResponse.json({ ok: true, user: { id: user.id, email: user.email } });
    res.headers.append("Set-Cookie", buildCookie(token));
    return res;
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
