// Run with: node --test scripts/public-fetch.test.mjs
import { after, afterEach, before, mock, test } from "node:test";
import assert from "node:assert/strict";
import dns from "node:dns";
import http from "node:http";
import zlib from "node:zlib";
import {
  assertPublicUrl,
  fetchPublicPage,
  isPublicAddress,
  publicLookup,
} from "../lib/receptionist/public-fetch.ts";

const NOT_PUBLIC = /public website/;
const pages = {
  "/": (res) => res.end("<title>Example Plumbing</title>"),
  "/gzip": (res) => {
    res.setHeader("content-encoding", "gzip");
    res.end(zlib.gzipSync("<title>Zipped</title>"));
  },
  "/broken-gzip": (res) => {
    res.setHeader("content-encoding", "gzip");
    res.end("not gzip");
  },
  "/moved": (res) => res.writeHead(302, { location: "/" }).end(),
  "/to-private": (res) =>
    res.writeHead(302, { location: "http://169.254.169.254/latest" }).end(),
  "/to-file": (res) =>
    res.writeHead(302, { location: "file:///etc/passwd" }).end(),
  "/loop": (res) => res.writeHead(302, { location: "/loop" }).end(),
  "/missing": (res) => res.writeHead(404).end(),
  "/json": (res) =>
    res.writeHead(200, { "content-type": "application/json" }).end("{}"),
  // Expands to 20 MB.
  "/bomb": (res) => {
    res.setHeader("content-encoding", "gzip");
    res.end(zlib.gzipSync(Buffer.alloc(20_000_000, "a")));
  },
};
let server;
let hits = [];

before(async () => {
  server = http.createServer((req, res) => {
    hits.push(req.url);
    res.setHeader("content-type", "text/html; charset=utf-8");
    pages[req.url](res);
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
});
after(() => server.close());
afterEach(() => {
  mock.restoreAll();
  hits = [];
});

/** Stands in for the internet: every hostname reaches the test server. */
function useTestServer() {
  const request = http.request;
  mock.method(http, "request", (url, { lookup, ...options }, callback) => {
    assert.equal(lookup, publicLookup);
    return request(
      {
        ...options,
        host: "127.0.0.1",
        port: server.address().port,
        path: url.pathname,
      },
      callback,
    );
  });
}
function answerDns(...addresses) {
  mock.method(dns, "lookup", (_host, _options, callback) =>
    callback(
      null,
      addresses.map((address) => ({
        address,
        family: address.includes(":") ? 6 : 4,
      })),
    ),
  );
}
const load = (path) => fetchPublicPage("http://plumber.example" + path, {});

test("only public addresses are allowed", () => {
  for (const address of ["8.8.8.8", "76.76.21.21", "172.32.0.1", "2606:4700::1"])
    assert.equal(isPublicAddress(address), true, address);
  for (const address of [
    "0.0.0.0",
    "10.1.2.3",
    "100.64.0.1",
    "127.0.0.1",
    "169.254.169.254",
    "172.16.0.1",
    "172.31.255.255",
    "192.168.1.1",
    "224.0.0.1",
    "255.255.255.255",
    "::",
    "::1",
    "::ffff:127.0.0.1",
    "::ffff:8.8.8.8",
    "64:ff9b::7f00:1",
    "fc00::1",
    "fd12:3456::1",
    "fe80::1",
    "ff02::1",
    "2001:db8::1",
    "2002:7f00:1::",
    "localhost",
    "",
  ])
    assert.equal(isPublicAddress(address), false, address);
});

test("private, odd and credentialed URLs are refused before connecting", () => {
  for (const url of [
    "http://127.0.0.1/",
    "http://127.1/",
    "http://2130706433/",
    "http://0x7f.0.0.1/",
    "http://0177.0.0.1/",
    "http://169.254.169.254/latest/meta-data/",
    "http://[::1]/",
    "http://[::ffff:127.0.0.1]/",
    "http://plumber.example:8080/",
    "http://user:pass@plumber.example/",
    "file:///etc/passwd",
    "ftp://plumber.example/",
  ])
    assert.throws(() => assertPublicUrl(new URL(url)), url);
  for (const url of [
    "https://plumber.example/",
    "http://plumber.example:80/",
    "https://8.8.8.8/",
  ])
    assertPublicUrl(new URL(url));
});

test("a hostname that resolves to a private address is refused", async () => {
  for (const answers of [
    ["127.0.0.1"],
    ["10.0.0.5"],
    ["::1"],
    ["8.8.8.8", "192.168.1.1"],
    [],
  ]) {
    answerDns(...answers);
    // The real http.request runs here, so this proves it uses the safe lookup.
    await assert.rejects(load("/"), NOT_PUBLIC, String(answers));
    mock.restoreAll();
  }
});

test("a public hostname resolves in both of Node's answer styles", () => {
  answerDns("8.8.8.8", "8.8.4.4");
  publicLookup("plumber.example", { all: true }, (error, addresses) => {
    assert.equal(error, null);
    assert.equal(addresses.length, 2);
  });
  publicLookup("plumber.example", {}, (error, address, family) => {
    assert.deepEqual([error, address, family], [null, "8.8.8.8", 4]);
  });
});

test("normal pages, compression and redirects still work", async () => {
  useTestServer();
  assert.match(await load("/"), /Example Plumbing/);
  assert.match(await load("/gzip"), /Zipped/);
  assert.match(await load("/moved"), /Example Plumbing/);
});

test("redirects are checked and limited", async () => {
  useTestServer();
  await assert.rejects(load("/to-private"), NOT_PUBLIC);
  await assert.rejects(load("/to-file"), /Only http/);
  assert.deepEqual(hits, ["/to-private", "/to-file"]);
  hits = [];
  await assert.rejects(load("/loop"), /redirects too many times/);
  assert.equal(hits.length, 6);
});

test("errors, other files and huge pages are handled", async () => {
  useTestServer();
  await assert.rejects(load("/missing"), /404/);
  await assert.rejects(load("/json"), /isn’t a web page/);
  await assert.rejects(load("/broken-gzip"), /Couldn’t reach/);
  assert.equal((await load("/bomb")).length, 2_000_000);
});

test("network errors don't reveal internal details", async () => {
  mock.method(dns, "lookup", (_host, _options, callback) =>
    callback(new Error("getaddrinfo ENOTFOUND db.internal")),
  );
  await assert.rejects(load("/"), (error) => {
    assert.match(error.message, /Couldn’t reach that website/);
    assert.doesNotMatch(error.message, /internal|ENOTFOUND/);
    return true;
  });
});
