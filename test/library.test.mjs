import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { createLibrary } from "../lib/library.js";
import { DESIGNS_ZH } from "../lib/designs-zh.js";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

const ALPHA = `---
name: Alpha System
description: The first fixture system.
colors:
  canvas: "#ffffff"
  ink: "#111111"
  primary: "#3366ff"
---
# Alpha
`;

const BETA = `# Beta System

## Color Palette & Roles

### Primary
- **Beta Green** (\`#00aa55\`): Primary CTA, brand accent
- **Near Black** (\`#101010\`): Primary text
- **White** (\`#ffffff\`): Page background
`;

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), "dc-library-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const seedDir = join(root, "seeds");
  await mkdir(join(seedDir, "alpha"), { recursive: true });
  await mkdir(join(seedDir, "beta"), { recursive: true });
  await writeFile(join(seedDir, "alpha", "DESIGN.md"), ALPHA);
  await writeFile(join(seedDir, "beta", "DESIGN.md"), BETA);
  const libraryRoot = join(root, "library");
  const library = createLibrary({ libraryRoot, seedPaths: [seedDir], autoSeed: true });
  return { root, seedDir, libraryRoot, library };
}

test("seeds once and lists the documents", async (t) => {
  const { library, libraryRoot } = await fixture(t);
  const state = await library.listDesigns();
  assert.equal(state.libraryRoot, libraryRoot);
  assert.equal(state.counts.total, 2);
  assert.equal(state.counts.structured, 1);
  assert.equal(state.counts.inferred, 1);
  assert.ok(typeof state.seededAt === "string");
  const alpha = state.designs.find((design) => design.id === "alpha");
  assert.equal(alpha.name, "Alpha System");
  assert.equal(alpha.sourceKind, "seed");
  assert.equal(alpha.hasTokens, true);
  const beta = state.designs.find((design) => design.id === "beta");
  assert.equal(beta.name, "Beta System");
  assert.equal(beta.tokenSource, "inferred");
});

test("exposes Chinese summary and description for corpus designs", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "dc-library-zh-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const seedDir = join(root, "seeds");
  await mkdir(join(seedDir, "1win"), { recursive: true });
  const corpus = await readFile(join(repoRoot, "designs", "1win", "DESIGN.md"), "utf8");
  await writeFile(join(seedDir, "1win", "DESIGN.md"), corpus);
  const library = createLibrary({ libraryRoot: join(root, "library"), seedPaths: [seedDir], autoSeed: true });

  const state = await library.listDesigns();
  const record = state.designs.find((design) => design.id === "1win");
  assert.equal(record.summaryZh, DESIGNS_ZH["1win"].summary);

  const detail = await library.getDesign("1win");
  assert.equal(detail.meta.summaryZh, DESIGNS_ZH["1win"].summary);
  assert.equal(detail.meta.descriptionZh, DESIGNS_ZH["1win"].description);
  // The original English fields are preserved alongside the translation.
  assert.ok(detail.meta.description.length > 0);
  assert.notEqual(detail.meta.description, detail.meta.descriptionZh);
});

test("leaves Chinese fields null for designs without a translation", async (t) => {
  const { library } = await fixture(t);
  const state = await library.listDesigns();
  const alpha = state.designs.find((design) => design.id === "alpha");
  assert.equal(alpha.summaryZh, null);
  const detail = await library.getDesign("alpha");
  assert.equal(detail.meta.summaryZh, null);
  assert.equal(detail.meta.descriptionZh, null);
});

test("re-import is idempotent", async (t) => {
  const { library } = await fixture(t);
  await library.listDesigns();
  const result = await library.importSeeds();
  assert.deepEqual(result.imported, 0);
  assert.deepEqual(result.skipped, 2);
  assert.deepEqual(result.warnings, []);
});

