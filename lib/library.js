/**
 * The local design library.
 *
 * `designs/<id>/DESIGN.md` is the only source of truth; `library.json` holds
 * provenance and the favourite flag. A file copied in by hand is adopted on the
 * next scan, and deleting a directory removes the entry everywhere.
 *
 * Writes are serialized in-process and land through a temporary file + rename,
 * so a crash never leaves a half-written document. Every path is resolved under
 * the library root and re-checked before use.
 */

import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { parseDesignDoc } from "./design.js";
import { DESIGNS_ZH } from "./designs-zh.js";

export const MAX_FILE_BYTES = 512 * 1024;
export const MAX_BODY_BYTES = 1024 * 1024;
export const ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/;

export class LibraryError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "LibraryError";
    this.status = status;
  }
}

const HASH_RE = /^[0-9a-f]{64}$/;

function sha256(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function nowIso() {
  return new Date().toISOString();
}

function isMarkdownName(name) {
  return /\.(md|markdown)$/i.test(name);
}

function stem(name) {
  return String(name).replace(/\.(md|markdown)$/i, "").replace(/[\\/]+/g, " ").trim();
}

export function slugify(text) {
  const normalized = String(text ?? "")
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 56)
    .replace(/-+$/g, "");
  return normalized;
}

function displaySource(sourcePath) {
  if (typeof sourcePath !== "string" || sourcePath === "") return "";
  const parts = sourcePath.split(/[\\/]/).filter(Boolean);
  return parts.slice(-2).join("/");
}

/**
 * @param {{ libraryRoot: string, seedPaths: string[], autoSeed: boolean }} config
 */
