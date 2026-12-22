import "server-only";
import { bridgeConfig } from "./sara-deployment";
export const worker = bridgeConfig().url;
export function bridgeKey() {
  return bridgeConfig().key;
}
export async function workerResponse(data: object): Promise<Response> {
  const { url, key, stage } = bridgeConfig();
  if (!url || !key) return new Response(null, { status: 503 });
  if (stage && !["portal", "stage_check"].includes((data as { action?: string }).action || ""))
    return new Response(null, { status: 403 });
  return fetch(url, {
    method: "POST", redirect: "error", cache: "no-store",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
      ...(stage ? { "X-Sara-Staging-ID": stage } : {}),
    },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(15000),
  });
}
export async function callWorker(data: object) {
  return (await workerResponse(data)).status;
}
