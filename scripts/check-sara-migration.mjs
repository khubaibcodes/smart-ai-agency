import { createHmac } from "node:crypto";
// Optional no-send production health check.
if (process.env.VERCEL_ENV !== "production") throw Error("Production environment required");
{
  const key = process.env.SARA_WORKER_KEY || createHmac("sha256", process.env.BLOB_READ_WRITE_TOKEN)
    .update("sara-sellbird/production/bridge/v1").digest("hex");
  const url = "https://www.smartaiaoltions.com/api/sara";
  const status = await fetch(url, {
    redirect: "error", method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
    body: JSON.stringify({ action: "health" }),
    signal: AbortSignal.timeout(25000),
  });
  if (!status.ok) throw Error("Sender unavailable");
  console.log("Cloudflare sender verified");
}
