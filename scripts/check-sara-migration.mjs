import { get, list } from "@vercel/blob";
import { createHash, createHmac } from "node:crypto";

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
  if (!status.ok) throw Error("Sender unavailable");
  const sha = x => createHash("sha256").update(x).digest("hex");
  async function read(path) {
    const data = await get(path, {access:"private",useCache:false});
    if (!data) return null;
    if (data.statusCode !== 200) throw Error("Old queue unavailable");
    return new Response(data.stream).json();
  }
  const old = await list({prefix:"requests/"});
  for (const item of old.blobs) {
    const id = item.pathname.slice(9);
    const record = await read(item.pathname);
    if (!record || sha(record.token)!==id || record.email.endsWith(".invalid")) continue;
    const stopped = await read("stopped/"+sha(record.email));
    const proof = await read("confirmed/"+id);
    // Restore only the single previously delivered confirmation. D1 holds its send reservation.
    if (id !== "307fe5557037d769141764d6f302f2c6ed9ed9896ce3c3279ed707cb44146a0b") throw Error("Unexpected legacy request");
    const send = async (data) => {
      const r = await fetch("https://sara-sellbird.smart-ai-sara-mail.workers.dev/", {
        method:"POST", redirect:"error", headers:{"Content-Type":"application/json", Authorization:"Bearer "+key},
        body:JSON.stringify(data), signal:AbortSignal.timeout(15000)
      });
      if(!r.ok) throw Error("Could not preserve legacy preferences");
    };
    await send({...record,action:"request",bucket:"migration"});
    if (stopped) await send({action:"stop",token:record.token});
    else if (proof?.id===id && proof.marketing===record.marketing && Date.parse(proof.at)<=Date.parse(record.expires))
      await send({action:"confirm",token:record.token});
  }
  const demo = await fetch(url, {
    redirect: "error", method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ business: "Test Studio", industry: "Hair salon", email: "migration-check@example.invalid", website: "", timezone: "Pacific/Auckland", marketing: false }),
    signal: AbortSignal.timeout(20000),
  });
  if (!demo.ok) throw Error("Sara routing check failed");
}
