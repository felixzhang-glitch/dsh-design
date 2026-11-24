/**
 * Share links for designs.
 *
 * Each share is a random 16-character URL-safe token pointing at one design,
 * valid for 24 hours from creation. Shares persist in `shares.json` under the
 * library root so links survive a host restart within their lifetime; expired
 * entries are pruned on every create / resolve. Writes are serialized and land
 * through a temporary file + rename, mirroring the library's own discipline.
 *
 * A share is a live view, not a snapshot: the page resolves the design at read
 * time, so edits show up and a deleted design answers 404.
 */

import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

/** Every share link is valid for 24 hours. */
export const SHARE_TTL_MS = 24 * 60 * 60 * 1000;
/** base64url of 12 random bytes: 16 chars, 96 bits of entropy. */
export const SHARE_TOKEN_PATTERN = /^[A-Za-z0-9_-]{16}$/;

export function newShareToken() {
  return randomBytes(12).toString("base64url");
}

/**
 * @param {{ root: string, ttlMs?: number, now?: () => number }} options
 */
export function createShareStore(options) {
  const root = options.root;
  const ttlMs = options.ttlMs ?? SHARE_TTL_MS;
  const now = options.now ?? (() => Date.now());
  const filePath = join(root, "shares.json");

  /** @type {Map<string, { designId: string, createdAt: string, expiresAt: string }>|null} */
  let entries = null;
  let queue = Promise.resolve();

  function withLock(task) {
    const run = queue.then(task, task);
    queue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  function isExpired(entry) {
    const expires = Date.parse(entry.expiresAt);
    return !Number.isFinite(expires) || now() >= expires;
  }

  async function load() {
    if (entries !== null) return entries;
    const map = new Map();
    try {
      const raw = await readFile(filePath, "utf8");
      const parsed = JSON.parse(raw);
      const shares = parsed !== null && typeof parsed === "object" ? parsed.shares : null;
      if (shares !== null && typeof shares === "object") {
        for (const [token, entry] of Object.entries(shares)) {
          if (!SHARE_TOKEN_PATTERN.test(token)) continue;
          if (entry === null || typeof entry !== "object") continue;
          if (typeof entry.designId !== "string" || entry.designId === "") continue;
          if (typeof entry.createdAt !== "string" || typeof entry.expiresAt !== "string") continue;
          if (isExpired(entry)) continue;
          map.set(token, { designId: entry.designId, createdAt: entry.createdAt, expiresAt: entry.expiresAt });
        }
      }
    } catch {
      // Missing or corrupt file: start empty; the next save rewrites it.
    }
    entries = map;
    return map;
  }

  async function save() {
    await mkdir(root, { recursive: true });
    const shares = {};
    for (const [token, entry] of entries) shares[token] = entry;
    const tmp = join(root, `.shares.json.tmp-${process.pid}-${Date.now()}`);
    await writeFile(tmp, JSON.stringify({ version: 1, shares }, null, 2), "utf8");
    await rename(tmp, filePath);
  }

  /** Drop expired entries; returns true when anything was removed. */
  function prune() {
    let changed = false;
    for (const [token, entry] of entries) {
      if (isExpired(entry)) {
        entries.delete(token);
        changed = true;
      }
    }
    return changed;
  }

  return {
    filePath,

    /**
     * Mint a fresh 24-hour link for a design. Every call creates a new token,
     * so each shared link carries its own full 24-hour window.
     * @param {string} designId
     */
    async create(designId) {
      await load();
      return withLock(async () => {
        prune();
        let token = newShareToken();
        while (entries.has(token)) token = newShareToken();
        const createdAt = new Date(now()).toISOString();
        const expiresAt = new Date(now() + ttlMs).toISOString();
        const entry = { designId, createdAt, expiresAt };
        entries.set(token, entry);
        await save();
        return { token, ...entry };
      });
    },

    /**
     * Look a token up.
     * @param {string} token
     * @returns {Promise<{ status: "ok", entry: { designId: string, createdAt: string, expiresAt: string } } | { status: "expired" } | { status: "unknown" }>}
     */
    async resolve(token) {
      if (typeof token !== "string" || !SHARE_TOKEN_PATTERN.test(token)) return { status: "unknown" };
      await load();
      return withLock(async () => {
        const entry = entries.get(token);
        if (entry === undefined) {
          if (prune()) await save();
          return { status: "unknown" };
        }
        if (isExpired(entry)) {
          entries.delete(token);
          await save();
          return { status: "expired" };
        }
        if (prune()) await save();
        return { status: "ok", entry };
      });
    },

    /**
     * The newest unexpired share for a design, or null. Older links of the
     * same design stay valid until their own expiry; this is the one the
     * console surfaces as "the" active link.
     * @param {string} designId
     */
    async activeFor(designId) {
      await load();
      return withLock(async () => {
        if (prune()) await save();
        let best = null;
        for (const [token, entry] of entries) {
          if (entry.designId !== designId) continue;
          if (best === null || Date.parse(entry.createdAt) > Date.parse(best.entry.createdAt)) best = { token, entry };
        }
        return best;
      });
    },

    /** Set of design ids that currently have at least one unexpired share. */
    async activeIndex() {
      await load();
      return withLock(async () => {
        if (prune()) await save();
        const ids = new Set();
        for (const entry of entries.values()) ids.add(entry.designId);
        return ids;
      });
    },

    /**
     * Revoke every share of a design (all tokens stop working immediately).
     * @param {string} designId
     */
    async revokeDesign(designId) {
      await load();
      return withLock(async () => {
        let removed = 0;
        for (const [token, entry] of entries) {
          if (entry.designId === designId) {
            entries.delete(token);
            removed += 1;
          }
        }
        if (removed > 0) await save();
        return { removed };
      });
    },
  };
}
