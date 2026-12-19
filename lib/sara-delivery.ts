import { createHash } from "node:crypto";
import { get, list, put } from "@vercel/blob";
import { after } from "next/server";
import { greeting, scenes } from "./sara-demo";

const DAY = 86_400_000;
const LEDGER = "delivery/v1";
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const endpoint = "https://www.smartaiaoltions.com/api/sara-mail";
type Stage = "confirmation" | "demo";
type Entry = { key: string; at: number; sent: boolean };
const enabled = () =>
  process.env.VERCEL_ENV === "production" &&
  !!process.env.SARA_GMAIL &&
  !!process.env.SARA_BRIDGE_KEY;
async function read(path: string) {
  const data = await get(path, { access: "private", useCache: false });
  if (!data) return null;
  if (data.statusCode !== 200) throw Error("Private storage unavailable");
  return {
    value: await new Response(data.stream).json(),
    etag: data.blob.etag,
  };
}
async function update(key: string, sent: boolean) {
  // One compare-and-swap guards both duplicate attempts and the rolling limit.
  for (let attempt = 0; attempt < 4; attempt++) {
    const current = await read(LEDGER);
    const now = Date.now();
    const entries: Entry[] = (current?.value ?? []).filter(
      (e: Entry) => e.at > now - 9 * DAY,
    );
    const existing = entries.find((e) => e.key === key);
    if (sent) {
      if (!existing) throw Error("Missing reservation");
      existing.sent = true;
    } else {
      if (existing || entries.filter((e) => e.at > now - DAY).length >= 20)
        return false;
      entries.push({ key, at: now, sent: false });
    }
    try {
      await put(LEDGER, JSON.stringify(entries), {
        access: "private",
        addRandomSuffix: false,
        contentType: "application/json",
        ...(current ? { ifMatch: current.etag } : {}),
      });
      return true;
    } catch {
      if (attempt === 3) throw Error("Could not update delivery ledger");
    }
  }
  return false;
}
async function invoke(body: object) {
  const response = await fetch(endpoint, {
    method: "POST",
    cache: "no-store",
    redirect: "error",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + process.env.SARA_BRIDGE_KEY,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(35000),
  });
  if (response.status !== 200)
    throw Error("Sellbird unavailable: " + response.status);
}
export async function dispatch(id: string) {
  if (!enabled() || !/^[a-f0-9]{64}$/.test(id)) return;
  const record = (await read("requests/" + id))?.value;
  if (
    !record ||
    record.version !== "sara-v1" ||
    sha(record.token) !== id ||
    !Object.hasOwn(scenes, record.industry) ||
    record.email.endsWith(".invalid") ||
    !(Date.parse(record.requested) > Date.now() - 7 * DAY)
  )
    return;
  const entries: Entry[] = (await read(LEDGER))?.value ?? [];
  const first = entries.find((e) => e.key === id + "/confirmation");
  if ((first && !first.sent) || entries.some((e) => e.key === id + "/demo"))
    return;
  const stage: Stage = first ? "demo" : "confirmation";
  if (first) {
    const proof = (await read("confirmed/" + id))?.value;
    if (
      !proof ||
      proof.id !== id ||
      proof.version !== record.version ||
      proof.marketing !== record.marketing ||
      !(
        Date.parse(proof.at) >= Date.parse(record.requested) &&
        Date.parse(proof.at) <= Date.parse(record.expires)
      )
    )
      return;
  } else if (!(Date.parse(record.expires) > Date.now())) return;
  const blocked = "stopped/" + sha(record.email);
  if (await read(blocked)) return;
  // Check token refresh and sender before making an irreversible reservation.
  await invoke({ check: true });
  const key = id + "/" + stage;
  if (!(await update(key, false))) return;
  if (await read(blocked)) return;
  // A failed or ambiguous send stays reserved for operator review.
  await invoke({
    stage,
    email: record.email,
    business: record.business,
    marketing: record.marketing,
    sample: greeting(record.business, record.industry),
    token: record.token,
  });
  await update(key, true);
}
export function enqueue(id: string) {
  if (enabled())
    after(async () => {
      await dispatch(id);
    });
}
export async function recover() {
  if (!enabled()) return false;
  await invoke({ check: true });
  let cursor: string | undefined;
  const start = Date.now();
  do {
    const page = await list({ prefix: "requests/", cursor });
    for (const entry of page.blobs) {
      if (Date.now() - start > 180000) return true;
      if (entry.uploadedAt.getTime() >= start - 7 * DAY)
        await dispatch(entry.pathname.slice(9));
    }
    cursor = page.cursor;
  } while (cursor);
  return true;
}
