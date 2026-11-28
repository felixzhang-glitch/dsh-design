import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { createLibrary } from "../lib/library.js";
import { createApiHandler } from "../lib/api.js";
import { createShareStore, SHARE_TTL_MS, SHARE_TOKEN_PATTERN } from "../lib/share.js";
import { createShareHandler, renderSharePage } from "../lib/share-page.js";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

const DOC = `---
name: Share Fixture
description: Shared over a public link.
colors:
  canvas: "#ffffff"
  ink: "#111111"
  primary: "#3366ff"
  on-primary: "#ffffff"
typography:
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: 14px
    fontWeight: 400
rounded:
  sm: 6px
  md: 10px
spacing:
  sm: 8px
  md: 12px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    padding: 8px 12px
---
# Share Fixture

Hello **world**.
`;

async function makeLibrary(t, doc = DOC) {
  const root = await mkdtemp(join(tmpdir(), "dc-share-test-"));
  const seedDir = join(root, "seeds");
  await mkdir(join(seedDir, "fixture"), { recursive: true });
  await writeFile(join(seedDir, "fixture", "DESIGN.md"), doc);
  const library = createLibrary({ libraryRoot: join(root, "library"), seedPaths: [seedDir], autoSeed: true });
  t.after(async () => {
    await rm(root, { recursive: true, force: true });
  });
  return { root, library };
}

/** One server mounting both routes, mirroring the web server's prefix split. */
async function startServer(t, { doc, shareBaseUrl, now } = {}) {
  const { root, library } = await makeLibrary(t, doc);
  const shares = createShareStore({ root: join(root, "library"), now });
  const api = createApiHandler(library, {
    prefix: "/design-console",
    shares,
    shareBaseUrl: shareBaseUrl ?? (() => "https://share.example.com"),
  });
  const page = createShareHandler({ library, shares, prefix: "/design" });
  const server = createServer((req, res) => {
    const pathname = new URL(req.url ?? "/", "http://localhost").pathname;
    if (pathname === "/design-console" || pathname.startsWith("/design-console/")) return api(req, res);
    if (pathname === "/design" || pathname.startsWith("/design/")) return page(req, res);
    res.writeHead(404).end("fallback");
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });
  const post = (path, body) =>
    fetch(`${origin}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  return { root, library, shares, origin, post };
}

/* ------------------------------------------------------------------- store */

test("share store mints 24-hour tokens and resolves them", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "dc-share-store-"));
  t.after(async () => rm(root, { recursive: true, force: true }));
  let clock = Date.parse("2026-11-21T00:00:00Z");
  const store = createShareStore({ root, now: () => clock });

  const first = await store.create("fixture");
  assert.match(first.token, SHARE_TOKEN_PATTERN);
  assert.equal(first.designId, "fixture");
  assert.equal(Date.parse(first.expiresAt) - Date.parse(first.createdAt), SHARE_TTL_MS);
  assert.equal(SHARE_TTL_MS, 24 * 60 * 60 * 1000);

  const resolved = await store.resolve(first.token);
  assert.equal(resolved.status, "ok");
  assert.equal(resolved.entry.designId, "fixture");

  // Every share action mints a fresh token with its own full 24-hour window.
  const second = await store.create("fixture");
  assert.notEqual(second.token, first.token);

  // Just before expiry the link still works; at expiry it answers expired.
  clock = Date.parse(first.expiresAt) - 1;
  assert.equal((await store.resolve(first.token)).status, "ok");
  clock = Date.parse(first.expiresAt);
  assert.equal((await store.resolve(first.token)).status, "expired");
  assert.equal((await store.resolve(first.token)).status, "unknown");

  assert.equal((await store.resolve("nope")).status, "unknown");
  assert.equal((await store.resolve("../../etc/passwd")).status, "unknown");
  assert.equal((await store.resolve("")).status, "unknown");
});

test("share store persists across instances and prunes expired entries", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "dc-share-persist-"));
  t.after(async () => rm(root, { recursive: true, force: true }));
  let clock = Date.parse("2026-11-21T00:00:00Z");
  const store = createShareStore({ root, now: () => clock });
  const share = await store.create("fixture");

  const reopened = createShareStore({ root, now: () => clock });
  assert.equal((await reopened.resolve(share.token)).status, "ok");

  clock += SHARE_TTL_MS + 1;
  const later = createShareStore({ root, now: () => clock });
  const fresh = await later.create("other");
  const raw = JSON.parse(await readFile(join(root, "shares.json"), "utf8"));
  assert.equal(raw.shares[share.token], undefined);
  assert.equal(raw.shares[fresh.token].designId, "other");
});

/* --------------------------------------------------------------------- api */

test("POST /api/share returns a 24-hour public link", async (t) => {
  const { post, origin } = await startServer(t);
  const response = await post("/design-console/api/share", { id: "fixture" });
  assert.equal(response.status, 200);
  const json = await response.json();
  assert.equal(json.ok, true);
  assert.match(json.data.token, SHARE_TOKEN_PATTERN);
  assert.equal(json.data.url, `https://share.example.com/design/${json.data.token}`);
  assert.equal(Date.parse(json.data.expiresAt) - Date.now() <= SHARE_TTL_MS, true);

  const page = await fetch(`${origin}/design/${json.data.token}`);
  assert.equal(page.status, 200);
});

