/**
 * Slows down password guessing on the owner login.
 *
 * Counts live in memory, so each running server instance keeps its own and a
 * restart clears them. A limit shared by every instance needs a rate-limit rule
 * for /api/admin/login in the Vercel Firewall.
 */
import { isIPv6 } from "node:net";

export const MAX_TRIES = 5;
export const WINDOW_MS = 15 * 60 * 1000;

const tries = new Map<string, { count: number; resetAt: number }>();

/**
 * Vercel sets these headers itself, so a visitor can't choose their own value.
 * One IPv6 connection usually owns a whole /64, so that counts as one visitor.
 */
export function visitorKey(headers: Headers): string {
  const ip = (
    headers.get("x-vercel-forwarded-for") ||
    headers.get("x-real-ip") ||
    "local"
  )
    .split(",")[0]
    .trim()
    .toLowerCase();
  if (!isIPv6(ip) || ip.includes(".")) return ip;
  const [head, tail] = ip.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const groups =
    tail === undefined
      ? left
      : [...left, ...Array(8 - left.length - right.length).fill("0"), ...right];
  return groups
    .slice(0, 4)
    .map((group) => parseInt(group, 16).toString(16))
    .join(":");
}

/** Counts one try. Returns the seconds to wait, or 0 if it may go ahead. */
export function takeTry(key: string, now = Date.now()): number {
  for (const [other, entry] of tries)
    if (now >= entry.resetAt) tries.delete(other);
  const entry = tries.get(key) ?? { count: 0, resetAt: now + WINDOW_MS };
  if (entry.count >= MAX_TRIES) return Math.ceil((entry.resetAt - now) / 1000);
  entry.count += 1;
  tries.set(key, entry);
  return 0;
}

/** Call after a correct password. */
export function clearTries(key: string): void {
  tries.delete(key);
}
