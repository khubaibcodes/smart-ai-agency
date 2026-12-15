import { NextRequest, NextResponse } from "next/server";
import {
  adminPasswordConfigured,
  sessionCookieOptions,
  signAdminSession,
  verifyAdminPassword,
} from "@/lib/admin/auth";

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

  if (!verifyAdminPassword(String(body.password || ""))) {
    return NextResponse.json({ error: "invalid", message: "Wrong password." }, { status: 401 });
  }

  const token = await signAdminSession();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(sessionCookieOptions(token));
  return res;
}