test("share API honours the configured base and rejects bad input", async (t) => {
  const { post } = await startServer(t, { shareBaseUrl: () => "https://design.example.com" });
  const ok = await (await post("/design-console/api/share", { id: "fixture" })).json();
  assert.equal(ok.data.url.startsWith("https://design.example.com/design/"), true);

  assert.equal((await post("/design-console/api/share", {})).status, 400);
  assert.equal((await post("/design-console/api/share", { id: "missing" })).status, 404);
  assert.equal((await post("/design-console/api/share", { id: "../seeds" })).status, 400);
});

/* -------------------------------------------------------------------- page */

test("share page renders preview and document without leaking library paths", async (t) => {
  const { post, origin, root } = await startServer(t);
  const { data } = await (await post("/design-console/api/share", { id: "fixture" })).json();
  const response = await fetch(`${origin}/design/${data.token}`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.match(response.headers.get("content-security-policy"), /default-src 'none'/);
  const html = await response.text();

  assert.match(html, /Share Fixture/);
  assert.match(html, /组件样张/);
  assert.match(html, /button-primary/);
  assert.match(html, /#3366ff/);
  assert.match(html, /Hello <strong>world<\/strong>/);
  assert.match(html, /data-expires="/);
  assert.match(html, /有效期至/);
  // Provenance and local paths never reach a public page.
  assert.equal(html.includes(root), false);
  assert.equal(html.includes("sourcePath"), false);
  assert.equal(html.includes("seeds"), false);
});

test("share page escapes hostile document text", async (t) => {
  const doc = DOC.replace("name: Share Fixture", 'name: "<script>alert(1)</script>"');
  const { post, origin } = await startServer(t, { doc });
  const { data } = await (await post("/design-console/api/share", { id: "fixture" })).json();
  const html = await (await fetch(`${origin}/design/${data.token}`)).text();
  assert.equal(html.includes("<script>alert(1)</script>"), false);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
});

test("expired links answer 410, unknown and malformed links 404", async (t) => {
  let clock = Date.parse("2026-11-21T00:00:00Z");
  const { post, origin } = await startServer(t, { now: () => clock });
  const { data } = await (await post("/design-console/api/share", { id: "fixture" })).json();

  clock += SHARE_TTL_MS + 1;
  const expired = await fetch(`${origin}/design/${data.token}`);
  assert.equal(expired.status, 410);
  assert.match(await expired.text(), /链接已过期/);

  const unknown = await fetch(`${origin}/design/AAAAAAAAAAAAAAAA`);
  assert.equal(unknown.status, 404);
  assert.match(await unknown.text(), /链接不存在/);

  for (const path of ["/design", "/design/", "/design/short", "/design/AAAAAAAAAAAAAAAA/extra", "/design/%2e%2e"]) {
    assert.equal((await fetch(`${origin}${path}`)).status, 404, path);
  }
});

test("deleted designs answer 404; methods other than GET/HEAD answer 405", async (t) => {
  const { post, origin } = await startServer(t);
  const { data } = await (await post("/design-console/api/share", { id: "fixture" })).json();
  await post("/design-console/api/delete", { id: "fixture" });
  // Delete revokes the shares, so the token is gone entirely.
  const deleted = await fetch(`${origin}/design/${data.token}`);
  assert.equal(deleted.status, 404);
  assert.match(await deleted.text(), /链接不存在/);

  const wrongMethod = await fetch(`${origin}/design/${data.token}`, { method: "POST" });
  assert.equal(wrongMethod.status, 405);

  const head = await fetch(`${origin}/design/${data.token}`, { method: "HEAD" });
  assert.equal(head.status, 404);
  assert.equal((await head.text()).length, 0);
});

test("a design removed outside the API answers 设计已被删除", async (t) => {
  const { post, origin, library } = await startServer(t);
  const { data } = await (await post("/design-console/api/share", { id: "fixture" })).json();
  await rm(join(library.root, "designs", "fixture"), { recursive: true, force: true });
  const deleted = await fetch(`${origin}/design/${data.token}`);
  assert.equal(deleted.status, 404);
  assert.match(await deleted.text(), /设计已被删除/);
});

/* ------------------------------------------------- active state and revoke */

test("activeFor surfaces the newest unexpired share; revoke kills every token", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "dc-share-active-"));
  t.after(async () => rm(root, { recursive: true, force: true }));
  let clock = Date.parse("2026-11-21T00:00:00Z");
  const store = createShareStore({ root, now: () => clock });

  assert.equal(await store.activeFor("fixture"), null);
  assert.equal((await store.activeIndex()).size, 0);

  await store.create("fixture");
  clock += 1000;
  const second = await store.create("fixture");
  const other = await store.create("other");

  const active = await store.activeFor("fixture");
  assert.equal(active.token, second.token);
  assert.deepEqual([...await store.activeIndex()].sort(), ["fixture", "other"]);

  // Past every expiry: nothing is surfaced and the index is empty.
  clock += SHARE_TTL_MS + 1;
  assert.equal(await store.activeFor("fixture"), null);
  assert.equal(await store.activeFor("other"), null);
  assert.equal((await store.activeIndex()).size, 0);

  // Revoke removes every token of one design, leaving other designs alone.
  const a = await store.create("fixture");
  const b = await store.create("fixture");
  const c = await store.create("other");
  const revoked = await store.revokeDesign("fixture");
  assert.equal(revoked.removed, 2);
  assert.equal((await store.resolve(a.token)).status, "unknown");
  assert.equal((await store.resolve(b.token)).status, "unknown");
  assert.equal((await store.resolve(c.token)).status, "ok");
  assert.equal((await store.revokeDesign("fixture")).removed, 0);
  assert.equal((await store.activeFor("other")).token, c.token);
});

