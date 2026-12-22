import { isStaging } from "@/lib/sara-deployment";
import { callWorker } from "@/lib/sara-worker";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse, after } from "next/server";
import { validateContactPayload } from "@/lib/validation/contact";

/** Requests allowed per IP inside the window. */
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;

/**
 * In-memory rate limiter.
 *
 * Caveat worth knowing: on serverless this is per-instance and resets on cold
 * start, so it throttles a naive flood but is not a hard guarantee. A real
 * limit needs shared state (Upstash/Redis or Vercel KV). This is the cheap 80%
 * — previously the endpoint had nothing at all.
 */
const hits = new Map<string, { count: number; resetAt: number }>();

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

/** Drop expired entries so the map can't grow without bound on a warm instance. */
function sweep() {
  const now = Date.now();
  for (const [ip, entry] of hits) {
    if (now > entry.resetAt) hits.delete(ip);
  }
}

function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

  if (!url || !key) return null;
  return createClient(url, key);
}

export async function POST(request: Request) {
  if (isStaging()) return NextResponse.json({error:"Contact submissions are disabled in staging."},{status:503});
  try {
    if (!request.headers.get("content-type")?.startsWith("application/json") || request.headers.get("sec-fetch-site")==="cross-site")
      return NextResponse.json({error:"Invalid submission."},{status:403});
    if (Number(request.headers.get("content-length"))>32000)
      return NextResponse.json({error:"Message too long."},{status:413});
    const body = await request.json().catch(()=>null);

    // Honeypot: a field hidden from humans via CSS and marked aria-hidden.
    // Anything that fills it is automated. Return 200 so the bot logs a
    // success and doesn't retry with a different strategy.
    if (typeof body?.website === "string" && body.website.trim() !== "") {
      return NextResponse.json({ success: true });
    }

    sweep();
    if (isRateLimited(clientIp(request))) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again shortly, or email us directly." },
        { status: 429 },
      );
    }

    const validation = validateContactPayload(body);

    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { data } = validation;
    const bucket=createHash("sha256").update(clientIp(request)+":"+Math.floor(Date.now()/RATE_WINDOW_MS)).digest("hex");
    // The optional archive must never delay or prevent the owner notification.
    after(async () => {
      try {
        const supabase = getSupabaseAdmin();
        if (!supabase) return;
        const {error}=await supabase.from("contact_submissions").insert({
          first_name:data.firstName,last_name:data.lastName,email:data.email,
          company:data.company||null,service:data.service,budget:data.budget||null,message:data.message,
        }).abortSignal(AbortSignal.timeout(5000));
        if(error) console.error("Contact archive unavailable",error.code);
      } catch {
        console.error("Contact archive unavailable");
      }
    });
    const queued=await callWorker({action:"inquiry",bucket,contact:data});
    if(queued!==200){
      console.error("Inquiry delivery unavailable");
      return NextResponse.json({error:"We couldn’t confirm email delivery. Please email us directly."},{status:503});
    }
    return NextResponse.json({success:true});
  } catch {
    return NextResponse.json({error:"Unable to submit your message."},{status:500});
  }
}
