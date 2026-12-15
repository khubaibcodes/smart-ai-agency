import { NextResponse } from "next/server";
import { scrapeBusinessSite } from "@/lib/receptionist/scrape";
import { buildReceptionistPrompt } from "@/lib/receptionist/prompt";
import type { ReceptionistVoice } from "@/lib/receptionist/types";

export const runtime = "nodejs";

const RATE_LIMIT = 8;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const hits = new Map<string, { count: number; resetAt: number }>();

function clientIp(request: Request) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function isRateLimited(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now > entry.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many demo builds from this network. Try again shortly." },
        { status: 429 },
      );
    }

    const body = (await request.json()) as {
      url?: string;
      agentName?: string;
      voice?: ReceptionistVoice;
    };

    const profile = await scrapeBusinessSite(body.url || "");
    const agentName = (body.agentName || "Sara").trim().slice(0, 40) || "Sara";
    const voice: ReceptionistVoice = body.voice === "male" ? "male" : "female";
    const systemPrompt = buildReceptionistPrompt(profile, agentName, voice);

    return NextResponse.json({
      profile,
      agentName,
      voice,
      systemPrompt,
      demoOnly: true,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Couldn’t analyze that website.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
