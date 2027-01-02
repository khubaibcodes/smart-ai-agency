import "server-only";
import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  createHmac,
} from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { bridgeKey, workerResponse } from "@/lib/sara-worker";
import { agentSnapshot, empty, type PortalView, type Voice, type Profile } from "./profile";
export const origin = "https://www.smartaiaoltions.com";
export const cookie = "__Host-sara";
export class Problem extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
export function mac(value: string) {
  const secret = bridgeKey();
  if (!secret) throw new Problem("Portal offline.", 503);
  return createHmac("sha256", secret)
    .update("portal:v1:" + value)
    .digest("hex");
}
export function seal(id: string, data: unknown) {
  const iv = randomBytes(12);
  const cipher = createCipheriv(
    "aes-256-gcm",
    Buffer.from(mac("storage:" + id), "hex"),
    iv,
  );
  const body = Buffer.concat([
    cipher.update(JSON.stringify(data)),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url");
}
export function open(id: string, value: string) {
  const raw = Buffer.from(value, "base64url");
  const cipher = createDecipheriv(
    "aes-256-gcm",
    Buffer.from(mac("storage:" + id), "hex"),
    raw.subarray(0, 12),
  );
  cipher.setAuthTag(raw.subarray(12, 28));
  return JSON.parse(
    Buffer.concat([cipher.update(raw.subarray(28)), cipher.final()]).toString(),
  );
}
export async function db(op: string, data: object) {
  const r = await workerResponse({ action: "portal", op, ...data });
  if (!r.ok)
    throw new Problem(
      r.status === 401
        ? "Sign in again or check your code."
        : r.status === 409
          ? "This changed. Refresh and try again."
          : r.status === 429
            ? "Too many attempts. Please try later."
            : "Portal request failed.",
      r.status,
    );
  return r.json();
}
export function session(req: NextRequest) {
  const value = req.cookies.get(cookie)?.value;
  if (!value) throw new Problem("Sign in to continue.", 401);
  return mac("session:" + value);
}
type Config = {
  builderDraft?: Profile;
  builderBusy?: boolean;
  builderLink?: {agent:string; model:string};
  callbackStaged?: boolean;
  managedRetell?: {name:string};
  profile?: Profile;
  retell?: string;
  voices?: Voice[];
  llm?: string;
  pendingCreation?: "model" | "agent";
  agent?: string;
  synced?: string;
  refresh?: string;
  phone?: string;
  trunks?: Record<string, string>;
  tool?: string;
};
export type Account = {
  id: string;
  revision: number;
  email: string;
  owner: boolean;
  clients: PortalView["clients"];
  upcoming: number;
  c: Config;
};
export async function account(
  auth: { session: string } | { id: string },
): Promise<Account> {
  const row = await db("session" in auth ? "read" : "tool", auth);
  return { ...row, c: row.config ? open(row.id, row.config) : {} };
}
export async function save(a: Account, s: string) {
  await db("save", {
    session: s,
    config: seal(a.id, a.c),
    revision: a.revision,
  });
  a.revision++;
}
export function publicView(a: Account): PortalView {
  const c = a.c;
  return {
    email: a.email,
    owner: a.owner,
    revision: a.revision,
    clients: a.clients,
    profile: c.profile || empty,
    googleReady: !!(
      process.env.SARA_GOOGLE_ID && process.env.SARA_GOOGLE_SECRET
    ),
    calendar: !!c.refresh,
    retell: !!c.retell,
    managedRetell: !!c.managedRetell,
    agent: !!c.agent,
    phone: c.phone || "",
    upcoming: a.upcoming,
    synced: !!c.profile && agentSnapshot(c.profile) === c.synced,
    voices: (c.voices || []).filter((v) => !/^openai-/i.test(v.id)),
    numbers: Object.keys(c.trunks || {}),
    routeReady: Object.values(c.trunks || {}).some(Boolean),
    canActivate: process.env.SARA_ALLOW_PHONE === "yes",
  };
}
export function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
export function failure(e: unknown) {
  return e instanceof Problem
    ? json({ error: e.message }, e.status)
    : json(
        { error: "Connection failed. Please check your settings and retry." },
        502,
      );
}
export async function external(
  url: string,
  init: RequestInit = {},
  message = "Provider rejected the request. Check your connection.",
) {
  const r = await fetch(url, {
    ...init,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(9000),
  });
  if (!r.ok) throw new Problem(message, 502);
  return r.json();
}
