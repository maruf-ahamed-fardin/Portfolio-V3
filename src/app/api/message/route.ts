import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

/**
 * The footer's "Send a message" form posts here.
 * Every message is saved to messages/inbox.jsonl (one JSON object per line).
 * With RESEND_API_KEY and CONTACT_TO set (see .env.example), it is also emailed to Ashek.
 */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// a light brake on floods: five messages per visitor every ten minutes
const WINDOW = 10 * 60 * 1000;
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "The message could not be read." }, { status: 400 });
  }

  // bots fill in the hidden "company" field: tell them it worked and keep nothing
  if (text(body.company, 200)) return Response.json({ ok: true });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) {
    return Response.json({ ok: false, error: "Too many messages in a short time. Please try again in a few minutes." }, { status: 429 });
  }

  const msg = {
    name: text(body.name, 120),
    email: text(body.email, 200),
    services: Array.isArray(body.services)
      ? body.services.filter((s): s is string => typeof s === "string").slice(0, 8).map((s) => s.slice(0, 60))
      : [],
    budget: text(body.budget, 60),
    message: text(body.message, 4000),
    page: text(body.page, 200),
  };

  const errors: Record<string, string> = {};
  if (!msg.name) errors.name = "Please add your name.";
  if (!EMAIL.test(msg.email)) errors.email = "Please check your email address.";
  if (msg.message.length < 10) errors.message = "A sentence or two about the project, please.";
  if (Object.keys(errors).length) return Response.json({ ok: false, errors }, { status: 422 });

  const entry = { ...msg, at: new Date().toISOString() };
  let saved = false;
  let mailed = false;

  try {
    const dir = path.join(process.cwd(), "messages");
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, "inbox.jsonl"), JSON.stringify(entry) + "\n", "utf8");
    saved = true;
  } catch {
    // read-only hosting: rely on email below
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  if (key && to) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
          to: [to],
          reply_to: msg.email,
          subject: `New project message from ${msg.name}`,
          text: [
            `From: ${msg.name} <${msg.email}>`,
            msg.services.length ? `Needs: ${msg.services.join(", ")}` : "",
            msg.budget ? `Budget: ${msg.budget}` : "",
            msg.page ? `Sent from: ${msg.page}` : "",
            "",
            msg.message,
          ].filter((l, i) => l || i > 3).join("\n"),
        }),
      });
      mailed = res.ok;
    } catch {
      // email service unreachable: the saved copy still holds the message
    }
  }

  if (!saved && !mailed) {
    return Response.json({ ok: false, error: "The message could not be delivered right now." }, { status: 503 });
  }
  return Response.json({ ok: true });
}
