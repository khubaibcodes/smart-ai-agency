import { bridgeConfig } from "../lib/sara-deployment.ts";
const env = { ...process.env, SARA_DEPLOYMENT_MODE: "staging" };
const { url, key, stage } = bridgeConfig(env);
if (!url || !key || !stage) {
  console.error("Staging is not configured. No provider request made.");
  process.exit(1);
}
try {
  const r = await fetch(url, {
    method: "POST", redirect: "error", cache: "no-store",
    signal: AbortSignal.timeout(15000),
    headers: { "Content-Type":"application/json", Authorization:"Bearer " + key, "X-Sara-Staging-ID":stage },
    body: JSON.stringify({action:"stage_check"}),
  });
  const result = await r.json();
  if (!r.ok || result.ready !== true || result.version !== "sara-staging-v1") throw Error();
  console.log("Verified isolated staging worker, database identity, and schema.");
} catch {
  console.error("Staging verification failed. No live tests should run.");
  process.exit(1);
}
