/**
 * Owner-panel bridge to the local Sellbird FastAPI engine.
 * Not exposed on the public marketing site.
 *
 * Hafiz decisions (2026-12-15): Smart AI Solutions brand, SMTP Hostinger,
 * local-only engine, approval-required send.
 */

export const SALES_DECISIONS = {
  brand: "Smart AI Solutions",
  site: "https://www.smartaiaoltions.com/",
  mailbox: "smartaiaoltions@smartaiaoltions.com",
  smtpHostHint: "smtp.hostinger.com",
  hosting: "local-only",
  sendPolicy: "approval-required",
} as const;

export function sellbirdApiBase(): string {
  return (process.env.SELLBIRD_API_URL || "").replace(/\/$/, "");
}

export function sellbirdConfigured(): boolean {
  return Boolean(sellbirdApiBase() && process.env.SELLBIRD_DASHBOARD_TOKEN?.trim());
}

export async function proxySellbird(
  pathParts: string[],
  init: RequestInit,
  search = "",
): Promise<Response> {
  const base = sellbirdApiBase();
  const token = process.env.SELLBIRD_DASHBOARD_TOKEN?.trim();
  if (!base || !token) {
    return Response.json(
      {
        error: "sellbird_unconfigured",
        message:
          "Set SELLBIRD_API_URL and SELLBIRD_DASHBOARD_TOKEN (owner env only). Engine stays local — not for public users.",
      },
      { status: 503 },
    );
  }

  const sub = pathParts.map(encodeURIComponent).join("/");
  const qs = search && search.startsWith("?") ? search : search ? `?${search}` : "";
  const target = `${base}/api/${sub}${qs}`;
  const headers = new Headers();
  headers.set("Authorization", `Bearer ${token}`);
  headers.set("Accept", "application/json");
  const ct = (init.headers as Headers | undefined)?.get?.("content-type") ||
    (init.headers as Record<string, string> | undefined)?.["Content-Type"];
  if (ct) headers.set("Content-Type", ct);
  else if (init.body) headers.set("Content-Type", "application/json");

  try {
    return await fetch(target, {
      ...init,
      headers,
      cache: "no-store",
      redirect: "manual",
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "unreachable";
    return Response.json(
      {
        error: "upstream_down",
        message: `Sellbird at ${base} — ${message}. Start the local dashboard (:5555).`,
      },
      { status: 502 },
    );
  }
}
