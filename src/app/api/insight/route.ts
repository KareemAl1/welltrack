import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getSession } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase";

export const runtime = "nodejs";
// Allow longer streaming windows on Vercel.
export const maxDuration = 60;

function summarize(entries: any[]) {
  if (entries.length === 0) return null;
  const avg = (k: string) =>
    Number((entries.reduce((s, e) => s + Number(e[k] ?? 0), 0) / entries.length).toFixed(2));
  return {
    days: entries.length,
    avg_mood: avg("mood"),
    avg_sleep: avg("sleep_hours"),
    avg_water: avg("water_glasses"),
    avg_exercise: avg("exercise_minutes"),
    total_exercise: entries.reduce((s, e) => s + Number(e.exercise_minutes ?? 0), 0),
  };
}

export async function POST() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY is not set." }, { status: 500 });
  }

  const sb = getSupabase();
  const since = new Date();
  since.setDate(since.getDate() - 6);
  const { data: rows, error } = await sb
    .from("wellness_entries")
    .select("*")
    .eq("user_id", session.uid)
    .gte("date", since.toISOString().slice(0, 10))
    .order("date", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const summary = summarize(rows ?? []);
  if (!summary) {
    return NextResponse.json(
      { error: "Log a few days of entries first — there's nothing for me to reflect on yet." },
      { status: 400 }
    );
  }

  const client = new Anthropic({ apiKey });

  const userMsg = [
    "Here is a user's wellness data for the last week.",
    `Days logged: ${summary.days}`,
    `Average mood (1-10): ${summary.avg_mood}`,
    `Average sleep (hours): ${summary.avg_sleep}`,
    `Average water (glasses): ${summary.avg_water}`,
    `Average exercise (minutes/day): ${summary.avg_exercise}`,
    `Total exercise this week (minutes): ${summary.total_exercise}`,
    "",
    "Daily entries:",
    ...((rows ?? []).map(
      (e) =>
        `- ${e.date}: mood ${e.mood}, sleep ${e.sleep_hours}h, water ${e.water_glasses} glasses, exercise ${e.exercise_minutes}min${e.note ? ` — note: "${e.note}"` : ""}`
    )),
    "",
    "Write a short weekly wellness summary for this person. Tone: warm, encouraging, specific to the numbers above. 3 short paragraphs max. Highlight one bright spot, one gentle nudge, and one small concrete suggestion for next week. Avoid medical advice. Address them as 'you'.",
  ].join("\n");

  // Stream Claude's response back to the browser as plain text chunks.
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const resp = client.messages.stream({
          model: "claude-sonnet-4-6",
          max_tokens: 600,
          system:
            "You are WellTrack's wellness companion. Be warm, gentle, specific, and concise. Never give medical advice. Never invent numbers — only use the data provided.",
          messages: [{ role: "user", content: userMsg }],
        });

        resp.on("text", (text) => {
          controller.enqueue(encoder.encode(text));
        });
        resp.on("error", (err) => {
          controller.enqueue(encoder.encode(`\n[stream error: ${String(err)}]`));
          controller.close();
        });
        resp.on("end", () => controller.close());
        await resp.finalMessage();
      } catch (e) {
        controller.enqueue(encoder.encode(`\n[error generating insight: ${String(e)}]`));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
