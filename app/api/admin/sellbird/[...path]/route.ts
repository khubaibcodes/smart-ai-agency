import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSession, ADMIN_COOKIE } from "@/lib/admin/auth";
import { proxySellbird } from "@/lib/admin/sellbird";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ path: string[] }> };

async function handle(req: NextRequest, ctx: Ctx) {
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  if (!(await verifyAdminSession(token))) {
    return NextResponse.json({ error: "unauthorized", message: "Owner login required." }, { status: 401 });
  }
  const { path } = await ctx.params;
  const init: RequestInit = { method: req.method };
  if (req.method !== "GET" && req.method !== "HEAD") {
    init.body = await req.arrayBuffer();
    init.headers = new Headers({ "Content-Type": req.headers.get("content-type") || "application/json" });
  }
  const upstream = await proxySellbird(path, init, req.nextUrl.search);
  const body = await upstream.arrayBuffer();
  const out = new NextResponse(body, { status: upstream.status });
  const ct = upstream.headers.get("content-type");
  if (ct) out.headers.set("content-type", ct);
  return out;
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
