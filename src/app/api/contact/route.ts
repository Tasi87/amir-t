// Imports
import { NextResponse } from "next/server";
import { getClientIP, isRateLimited } from "@/lib/rateLimit";
//---------------------------------------

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PER_HOUR = process.env.NODE_ENV === "production" ? 3 : 100;
const HOUR_MS = 60 * 60 * 1000;

function readString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

// POST 2 checks
export async function POST(request: Request) {
  if (isRateLimited(getClientIP(request), MAX_PER_HOUR, HOUR_MS)) {
    return NextResponse.json(
      { message: `Too many requests.` },
      { status: 429 },
    );
  }

  if (!request.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ message: `JSON required.` }, { status: 415 });
  }

  // Load and validate the request body
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: `Invalid JSON.` }, { status: 400 });
  }

  const data = (body ?? {}) as Record<string, unknown>;
  const name = readString(data.name);
  const email = readString(data.email);
  const message = readString(data.message);

  // Honeypot check
  if (readString(data.website) !== "") {
    return NextResponse.json({ ok: true });
  }

  const valid =
    name.length >= 1 &&
    name.length <= 100 &&
    email.length <= 200 &&
    EMAIL_PATTERN.test(email) &&
    message.length >= 10 &&
    message.length <= 2000;

  if (!valid) {
    return NextResponse.json({ message: `Invalid input.` }, { status: 400 });
  }

  // Checking konfig
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL;

  if (!apiKey || !toEmail) {
    console.error(
      "Contact form: RESEND_API_KEY or CONTACT_TO_EMAIL is not set",
    );
    return NextResponse.json(
      { message: `Contact form is not configured.` },
      { status: 500 },
    );
  }

  // Send via HTTP API
  const safeName = name.replace(/[\r\n]+/g, " ");

  let res: Response;
  try {
    res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Portfólio <onboarding@resend.dev>",
        to: [toEmail],
        reply_to: email,
        subject: `Portfólio: nová správa od ${safeName}`,
        text: `Meno: ${safeName}\nE-mail: ${email}\n\n${message}`,
      }),
    });
  } catch {
    return NextResponse.json(
      { message: `Email services unreachable` },
      { status: 502 },
    );
  }

  if (!res.ok) {
    console.error("Resend error:", res.status, await res.text());
    return NextResponse.json(
      { message: `Email could not be sent` },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
