import "server-only";
import { createHmac } from "node:crypto";
const production = process.env.VERCEL_ENV === "production";
// Preview and staging are read-only until a dedicated isolated backend exists.
export const previewBlocked =
  process.env.VERCEL_ENV === "preview" ||
  process.env.SARA_DEPLOYMENT_MODE === "staging";
export const worker = previewBlocked ? "" :
  process.env.SARA_WORKER_URL ||
  (production ? "https://sara-sellbird.smart-ai-sara-mail.workers.dev" : "");
// Derive a dedicated application secret using the existing production-only key.
// Only the derived value is provisioned in Cloudflare, never the storage credential.
export function bridgeKey() {
  if (previewBlocked) return "";
  if (process.env.SARA_WORKER_KEY) return process.env.SARA_WORKER_KEY;
  const root = process.env.BLOB_READ_WRITE_TOKEN;
  return production && root
    ? createHmac("sha256", root)
        .update("sara-sellbird/production/bridge/v1")
        .digest("hex")
    : "";
}

export async function workerResponse(data: object): Promise<Response> {
  if (!worker) return new Response(null, { status: 503 });
  const url = new URL(worker);
  const key = bridgeKey();
  if (
    !key ||
    url.protocol !== "https:" ||
    !url.hostname.endsWith(".workers.dev")
  )
    return new Response(null, { status: 503 });
  const response = await fetch(url, {
    method: "POST",
    redirect: "error",
    cache: "no-store",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(15000),
  });
  return response;
}
export async function callWorker(data: object) {
  return (await workerResponse(data)).status;
}
