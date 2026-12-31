/**
 * Fetch a page from an address a visitor typed in.
 *
 * The server must only ever open public websites this way, never localhost,
 * private networks or cloud metadata addresses. The address is checked where
 * the connection is made, so a hostname that resolves to a private address, or
 * changes its answer between a check and the request, is refused too. Every
 * redirect goes through the same checks.
 */
import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import { BlockList, isIP, type LookupFunction } from "node:net";
import { pipeline, type Readable } from "node:stream";
import zlib from "node:zlib";

const TIMEOUT_MS = 12_000;
const MAX_REDIRECTS = 5;
/** Names, services and hours sit near the top, so a longer page is cut here. */
const MAX_BYTES = 2_000_000;

/** An error whose message is safe to show to the visitor. */
export class PublicFetchError extends Error {}

const NOT_PUBLIC = "Enter the address of a public website.";
const UNREACHABLE = "Couldn’t reach that website. Check the address and try again.";

const blocked = new BlockList();
for (const [network, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const)
  blocked.addSubnet(network, prefix, "ipv4");
// Ranges inside 2000::/3 that are reserved or carry an IPv4 address.
for (const [network, prefix] of [
  ["2001::", 23],
  ["2001:db8::", 32],
  ["2002::", 16],
  ["3fff::", 20],
] as const)
  blocked.addSubnet(network, prefix, "ipv6");

// Public IPv6 is allocated from 2000::/3 only. Everything outside it (loopback,
// link-local, unique local, IPv4-mapped, NAT64) is refused.
const globalIpv6 = new BlockList();
globalIpv6.addSubnet("2000::", 3, "ipv6");

export function isPublicAddress(address: string): boolean {
  const version = isIP(address);
  if (version === 4) return !blocked.check(address, "ipv4");
  if (version === 6)
    return globalIpv6.check(address, "ipv6") && !blocked.check(address, "ipv6");
  return false;
}

/** Checks everything that can be known before DNS. Throws if not allowed. */
export function assertPublicUrl(url: URL): void {
  if (!["http:", "https:"].includes(url.protocol))
    throw new PublicFetchError("Only http(s) websites are supported.");
  // `port` is empty when it is the protocol's default.
  if (url.port || url.username || url.password)
    throw new PublicFetchError(NOT_PUBLIC);
  // Node skips the DNS lookup for a literal IP address, so check it here.
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) && !isPublicAddress(host))
    throw new PublicFetchError(NOT_PUBLIC);
}

/** DNS lookup that fails unless every answer is a public address. */
export const publicLookup: LookupFunction = (hostname, options, callback) => {
  dns.lookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error, "");
    if (
      !addresses.length ||
      !addresses.every(({ address }) => isPublicAddress(address))
    )
      return callback(new PublicFetchError(NOT_PUBLIC), "");
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
};

function open(
  url: URL,
  headers: Record<string, string>,
  signal: AbortSignal,
): Promise<http.IncomingMessage> {
  return new Promise((resolve, reject) => {
    const client = url.protocol === "https:" ? https : http;
    client
      .request(
        url,
        { agent: false, headers, lookup: publicLookup, signal },
        resolve,
      )
      .on("error", reject)
      .end();
  });
}

function decoded(response: http.IncomingMessage): Readable {
  const encoding = response.headers["content-encoding"]?.trim().toLowerCase();
  if (!encoding || encoding === "identity") return response;
  const decoder =
    encoding === "gzip" || encoding === "x-gzip"
      ? zlib.createGunzip()
      : encoding === "br"
        ? zlib.createBrotliDecompress()
        : encoding === "deflate"
          ? zlib.createInflate()
          : null;
  if (!decoder) throw new PublicFetchError(UNREACHABLE);
  // pipeline() passes failures on, so the reader below sees them.
  return pipeline(response, decoder, () => {});
}

async function readText(stream: Readable): Promise<string> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of stream) {
    chunks.push(chunk);
    size += chunk.length;
    if (size >= MAX_BYTES) break;
  }
  return Buffer.concat(chunks).subarray(0, MAX_BYTES).toString("utf8");
}

export async function fetchPublicPage(
  address: string,
  headers: Record<string, string>,
): Promise<string> {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  try {
    let url = new URL(address);
    for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects++) {
      assertPublicUrl(url);
      const response = await open(
        url,
        { ...headers, "Accept-Encoding": "gzip, br" },
        signal,
      );
      const status = response.statusCode ?? 0;
      const { location } = response.headers;
      if ([301, 302, 303, 307, 308].includes(status) && location) {
        response.destroy();
        url = new URL(location, url);
        continue;
      }
      if (status < 200 || status > 299) {
        response.destroy();
        throw new PublicFetchError(`Couldn’t fetch that site (${status}).`);
      }
      const type = response.headers["content-type"];
      if (type && !/^\s*(?:text\/html|application\/xhtml\+xml)\b/i.test(type)) {
        response.destroy();
        throw new PublicFetchError("That address isn’t a web page.");
      }
      return await readText(decoded(response));
    }
    throw new PublicFetchError("That website redirects too many times.");
  } catch (error) {
    // Network errors can name internal hosts and addresses, so don't pass them on.
    throw error instanceof PublicFetchError
      ? error
      : new PublicFetchError(UNREACHABLE);
  }
}