test("state and detail expose share state; unshare revokes the link", async (t) => {
  const { post, origin } = await startServer(t);

  const before = await (await fetch(`${origin}/design-console/api/state`)).json();
  assert.equal(before.data.designs[0].shared, false);
  const detailBefore = await (await fetch(`${origin}/design-console/api/design?id=fixture`)).json();
  assert.equal(detailBefore.data.meta.share, null);

  const { data } = await (await post("/design-console/api/share", { id: "fixture" })).json();
  const after = await (await fetch(`${origin}/design-console/api/state`)).json();
  assert.equal(after.data.designs[0].shared, true);
  const detailAfter = await (await fetch(`${origin}/design-console/api/design?id=fixture`)).json();
  assert.deepEqual(detailAfter.data.meta.share, { token: data.token, url: data.url, expiresAt: data.expiresAt });

  // A second share becomes the surfaced active link; the first still resolves.
  const second = await (await post("/design-console/api/share", { id: "fixture" })).json();
  const detailSecond = await (await fetch(`${origin}/design-console/api/design?id=fixture`)).json();
  assert.equal(detailSecond.data.meta.share.token, second.data.token);
  assert.equal((await fetch(`${origin}/design/${data.token}`)).status, 200);

  const unshared = await post("/design-console/api/unshare", { id: "fixture" });
  assert.equal(unshared.status, 200);
  assert.equal((await unshared.json()).data.removed, 2);
  assert.equal((await fetch(`${origin}/design/${data.token}`)).status, 404);
  assert.equal((await fetch(`${origin}/design/${second.data.token}`)).status, 404);
  const detailUnshared = await (await fetch(`${origin}/design-console/api/design?id=fixture`)).json();
  assert.equal(detailUnshared.data.meta.share, null);
  const stateUnshared = await (await fetch(`${origin}/design-console/api/state`)).json();
  assert.equal(stateUnshared.data.designs[0].shared, false);

  assert.equal((await post("/design-console/api/unshare", {})).status, 400);
});

test("renderSharePage handles documents without tokens", async (t) => {
  const { library } = await makeLibrary(t, "---\nname: Plain\n---\n\n# Plain\n\nNo tokens here.\n");
  const detail = await library.getDesign("fixture");
  const html = renderSharePage({
    detail,
    share: { designId: "fixture", createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + SHARE_TTL_MS).toISOString() },
  });
  assert.match(html, /没有可解析的设计 token/);
  assert.match(html, /No tokens here/);
});

test("corpus design with dark theme renders both theme panes", async (t) => {
  const doc = await readFile(join(repoRoot, "designs", "deepseek-harness", "DESIGN.md"), "utf8");
  const { library } = await makeLibrary(t, doc);
  const detail = await library.getDesign("fixture");
  assert.ok(detail.preview.themes.length > 1, "fixture should carry a dark theme");
  const html = renderSharePage({
    detail,
    share: { designId: "fixture", createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + SHARE_TTL_MS).toISOString() },
  });
  assert.match(html, /data-sp-theme="dark"/);
  assert.match(html, /data-sp-theme-pane="dark" hidden/);
  assert.match(html, /组件规格/);
});

test("share pages carry a phone-ready shell", async (t) => {
  const { library } = await makeLibrary(t);
  const detail = await library.getDesign("fixture");
  const html = renderSharePage({
    detail,
    share: { designId: "fixture", createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + SHARE_TTL_MS).toISOString() },
  });
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">/);
  assert.match(html, /<meta name="color-scheme" content="light dark">/);
  assert.match(html, /@media \(max-width:640px\)/);
  assert.match(html, /\.sp-tab\{flex:1 1 0/);
  assert.match(html, /env\(safe-area-inset-bottom,0px\)/);
  assert.match(html, /\.dc-demoGallery\{grid-template-columns:repeat\(auto-fill,minmax\(120px,1fr\)\)\}/);
});