test("upload, dedupe, replace, save and favourite", async (t) => {
  const { library } = await fixture(t);
  await library.listDesigns();

  const content = `---\nname: Gamma Pack\ndescription: Third fixture.\ncolors:\n  canvas: "#ffffff"\n  ink: "#000000"\n  primary: "#ff0066"\n---\n`;
  const created = await library.importText({ filename: "gamma.md", content });
  assert.equal(created.created, true);
  assert.equal(created.id, "gamma-pack");

  const duplicate = await library.importText({ filename: "gamma-copy.md", content });
  assert.equal(duplicate.created, false);
  assert.equal(duplicate.id, created.id);

  const replaced = await library.importText({ filename: "replacement.md", content: content.replace("Third fixture.", "Replaced."), replaceId: created.id });
  assert.equal(replaced.id, created.id);
  assert.equal(replaced.created, false);

  const saved = await library.saveMarkdown(created.id, `---\nname: Gamma Pack v2\ndescription: Edited.\ncolors:\n  canvas: "#000000"\n  ink: "#ffffff"\n---\n`);
  assert.equal(saved.meta.name, "Gamma Pack v2");
  assert.equal(saved.preview.themes[0].theme.canvas, "#000000");

  await library.setFavorite(created.id, true);
  const state = await library.listDesigns();
  assertEqualsFavorite(state.designs, created.id, true);
  assert.equal(state.counts.favorites, 1);
});

function assertEqualsFavorite(designs, id, expected) {
  const design = designs.find((entry) => entry.id === id);
  assert.equal(design.favorite, expected);
}

test("delete removes the directory and the metadata", async (t) => {
  const { library, libraryRoot } = await fixture(t);
  await library.listDesigns();
  await library.removeDesign("alpha");
  const state = await library.listDesigns();
  assert.equal(state.counts.total, 1);
  await assert.rejects(() => stat(join(libraryRoot, "designs", "alpha")), { code: "ENOENT" });
  await assert.rejects(() => library.getDesign("alpha"), { status: 404 });
});

test("rejects ids that could escape the library", async (t) => {
  const { library } = await fixture(t);
  await library.listDesigns();
  for (const id of ["../seeds", "..", "a/b", "", "Alpha"]) {
    await assert.rejects(() => library.getDesign(id), (error) => error.status === 400, `id ${JSON.stringify(id)}`);
  }
});

test("download returns the file name and content", async (t) => {
  const { library } = await fixture(t);
  const file = await library.download("alpha");
  assert.equal(file.filename, "Alpha System.md");
  assert.ok(file.content.includes("name: Alpha System"));
});

test("auto-seed does not run again after the library was emptied", async (t) => {
  const { library, libraryRoot, seedDir } = await fixture(t);
  await library.listDesigns();
  await library.removeDesign("alpha");
  await library.removeDesign("beta");
  const empty = await library.listDesigns();
  assert.equal(empty.counts.total, 0);

  const reopened = createLibrary({ libraryRoot, seedPaths: [seedDir], autoSeed: true });
  const state = await reopened.listDesigns();
  assert.equal(state.counts.total, 0);
});

test("adopts documents copied into the library by hand", async (t) => {
  const { library, libraryRoot } = await fixture(t);
  await library.listDesigns();
  await mkdir(join(libraryRoot, "designs", "manual-one"), { recursive: true });
  await writeFile(join(libraryRoot, "designs", "manual-one", "DESIGN.md"), `---\nname: Manual One\n---\n# Manual\n`);
  const state = await library.listDesigns();
  const manual = state.designs.find((design) => design.id === "manual-one");
  assert.ok(manual);
  assert.equal(manual.name, "Manual One");
  assert.equal(manual.sourceKind, "manual");
});

test("keeps the markdown source intact after save", async (t) => {
  const { library, libraryRoot } = await fixture(t);
  await library.listDesigns();
  const next = `---\nname: Alpha v2\n---\n\n# Alpha v2\n\nBody line.\n`;
  await library.saveMarkdown("alpha", next);
  const raw = await readFile(join(libraryRoot, "designs", "alpha", "DESIGN.md"), "utf8");
  assert.equal(raw, next);
});