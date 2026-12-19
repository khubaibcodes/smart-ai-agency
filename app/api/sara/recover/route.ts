import { timingSafeEqual } from "node:crypto";
import { recover } from "@/lib/sara-delivery";
export const preferredRegion = "syd1";
export const maxDuration = 300;
export async function GET(req: Request) {
  const token = process.env.CRON_SECRET;
  const auth = Buffer.from(req.headers.get("authorization") ?? "");
  const expected = Buffer.from("Bearer " + token);
  if (
    !token ||
    auth.length !== expected.length ||
    !timingSafeEqual(auth, expected)
  )
    return new Response(null, { status: 401 });
  return new Response(null, { status: (await recover()) ? 204 : 503 });
}
