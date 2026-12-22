import { isStaging } from "@/lib/sara-deployment";
import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { account, session, save, origin, mac } from "@/lib/portal/server";
import { tokens, callback, scope } from "@/lib/portal/calendar";
export async function GET(req: NextRequest) {
  const redirect = (result: string) =>
    NextResponse.redirect(origin + "/portal?calendar=" + result, {
      headers: {
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
      },
    });
  try {
    const s = session(req),
      a = await account({ session: s });
    const q = req.nextUrl.searchParams,
      code = q.get("code"),
      state = q.get("state") || "";
    const [stamp] = state.split(".");
    const expected = stamp + "." + mac(s + ":" + a.revision + ":" + stamp);
    if (
      !code ||
      !/^\d{13}\.[a-f0-9]{64}$/.test(state) ||
      Date.now() - Number(stamp) > 600000 ||
      Number(stamp) > Date.now() ||
      !timingSafeEqual(Buffer.from(state), Buffer.from(expected))
    )
      return redirect("retry");
    const t = await tokens({
      code,
      grant_type: "authorization_code",
      redirect_uri: callback,
    });
    if (
      !t.refresh_token ||
      !scope.split(" ").every((x) => t.scope?.split(" ").includes(x) ||
        (isStaging() && x === "email" && t.scope?.split(" ").includes("https://www.googleapis.com/auth/userinfo.email")))
    )
      return redirect("retry");
    a.c.refresh = t.refresh_token;
    await save(a, s);
    return redirect("connected");
  } catch {
    return redirect("retry");
  }
}
