import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSupabase } from "@/lib/supabase";
import { buildCookie, signSession } from "@/lib/jwt";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password || typeof email !== "string" || typeof password !== "string") {
      return NextResponse.json({ error: "Email and password required." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    }
    const sb = getSupabase();
    const normalized = email.trim().toLowerCase();

    const { data: existing } = await sb
      .from("welltrack_users")
      .select("id")
      .eq("email", normalized)
      .maybeSingle();
    if (existing) {
      return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const { data: user, error } = await sb
      .from("welltrack_users")
      .insert({ email: normalized, password_hash, is_demo: false })
      .select("id, email")
      .single();

    if (error || !user) {
      return NextResponse.json({ error: "Could not create account." }, { status: 500 });
    }

    const token = await signSession({ uid: user.id, email: user.email });
    const res = NextResponse.json({ ok: true, user: { id: user.id, email: user.email } });
    res.headers.append("Set-Cookie", buildCookie(token));
    return res;
  } catch (e) {
    return NextResponse.json({ error: "Signup failed." }, { status: 500 });
  }
}
