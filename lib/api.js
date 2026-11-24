/**
 * JSON API and file download for the design console.
 *
 * The Client half never sees a filesystem path it can choose: ids are validated
 * by the library, and every error carries an explicit status. Bodies are capped
 * before parsing so a malformed upload cannot exhaust memory.
 */

import { LibraryError, MAX_BODY_BYTES } from "./library.js";

const JSON_TYPE = "application/json; charset=utf-8";
const NO_STORE = { "cache-control": "no-store" };

function sendJson(res, status, body, extra = {}) {
  const text = JSON.stringify(body);
  res.writeHead(status, {
    ...NO_STORE,
    ...extra,
    "content-type": JSON_TYPE,
    "content-length": Buffer.byteLength(text, "utf8"),
  });
  res.end(text);
}

function ok(res, data) {
  sendJson(res, 200, { ok: true, data });
}

function fail(res, status, message) {
  sendJson(res, status, { ok: false, error: message });
}

function requireString(value, message) {
  if (typeof value !== "string" || value.trim() === "") throw new LibraryError(message, 400);
  return value.trim();
}

/** Validate without trimming: markdown must round-trip byte for byte. */
function requireText(value, message) {
  if (typeof value !== "string" || value.trim() === "") throw new LibraryError(message, 400);
  return value;
}

async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new LibraryError("请求体超过 1 MB", 413);
    chunks.push(chunk);
  }
  if (size === 0) return {};
  let parsed;
  try {
    parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new LibraryError("JSON 格式不正确", 400);
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new LibraryError("请求体必须是 JSON 对象", 400);
  }
  return parsed;
}

function downloadHeader(filename) {
  const name = String(filename);
  const withSuffix = /\.md$/i.test(name) ? name : `${name}.md`;
  const ascii = withSuffix.replace(/[^\x20-\x7e]/g, "").replace(/["\\]/g, "").trim();
  const fallback = ascii.replace(/\.md$/i, "") === "" ? "DESIGN.md" : ascii;
  return `attachment; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(withSuffix)}`;
}

function sendDownload(res, file) {
  const buffer = Buffer.from(file.content, "utf8");
  res.writeHead(200, {
    ...NO_STORE,
    "content-type": "text/markdown; charset=utf-8",
    "content-disposition": downloadHeader(file.filename ?? `${file.name}.md`),
    "content-length": buffer.length,
  });
  res.end(buffer);
}

/**
 * @param {ReturnType<import("./library.js").createLibrary>} library
 * @param {{ prefix?: string, shares?: ReturnType<import("./share.js").createShareStore>, shareBaseUrl?: () => string }} [options]
 */
export function createApiHandler(library, options = {}) {
  const prefix = options.prefix ?? "/design-console";
  const shares = options.shares ?? null;
  const shareBaseUrl = options.shareBaseUrl ?? (() => "http://127.0.0.1:3080");

  /** Public shape of the newest active share, or null. */
  const shareInfo = (active) =>
    active === null
      ? null
      : { token: active.token, url: `${shareBaseUrl()}/design/${active.token}`, expiresAt: active.entry.expiresAt };

  return async function handler(req, res) {
    const method = (req.method ?? "GET").toUpperCase();
    if (method !== "GET" && method !== "POST") {
      sendJson(res, 405, { ok: false, error: "Method not allowed" }, { allow: "GET, POST" });
      return;
    }

    let url;
    try {
      url = new URL(req.url ?? "/", "http://localhost");
    } catch {
      fail(res, 400, "URL 不合法");
      return;
    }
    const rest = url.pathname.startsWith(prefix) ? url.pathname.slice(prefix.length) : url.pathname;

    try {
      if (method === "GET") {
        if (rest === "/api/state") {
          const data = await library.listDesigns();
          if (shares !== null) {
            const active = await shares.activeIndex();
            data.designs = data.designs.map((design) => ({ ...design, shared: active.has(design.id) }));
          }
          ok(res, data);
          return;
        }
        if (rest === "/api/design") {
          const id = requireString(url.searchParams.get("id"), "缺少 id");
          const data = await library.getDesign(id);
          if (shares !== null) data.meta.share = shareInfo(await shares.activeFor(id));
          ok(res, data);
          return;
        }
        if (rest === "/api/download") {
          const id = requireString(url.searchParams.get("id"), "缺少 id");
          sendDownload(res, await library.download(id));
          return;
        }
        fail(res, 404, "Not found");
        return;
      }

      if (rest === "/api/import") {
        ok(res, await library.importSeeds());
        return;
      }
      if (rest === "/api/upload") {
        const body = await readJsonBody(req);
        ok(res, await library.importText({
          filename: requireString(body.filename, "缺少文件名"),
          content: requireText(body.content, "缺少文件内容"),
          replaceId: typeof body.replaceId === "string" && body.replaceId !== "" ? body.replaceId : undefined,
        }));
        return;
      }
      if (rest === "/api/save") {
        const body = await readJsonBody(req);
        ok(res, await library.saveMarkdown(
          requireString(body.id, "缺少 id"),
          requireText(body.markdown, "缺少 markdown"),
        ));
        return;
      }
      if (rest === "/api/meta") {
        const body = await readJsonBody(req);
        ok(res, await library.setFavorite(requireString(body.id, "缺少 id"), body.favorite === true));
        return;
      }
      if (rest === "/api/share") {
        if (shares === null) {
          fail(res, 501, "分享功能未启用");
          return;
        }
        const body = await readJsonBody(req);
        const id = requireString(body.id, "缺少 id");
        await library.getDesign(id);
        const share = await shares.create(id);
        ok(res, { token: share.token, url: `${shareBaseUrl()}/design/${share.token}`, expiresAt: share.expiresAt });
        return;
      }
      if (rest === "/api/unshare") {
        if (shares === null) {
          fail(res, 501, "分享功能未启用");
          return;
        }
        const body = await readJsonBody(req);
        ok(res, await shares.revokeDesign(requireString(body.id, "缺少 id")));
        return;
      }
      if (rest === "/api/delete") {
        const body = await readJsonBody(req);
        const id = requireString(body.id, "缺少 id");
        const result = await library.removeDesign(id);
        if (shares !== null) await shares.revokeDesign(id);
        ok(res, result);
        return;
      }
      fail(res, 404, "Not found");
    } catch (error) {
      if (error instanceof LibraryError) {
        fail(res, error.status, error.message);
        return;
      }
      console.error("[design-console] request failed:", error);
      fail(res, 500, "内部错误");
    }
  };
}