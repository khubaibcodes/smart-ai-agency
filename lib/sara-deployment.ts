/** Deployment isolation. No fallback to production secrets from public previews. */
import { createHash, createHmac } from "node:crypto";

type Env = Record<string, string | undefined>;
export const productionWorker = "https://sara-sellbird.smart-ai-sara-mail.workers.dev";
const productionHosts = new Set(["smartaiaoltions.com", "smartaisolutions.com",
  "www.smartaiaoltions.com", "www.smartaisolutions.com", "smart-ai-agency.vercel.app"]);
export function isStaging(env: Env = process.env) {
  return env.VERCEL_ENV === "preview" || env.SARA_DEPLOYMENT_MODE === "staging";
}
function workerUrl(value?: string) {
  try {
    const u = new URL(value || "");
    if (u.protocol === "https:" && u.hostname.endsWith(".workers.dev") && !u.username && !u.password &&
        !u.port && u.pathname === "/" && !u.search && !u.hash) return u.origin;
  } catch { /* Missing or invalid configuration. */ }
  return "";
}
export function stagingOrigin(env: Env = process.env) {
  try {
    const u = new URL(env.SARA_STAGING_ORIGIN || "");
    if (u.protocol === "https:" && !u.username && !u.password && !u.port && u.pathname === "/" &&
        !u.search && !u.hash && !productionHosts.has(u.hostname) &&
        u.origin !== env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") &&
        u.origin !== env.SARA_PORTAL_ORIGIN?.replace(/\/$/, "")) return u.origin;
  } catch { /* Missing or invalid configuration. */ }
  return "";
}
export function bridgeConfig(env: Env = process.env) {
  if (isStaging(env)) {
    const url = workerUrl(env.SARA_STAGING_WORKER_URL);
    const key = env.SARA_STAGING_WORKER_KEY || "";
    const stage = env.SARA_STAGING_ID || "";
    const derived = env.BLOB_READ_WRITE_TOKEN && createHmac("sha256", env.BLOB_READ_WRITE_TOKEN)
      .update("sara-sellbird/production/bridge/v1").digest("hex");
    if (!url || url === productionWorker || url === workerUrl(env.SARA_WORKER_URL) ||
        !/^[a-f0-9]{64}$/.test(key) || key === env.SARA_WORKER_KEY || key === derived ||
        !/^[a-f0-9]{32}$/.test(stage) || !stagingOrigin(env)) return { url: "", key: "", stage: "" };
    return { url, key, stage };
  }
  const production = env.VERCEL_ENV === "production";
  const url = workerUrl(env.SARA_WORKER_URL || (production ? productionWorker : ""));
  const key = env.SARA_WORKER_KEY || (production && env.BLOB_READ_WRITE_TOKEN
    ? createHmac("sha256", env.BLOB_READ_WRITE_TOKEN).update("sara-sellbird/production/bridge/v1").digest("hex")
    : "");
  return { url, key, stage: "" };
}
/** All chargeable staging operations are gated separately from production. */
export function allowProvider(flag: "PHONE" | "WEB_TEST" | "NOTIFICATIONS", env: Env = process.env) {
  if (isStaging(env)) return !!bridgeConfig(env).stage &&
    env.SARA_STAGING_LIVE_TESTS === "yes" && env["SARA_STAGING_ALLOW_" + flag] === "yes";
  return env["SARA_ALLOW_" + flag] === "yes";
}
export function allowedRetellKey(key: string, env: Env = process.env) {
  return !isStaging(env) || (!!bridgeConfig(env).stage &&
    createHash("sha256").update(key).digest("hex") === env.SARA_STAGING_RETELL_KEY_SHA256);
}
export function allowedStagingValue(value: string, key: "PHONE" | "CALLER" | "EMAIL", env: Env = process.env) {
  if (!isStaging(env)) return true;
  const allowed = env["SARA_STAGING_TEST_" + key];
  return !!bridgeConfig(env).stage && !!allowed && value.toLowerCase() === allowed.toLowerCase();
}
export function googleConfig(env: Env = process.env) {
  if (isStaging(env)) return {
    id: env.SARA_STAGING_GOOGLE_ID,
    secret: env.SARA_STAGING_GOOGLE_SECRET,
    email: env.SARA_STAGING_GOOGLE_EMAIL,
  };
  return { id: env.SARA_GOOGLE_ID, secret: env.SARA_GOOGLE_SECRET, email: undefined };
}
