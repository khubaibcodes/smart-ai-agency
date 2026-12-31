// Checks every page in the sitemap of a running site.
// Run with: node scripts/check-seo.mjs http://localhost:3000
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const problems = [];
const decode = (s = "") =>
  s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const text = (html) =>
  decode(html.replace(/<(script|style|svg|head)[\s\S]*?<\/\1>/g, " ").replace(/<!--.*?-->/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");
const get = async (path) => {
  const res = await fetch(base + path, { redirect: "manual", signal: AbortSignal.timeout(20000) });
  return [res.status, await res.text()];
};

const [, sitemap] = await get("/sitemap.xml");
const paths = [...sitemap.matchAll(/<loc>([^<]+)/g)].map((m) => new URL(m[1]).pathname);
const linked = new Set();
const titles = new Map();
const descriptions = new Map();

await Promise.all(
  paths.map(async (path) => {
    const [status, html] = await get(path);
    const bad = (message) => problems.push(`${path}: ${message}`);
    if (status !== 200) return bad(`status ${status}`);
    const title = decode(html.match(/<title>([^<]*)/)?.[1]);
    const description = decode(html.match(/name="description" content="([^"]*)/)?.[1]);
    const guide = path.startsWith("/resources/");
    if (!title || (title.length > 62 && !guide)) bad(`title is ${title.length} characters`);
    if (description.length < 70 || description.length > 160) bad(`description is ${description.length} characters`);
    for (const [seen, value] of [[titles, title], [descriptions, description]]) {
      if (seen.has(value)) bad(`shares a title or description with ${seen.get(value)}`);
      seen.set(value, path);
    }
    if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) bad("needs exactly one h1");
    const canonical = html.match(/rel="canonical" href="([^"]+)/)?.[1];
    if (!canonical || new URL(canonical).pathname !== path) bad(`canonical is ${canonical}`);

    // Structured data must describe what a visitor can read on the page.
    const visible = text(html);
    const types = [];
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
      const data = JSON.parse(json);
      types.push(data["@type"]);
      for (const item of data["@type"] === "FAQPage" ? data.mainEntity : []) {
        if (!visible.includes(item.acceptedAnswer.text.replace(/\s+/g, " "))) bad(`answer not on the page: ${item.name}`);
      }
    }
    if (types.filter((type) => type === "Organization").length !== 1) bad("needs one Organization record");
    for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) if (!/\.\w+$/.test(href) && !href.startsWith("/_next")) linked.add(href);
  }),
);
await Promise.all(
  [...linked].map(async (path) => {
    const [status] = await get(path);
    if (status !== 200) problems.push(`link to ${path} gives ${status}`);
  }),
);
for (const path of paths) if (!linked.has(path)) problems.push(`${path}: no page links to it`);
console.log(`${paths.length} pages and ${linked.size} links checked`);
console.log(problems.length ? problems.sort().join("\n") : "No problems found");
process.exitCode = problems.length ? 1 : 0;
