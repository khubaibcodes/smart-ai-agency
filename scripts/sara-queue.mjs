// Local-only transport. No public endpoint can enumerate requests.
import { get, list } from "@vercel/blob";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const sha = (value) => createHash("sha256").update(value).digest("hex");
const read = async (path) => {
  const r = await get(path, { access: "private", useCache: false });
  if (!r) return null;
  if (r.statusCode !== 200) throw Error("storage read failed");
  return new Response(r.stream).json();
};
async function scan({ previous, completed, mailed }) {
  const activity = await read("activity");
  if (previous && activity === previous) return { activity, items: [] };
  const done = new Set(completed);
  const sent = new Set(mailed);
  const items = [];
  let cursor;
  do {
    const page = await list({ prefix: "requests/", cursor });
    for (const entry of page.blobs) {
      const id = entry.pathname.split("/")[1];
      if (done.has(id) || !/^[a-f0-9]{64}$/.test(id)) continue;
      if (Date.now() - entry.uploadedAt.getTime() > 7 * 86400000) continue;
      const proof = sent.has(id) ? await read("confirmed/" + id) : null;
      if (sent.has(id) && !proof) continue;
      const r = await read(entry.pathname);
      if (!r || sha(r.token) !== id || r.version !== "sara-v1") continue;
      if (
        proof &&
        (proof.id !== id ||
          proof.marketing !== r.marketing ||
          proof.version !== r.version ||
          !(
            Date.parse(proof.at) >= Date.parse(r.requested) &&
            Date.parse(proof.at) <= Date.parse(r.expires)
          ))
      )
        continue;
      if (!proof && Date.parse(r.expires) <= Date.now()) continue;
      items.push({ ...r, id, proof });
    }
    cursor = page.cursor;
  } while (cursor);
  return { activity, items };
}
async function main() {
  const params = JSON.parse(readFileSync(0, "utf8"));
  if (params.check)
    return { stopped: !!(await read("stopped/" + sha(params.check))) };
  if (params.ping) return { connected: !!(await list({ limit: 1 })) };
  return scan(params);
}
main()
  .then((result) => process.stdout.write(JSON.stringify(result)))
  .catch(() => {
    console.error("Queue unavailable");
    process.exitCode = 1;
  });
