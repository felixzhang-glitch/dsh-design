import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { createLibrary } from "../lib/library.js";
import { createApiHandler } from "../lib/api.js";
import { DESIGNS_ZH } from "../lib/designs-zh.js";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

const PREFIX = "/design-console";

const DOC = `---
name: Api Fixture
description: Served over HTTP.
colors:
  canvas: "#ffffff"
  ink: "#111111"
  primary: "#3366ff"
---
# Api Fixture
`;

async function startServer(t) {
  const root = await mkdtemp(join(tmpdir(), "dc-api-test-"));
  const seedDir = join(root, "seeds");
  await mkdir(join(seedDir, "fixture"), { recursive: true });
  await writeFile(join(seedDir, "fixture", "DESIGN.md"), DOC);
  const library = createLibrary({ libraryRoot: join(root, "library"), seedPaths: [seedDir], autoSeed: true });
  const server = createServer(createApiHandler(library, { prefix: PREFIX }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const origin = `http://127.0.0.1:${port}`;
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await rm(root, { recursive: true, force: true });
  });
  const request = async (path, init) => {
    const response = await fetch(`${origin}${PREFIX}${path}`, init);
    const text = await response.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
    return { response, text, json };
  };
  const post = (path, body) =>
    request(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  return { request, post, origin };
}

test("serves state, detail and download", async (t) => {
  const { request, origin } = await startServer(t);

  const state = await request("/api/state");
  assert.equal(state.response.status, 200);
  assert.equal(state.json.ok, true);
  assert.equal(state.json.data.counts.total, 1);
  assert.equal(state.json.data.designs[0].id, "fixture");

  const detail = await request("/api/design?id=fixture");
  assert.equal(detail.json.data.meta.name, "Api Fixture");
  assert.equal(detail.json.data.preview.themes[0].theme.accent, "#3366ff");
  assert.ok(detail.json.data.markdown.includes("Api Fixture"));

  const download = await fetch(`${origin}${PREFIX}/api/download?id=fixture`);
  assert.equal(download.headers.get("content-type"), "text/markdown; charset=utf-8");
  assert.match(download.headers.get("content-disposition"), /attachment; filename="Api Fixture\.md"/);
  assert.equal(await download.text(), DOC);
});

test("serves Chinese summary and description over HTTP for corpus designs", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "dc-api-zh-"));
  const seedDir = join(root, "seeds");
  await mkdir(join(seedDir, "1win"), { recursive: true });
  await writeFile(join(seedDir, "1win", "DESIGN.md"), await readFile(join(repoRoot, "designs", "1win", "DESIGN.md"), "utf8"));
  const library = createLibrary({ libraryRoot: join(root, "library"), seedPaths: [seedDir], autoSeed: true });
  const server = createServer(createApiHandler(library, { prefix: PREFIX }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await rm(root, { recursive: true, force: true });
  });

  const state = await (await fetch(`${origin}${PREFIX}/api/state`)).json();
  const record = state.data.designs.find((design) => design.id === "1win");
  assert.equal(record.summaryZh, DESIGNS_ZH["1win"].summary);

  const detail = await (await fetch(`${origin}${PREFIX}/api/design?id=1win`)).json();
  assert.equal(detail.data.meta.descriptionZh, DESIGNS_ZH["1win"].description);
  assert.equal(detail.data.meta.summaryZh, DESIGNS_ZH["1win"].summary);
});

test("upload, save, favourite and delete round trip", async (t) => {
  const { post, request } = await startServer(t);

  const upload = await post("/api/upload", {
    filename: "new-one.md",
    content: `---\nname: New One\ndescription: Uploaded.\ncolors:\n  canvas: "#000000"\n  ink: "#ffffff"\n  primary: "#ff0055"\n---\n`,
  });
  assert.equal(upload.response.status, 200);
  assert.equal(upload.json.data.created, true);
  const id = upload.json.data.id;
  assert.equal(id, "new-one");

  const duplicate = await post("/api/upload", {
    filename: "copy.md",
    content: `---\nname: New One\ndescription: Uploaded.\ncolors:\n  canvas: "#000000"\n  ink: "#ffffff"\n  primary: "#ff0055"\n---\n`,
  });
  assert.equal(duplicate.json.data.id, id);
  assert.equal(duplicate.json.data.created, false);

  const save = await post("/api/save", { id, markdown: `---\nname: New One v2\n---\n\n# New One v2\n` });
  assert.equal(save.json.data.meta.name, "New One v2");

  const favorite = await post("/api/meta", { id, favorite: true });
  assert.deepEqual(favorite.json.data, { id, favorite: true });
  const state = await request("/api/state");
  assert.equal(state.json.data.designs.find((design) => design.id === id).favorite, true);

  const removed = await post("/api/delete", { id });
  assert.equal(removed.json.data.id, id);
  const after = await request("/api/state");
  assert.equal(after.json.data.counts.total, 1);
});

test("save round-trips the markdown exactly", async (t) => {
  const { post, origin } = await startServer(t);
  const markdown = "---\nname: Exact\n---\n\n# Exact\n\nline\n\n\n";
  const saved = await post("/api/save", { id: "fixture", markdown });
  assert.equal(saved.json.data.markdown, markdown);
  const download = await fetch(`${origin}${PREFIX}/api/download?id=fixture`);
  assert.equal(await download.text(), markdown);
});

test("import is idempotent over HTTP", async (t) => {
  const { post } = await startServer(t);
  const result = await post("/api/import", {});
  assert.equal(result.json.data.imported, 0);
  assert.equal(result.json.data.skipped, 1);
});

test("rejects unknown routes, bad input and oversized files", async (t) => {
  const { request, post, origin } = await startServer(t);

  const unknown = await request("/api/nope");
  assert.equal(unknown.response.status, 404);

  const noId = await request("/api/design");
  assert.equal(noId.response.status, 400);

  const missing = await request("/api/design?id=missing");
  assert.equal(missing.response.status, 404);

  const traversal = await request("/api/design?id=..%2Fseeds");
  assert.equal(traversal.response.status, 400);

  const wrongMethod = await fetch(`${origin}${PREFIX}/api/state`, { method: "PUT" });
  assert.equal(wrongMethod.status, 405);

  const wrongType = await post("/api/upload", { filename: "notes.txt", content: "hello" });
  assert.equal(wrongType.response.status, 400);

  const tooLarge = await post("/api/upload", { filename: "big.md", content: "x".repeat(600 * 1024) });
  assert.equal(tooLarge.response.status, 413);

  const hugeBody = await fetch(`${origin}${PREFIX}/api/upload`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ filename: "huge.md", content: "x".repeat(1100 * 1024) }),
  });
  assert.equal(hugeBody.status, 413);

  const malformed = await fetch(`${origin}${PREFIX}/api/upload`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{not json",
  });
  assert.equal(malformed.status, 400);
});