import { NextRequest, NextResponse } from "next/server";
import {
  adminPasswordConfigured,
  sessionCookieOptions,
  signAdminSession,
  verifyAdminPassword,
} from "@/lib/admin/auth";
import { clearTries, takeTry, visitorKey } from "@/lib/admin/login-limit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!adminPasswordConfigured()) {
    return NextResponse.json(
      {
        error: "not_configured",
        message: "Set ADMIN_PANEL_PASSWORD in the server env before using the owner panel.",
      },
      { status: 503 },
    );
  }

  let body: { password?: string } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const visitor = visitorKey(req.headers);
  const wait = takeTry(visitor);
  if (wait) {
    const minutes = Math.ceil(wait / 60);
    return NextResponse.json(
      {
        error: "too_many_tries",
        message: `Too many tries. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      },
      { status: 429, headers: { "Retry-After": String(wait) } },
    );
  }

  if (!verifyAdminPassword(String(body.password || ""))) {
    return NextResponse.json({ error: "invalid", message: "Wrong password." }, { status: 401 });
  }

  clearTries(visitor);

  const token = await signAdminSession();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(sessionCookieOptions(token));
  return res;
}
