import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { buildCourseContext, systemPrompt } from "@/lib/chat-context";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const MAX_TURNS = 12;
const MAX_CHARS = 2000;

/* A light per-user cap so one tab cannot burn the free quota. */
const RATE_LIMIT = 30;
const WINDOW_MS = 10 * 60 * 1000;
const hits = new Map<number, number[]>();

function rateLimited(userId: number) {
  const now = Date.now();
  const recent = (hits.get(userId) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(userId, recent);
  return recent.length > RATE_LIMIT;
}

type Msg = { role: "user" | "model"; text: string };

export async function POST(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "The assistant is not configured yet. An administrator needs to add GEMINI_API_KEY." },
      { status: 503 }
    );
  }

  if (rateLimited(user.id)) {
    return NextResponse.json(
      { error: "You've sent a lot of questions in a short time. Please wait a few minutes." },
      { status: 429 }
    );
  }

  let body: { messages?: Msg[]; unit?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }

  const history = (body.messages ?? [])
    .filter((m) => m && typeof m.text === "string" && m.text.trim())
    .slice(-MAX_TURNS)
    .map((m) => ({
      role: m.role === "model" ? "model" : "user",
      parts: [{ text: m.text.slice(0, MAX_CHARS) }],
    }));

  if (!history.length) return NextResponse.json({ error: "Nothing to answer." }, { status: 400 });

  const pageHint = body.unit
    ? `The student is currently viewing ${body.unit}. If their question is vague, assume it is about that unit.`
    : "";

  let context: string;
  try {
    context = await buildCourseContext();
  } catch {
    return NextResponse.json({ error: "Could not load the course material." }, { status: 500 });
  }

  const base = process.env.GEMINI_API_BASE || "https://generativelanguage.googleapis.com/v1beta";
  const endpoint = `${base}/models/${MODEL}:streamGenerateContent?alt=sse`;

  let upstream: Response;
  try {
    upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt(context, pageHint) }] },
        contents: history,
        generationConfig: { temperature: 0.3, maxOutputTokens: 800 },
        safetySettings: [],
      }),
    });
  } catch {
    return NextResponse.json({ error: "Could not reach the AI service." }, { status: 502 });
  }

  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => "");
    let message = "The AI service rejected the request.";
    try {
      const parsed = JSON.parse(detail);
      if (parsed?.error?.message) message = parsed.error.message;
    } catch {
      /* keep the generic message */
    }
    return NextResponse.json({ error: message }, { status: upstream.status });
  }

  /* Re-emit Gemini's SSE as a plain text stream the browser can read directly. */
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  const reader = upstream.body.getReader();

  const stream = new ReadableStream({
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) {
        controller.close();
        return;
      }
      for (const line of decoder.decode(value, { stream: true }).split("\n")) {
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        try {
          const json = JSON.parse(payload);
          const text = json?.candidates?.[0]?.content?.parts?.map((p: any) => p.text ?? "").join("") ?? "";
          if (text) controller.enqueue(encoder.encode(text));
        } catch {
          /* partial chunk - the next read completes it */
        }
      }
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}