export function createLibrary(config) {
  const root = resolve(config.libraryRoot);
  const designsRoot = join(root, "designs");
  const metaPath = join(root, "library.json");

  /** @type {Map<string, { mtimeMs: number, size: number, record: object, markdown: string }>} */
  const cache = new Map();
  /** @type {{ version: number, seededAt: string|null, designs: Record<string, object> }} */
  let libraryMeta = { version: 1, seededAt: null, designs: {} };
  const warnings = [];
  let queue = Promise.resolve();
  let bootPromise = null;

  function withLock(task) {
    const run = queue.then(task, task);
    queue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  function designDir(id) {
    if (typeof id !== "string" || !ID_PATTERN.test(id)) {
      throw new LibraryError("无效的设计 id", 400);
    }
    const target = join(designsRoot, id);
    const rel = relative(designsRoot, target);
    if (rel === "" || rel.startsWith("..") || isAbsolute(rel) || rel.includes(sep)) {
      throw new LibraryError("拒绝访问库目录之外的路径", 400);
    }
    return target;
  }

  function designFile(id) {
    return join(designDir(id), "DESIGN.md");
  }

  async function isFile(path) {
    try {
      const info = await stat(path);
      return info.isFile();
    } catch {
      return false;
    }
  }

  async function loadMeta() {
    try {
      const raw = await readFile(metaPath, "utf8");
      const parsed = JSON.parse(raw);
      if (parsed !== null && typeof parsed === "object" && parsed.designs !== null && typeof parsed.designs === "object") {
        return {
          version: 1,
          seededAt: typeof parsed.seededAt === "string" ? parsed.seededAt : null,
          designs: parsed.designs,
        };
      }
    } catch (error) {
      if (error?.code !== "ENOENT") warnings.push("library-meta-rebuilt");
    }
    return { version: 1, seededAt: null, designs: {} };
  }

  async function saveMeta() {
    const tmp = join(root, `.library.json.tmp-${process.pid}-${Date.now()}`);
    await writeFile(tmp, JSON.stringify(libraryMeta, null, 2), "utf8");
    await rename(tmp, metaPath);
  }

  function statusOf(id) {
    const entry = libraryMeta.designs[id];
    return {
      favorite: entry?.favorite === true,
      sourceKind: typeof entry?.sourceKind === "string" ? entry.sourceKind : "manual",
      sourcePath: typeof entry?.sourcePath === "string" ? entry.sourcePath : null,
      importedAt: typeof entry?.importedAt === "string" ? entry.importedAt : null,
      sha256: typeof entry?.sha256 === "string" && HASH_RE.test(entry.sha256) ? entry.sha256 : null,
    };
  }

  async function readRecord(id, info, markdown) {
    const doc = parseDesignDoc(markdown, { preview: false });
    const status = statusOf(id);
    return {
      id,
      name: doc.meta.name || id,
      summary: doc.meta.summary,
      summaryZh: DESIGNS_ZH[id]?.summary ?? null,
      version: doc.meta.version,
      hasTokens: doc.meta.hasTokens,
      tokenSource: doc.meta.tokenSource,
      bytes: Buffer.byteLength(markdown, "utf8"),
      updatedAt: new Date(info.mtimeMs).toISOString(),
      importedAt: status.importedAt ?? new Date(info.birthtimeMs || info.mtimeMs).toISOString(),
      favorite: status.favorite,
      sourceKind: status.sourceKind,
      sourcePath: status.sourcePath,
      sourceLabel: displaySource(status.sourcePath),
      sha256: status.sha256,
    };
  }

  /** Read every design directory, reusing records whose file did not change. */
  async function scan() {
    await mkdir(designsRoot, { recursive: true });
    const entries = await readdir(designsRoot, { withFileTypes: true });
    const seen = new Set();
    const designs = [];
    for (const entry of entries) {
      if (!entry.isDirectory() || !ID_PATTERN.test(entry.name)) continue;
      const id = entry.name;
      const file = join(designsRoot, id, "DESIGN.md");
      let info;
      try {
        info = await stat(file);
      } catch {
        continue;
      }
      if (!info.isFile()) continue;
      seen.add(id);
      const hit = cache.get(id);
      if (hit !== undefined && hit.mtimeMs === info.mtimeMs && hit.size === info.size) {
        designs.push({ ...hit.record, ...statusOf(id) });
        continue;
      }
      const markdown = await readFile(file, "utf8").catch(() => null);
      if (markdown === null) continue;
      const record = await readRecord(id, info, markdown);
      cache.set(id, { mtimeMs: info.mtimeMs, size: info.size, record, markdown });
      designs.push(record);
    }
    for (const id of [...cache.keys()]) {
      if (!seen.has(id)) cache.delete(id);
    }
    for (const id of Object.keys(libraryMeta.designs)) {
      if (!seen.has(id)) delete libraryMeta.designs[id];
    }
    designs.sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
    return designs;
  }

  async function readDetail(id) {
    const file = designFile(id);
    let markdown;
    try {
      markdown = await readFile(file, "utf8");
    } catch {
      throw new LibraryError("设计不存在", 404);
    }
    const info = await stat(file);
    const doc = parseDesignDoc(markdown);
    const status = statusOf(id);
    return {
      meta: {
        id,
        name: doc.meta.name || id,
        summary: doc.meta.summary,
        summaryZh: DESIGNS_ZH[id]?.summary ?? null,
        description: doc.meta.description,
        descriptionZh: DESIGNS_ZH[id]?.description ?? null,
        version: doc.meta.version,
        tokenSource: doc.meta.tokenSource,
        hasTokens: doc.meta.hasTokens,
        bytes: Buffer.byteLength(markdown, "utf8"),
        lines: markdown.split(/\r?\n/).length,
        updatedAt: new Date(info.mtimeMs).toISOString(),
        importedAt: status.importedAt,
        favorite: status.favorite,
        sourceKind: status.sourceKind,
        sourcePath: status.sourcePath,
        sourceLabel: displaySource(status.sourcePath),
      },
      markdown,
      tokens: doc.tokens,
      preview: doc.preview,
      warnings: doc.warnings,
    };
  }

  async function writeDesign(id, content) {
    const dir = designDir(id);
    await mkdir(dir, { recursive: true });
    const tmp = join(dir, `.DESIGN.md.tmp-${process.pid}-${Date.now()}`);
    await writeFile(tmp, content, "utf8");
    await rename(tmp, join(dir, "DESIGN.md"));
    cache.delete(id);
  }

  async function uniqueId(base) {
    const seed = slugify(base);
    let candidate = seed === "" ? `design-${sha256(String(base)).slice(0, 8)}` : seed;
    let suffix = 2;
    while (true) {
      try {
        await stat(join(designsRoot, candidate));
      } catch {
        return candidate;
      }
      candidate = `${seed === "" ? "design" : seed}-${suffix}`;
      suffix += 1;
    }
  }

  async function hashIndex() {
    const index = new Map();
    for (const [id, hit] of cache.entries()) {
      index.set(sha256(hit.markdown), id);
    }
    return index;
  }

  async function remember(id, sourceKind, sourcePath, hash, favorite = false) {
    const previous = libraryMeta.designs[id];
    libraryMeta.designs[id] = {
      sourceKind,
      sourcePath,
      importedAt: typeof previous?.importedAt === "string" ? previous.importedAt : nowIso(),
      favorite: typeof previous?.favorite === "boolean" ? previous.favorite : favorite,
      sha256: hash,
    };
  }

  async function importSeedsLocked() {
    const result = { imported: 0, skipped: 0, warnings: [] };
    const hashOf = new Map();
    for (const entry of await scan()) {
      const hit = cache.get(entry.id);
      const hash = hit === undefined ? entry.sha256 : sha256(hit.markdown);
      if (hash !== null) hashOf.set(hash, entry.id);
    }

    for (const seedPath of config.seedPaths) {
      let info;
      try {
        info = await stat(seedPath);
      } catch {
        result.warnings.push({ code: "seed-missing", path: seedPath });
        continue;
      }
      const files = [];
      if (info.isFile()) {
        if (isMarkdownName(seedPath)) {
          files.push({ file: seedPath, base: stem(seedPath.split(/[\\/]/).pop()), preferDocName: true });
        }
      } else if (info.isDirectory()) {
        const list = await readdir(seedPath, { withFileTypes: true }).catch(() => []);
        for (const entry of list) {
          if (!entry.isDirectory()) continue;
          const candidate = join(seedPath, entry.name, "DESIGN.md");
          if (await isFile(candidate)) files.push({ file: candidate, base: entry.name, preferDocName: false });
        }
        const rootDesign = join(seedPath, "DESIGN.md");
        if (await isFile(rootDesign)) {
          files.push({
            file: rootDesign,
            base: seedPath.split(/[\\/]/).filter(Boolean).pop(),
            preferDocName: true,
          });
        }
      } else {
        result.warnings.push({ code: "seed-unsupported", path: seedPath });
        continue;
      }

      for (const candidate of files) {
        let content;
        try {
          content = await readFile(candidate.file, "utf8");
        } catch {
          result.warnings.push({ code: "seed-unreadable", path: candidate.file });
          continue;
        }
        if (Buffer.byteLength(content, "utf8") > MAX_FILE_BYTES) {
          result.warnings.push({ code: "seed-too-large", path: candidate.file });
          continue;
        }
        const hash = sha256(content);
        if (hashOf.has(hash)) {
          result.skipped += 1;
          continue;
        }
        const doc = parseDesignDoc(content, { preview: false });
        const base = candidate.preferDocName ? doc.meta.name || candidate.base : candidate.base;
        const id = await uniqueId(base || doc.meta.name);
        await writeDesign(id, content);
        await remember(id, "seed", candidate.file, hash);
        hashOf.set(hash, id);
        result.imported += 1;
      }
    }
    await saveMeta();
    return result;
  }

  async function bootstrap() {
    await mkdir(designsRoot, { recursive: true });
    libraryMeta = await loadMeta();
    let existing = [];
    try {
      existing = await scan();
    } catch (error) {
      warnings.push("library-scan-failed");
      throw error;
    }

    const seeds = await sourceStatus();
    const reachable = seeds.some((entry) => entry.kind === "file" || entry.kind === "dir");
    if (config.autoSeed && libraryMeta.seededAt === null && existing.length === 0 && reachable) {
      const result = await importSeedsLocked();
      libraryMeta.seededAt = nowIso();
      await saveMeta();
      if (result.imported === 0 && result.warnings.length > 0) warnings.push("seed-empty");
    } else if (libraryMeta.seededAt === null && existing.length > 0) {
      libraryMeta.seededAt = nowIso();
      await saveMeta();
    }
  }

  async function sourceStatus() {
    const list = [];
    for (const seedPath of config.seedPaths) {
      try {
        const info = await stat(seedPath);
        list.push({ path: seedPath, kind: info.isDirectory() ? "dir" : info.isFile() ? "file" : "other" });
      } catch {
        list.push({ path: seedPath, kind: "missing" });
      }
    }
    return list;
  }

  const ensureReady = () => {
    if (bootPromise === null) {
      bootPromise = bootstrap().catch((error) => {
        warnings.push("library-bootstrap-failed");
        throw error;
      });
    }
    return bootPromise;
  };

  return {
    root,
    /** Wait for the first scan / auto-seed pass. */
    ready: ensureReady,

    async listDesigns() {
      await ensureReady();
      const designs = await scan();
      const counts = {
        total: designs.length,
        withTokens: designs.filter((design) => design.hasTokens).length,
        structured: designs.filter((design) => design.hasTokens && design.tokenSource !== "inferred").length,
        inferred: designs.filter((design) => design.tokenSource === "inferred").length,
        favorites: designs.filter((design) => design.favorite).length,
      };
      return {
        libraryRoot: root,
        designs,
        counts,
        seededAt: libraryMeta.seededAt,
        seedPaths: await sourceStatus(),
        warnings: [...new Set(warnings)],
      };
    },

    async getDesign(id) {
      await ensureReady();
      return readDetail(id);
    },

    async importSeeds() {
      await ensureReady();
      return withLock(() => importSeedsLocked());
    },

    async importText({ filename, content, replaceId }) {
      await ensureReady();
      if (typeof content !== "string" || content.trim() === "") {
        throw new LibraryError("文件内容为空", 400);
      }
      if (Buffer.byteLength(content, "utf8") > MAX_FILE_BYTES) {
        throw new LibraryError("文件超过 512 KB", 413);
      }
      const name = typeof filename === "string" && filename.trim() !== "" ? filename.trim() : "DESIGN.md";
      if (!isMarkdownName(name)) throw new LibraryError("只接受 .md 文件", 400);

      return withLock(async () => {
        if (typeof replaceId === "string" && replaceId !== "") {
          designDir(replaceId);
          await stat(designFile(replaceId)).catch(() => {
            throw new LibraryError("设计不存在", 404);
          });
          const doc = parseDesignDoc(content, { preview: false });
          await writeDesign(replaceId, content);
          await remember(replaceId, "upload", name, sha256(content));
          await saveMeta();
          return { id: replaceId, created: false, name: doc.meta.name || replaceId };
        }

        await scan();
        const hash = sha256(content);
        const existing = await hashIndex();
        const duplicate = existing.get(hash);
        if (duplicate !== undefined) {
          return { id: duplicate, created: false, name: cache.get(duplicate)?.record.name ?? duplicate };
        }

        const doc = parseDesignDoc(content, { preview: false });
        const id = await uniqueId(doc.meta.name || stem(name));
        await writeDesign(id, content);
        await remember(id, "upload", name, hash);
        await saveMeta();
        return { id, created: true, name: doc.meta.name || id };
      });
    },

    async saveMarkdown(id, markdown) {
      await ensureReady();
      if (typeof markdown !== "string" || markdown.trim() === "") {
        throw new LibraryError("内容为空", 400);
      }
      if (Buffer.byteLength(markdown, "utf8") > MAX_FILE_BYTES) {
        throw new LibraryError("文件超过 512 KB", 413);
      }
      return withLock(async () => {
        designDir(id);
        await stat(designFile(id)).catch(() => {
          throw new LibraryError("设计不存在", 404);
        });
        await writeDesign(id, markdown);
        const existing = libraryMeta.designs[id];
        libraryMeta.designs[id] = {
          sourceKind: existing?.sourceKind ?? "manual",
          sourcePath: existing?.sourcePath ?? null,
          importedAt: existing?.importedAt ?? nowIso(),
          favorite: existing?.favorite === true,
          sha256: sha256(markdown),
        };
        await saveMeta();
        return readDetail(id);
      });
    },

    async setFavorite(id, favorite) {
      await ensureReady();
      if (typeof favorite !== "boolean") throw new LibraryError("favorite 必须是布尔值", 400);
      return withLock(async () => {
        designDir(id);
        await stat(designFile(id)).catch(() => {
          throw new LibraryError("设计不存在", 404);
        });
        const previous = libraryMeta.designs[id] ?? {};
        libraryMeta.designs[id] = {
          sourceKind: previous.sourceKind ?? "manual",
          sourcePath: previous.sourcePath ?? null,
          importedAt: previous.importedAt ?? nowIso(),
          favorite,
          sha256: previous.sha256 ?? null,
        };
        await saveMeta();
        return { id, favorite };
      });
    },

    async removeDesign(id) {
      await ensureReady();
      return withLock(async () => {
        const dir = designDir(id);
        await stat(dir).catch(() => {
          throw new LibraryError("设计不存在", 404);
        });
        await rm(dir, { recursive: true, force: true });
        delete libraryMeta.designs[id];
        cache.delete(id);
        await saveMeta();
        return { id };
      });
    },

    async download(id) {
      await ensureReady();
      const content = await readFile(designFile(id), "utf8").catch(() => {
        throw new LibraryError("设计不存在", 404);
      });
      const doc = parseDesignDoc(content, { preview: false });
      return { filename: `${doc.meta.name || id}.md`, name: doc.meta.name || id, content };
    },
  };
}