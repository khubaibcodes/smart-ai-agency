import { createHmac } from "node:crypto";

// One-time migration check, only while deploying the Cloudflare cutover.
if (process.env.VERCEL_ENV === "production") {
  const key = process.env.SARA_WORKER_KEY || createHmac("sha256", process.env.BLOB_READ_WRITE_TOKEN)
    .update("sara-sellbird/production/bridge/v1").digest("hex");
  const url = "https://www.smartaiaoltions.com/api/sara";
  const status = await fetch(url, {
    redirect: "error", method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
    body: JSON.stringify({ action: "health" }),
    signal: AbortSignal.timeout(25000),
  });
  if (!status.ok || (await status.json()).legacy !== "empty") throw Error("Check sender and old queue before retiring PC");
  const demo = await fetch(url, {
    redirect: "error", method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ business: "Test Studio", industry: "Hair salon", email: "migration-check@example.invalid", website: "", timezone: "Pacific/Auckland", marketing: false }),
    signal: AbortSignal.timeout(20000),
  });
  if (!demo.ok) throw Error("Sara routing check failed");
}
