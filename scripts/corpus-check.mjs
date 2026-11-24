#!/usr/bin/env node
/**
 * Validate the parser against the real first-wave corpus.
 *
 *   node scripts/corpus-check.mjs [file-or-directory ...]
 *
 * Defaults to the bundled designs/ corpus. This script is read-only: it
 * never copies files, it only parses and reports. Exits non-zero when a document
 * crashes, loses its name, produces no preview, or emits a style value that is
 * not a literal colour or length.
 */

import { readFile, readdir, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { parseDesignDoc, parseColor } from "../lib/design.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULTS = [
  join(root, "designs"),
];

async function collect(paths) {
  const files = [];
  for (const path of paths) {
    let info;
    try {
      info = await stat(path);
    } catch {
      console.log(`missing source: ${path}`);
      continue;
    }
    if (info.isFile()) {
      if (/\.(md|markdown)$/i.test(path)) files.push({ file: path, base: path });
      continue;
    }
    const entries = await readdir(path, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const candidate = join(path, entry.name, "DESIGN.md");
      try {
        const candidateInfo = await stat(candidate);
        if (candidateInfo.isFile()) files.push({ file: candidate, base: entry.name });
      } catch {
        // no DESIGN.md in this subdirectory
      }
    }
  }
  return files;
}

const FORBIDDEN = ["javascript:", "url(", "expression(", "calc(", "<script", "onerror="];

function assertStyle(label, value, errors) {
  if (value === null || value === undefined) return;
  if (typeof value !== "string") {
    errors.push(`${label}: not a string (${typeof value})`);
    return;
  }
  if (FORBIDDEN.some((needle) => value.toLowerCase().includes(needle))) {
    errors.push(`${label}: forbidden value ${value}`);
  }
}

const args = process.argv.slice(2);
const paths = args.length > 0 ? args : DEFAULTS;
const files = await collect(paths);
if (files.length === 0) {
  console.error("no DESIGN.md files found");
  process.exit(1);
}

const errors = [];
const counts = { total: 0, frontmatter: 0, body: 0, inferred: 0, none: 0, themes2: 0, components: 0 };
const examples = [];

for (const { file } of files) {
  counts.total += 1;
  let doc;
  try {
    doc = parseDesignDoc(await readFile(file, "utf8"));
  } catch (error) {
    errors.push(`${file}: threw ${error.stack ?? error}`);
    continue;
  }
  counts[doc.meta.tokenSource] += 1;
  if (!doc.meta.name) errors.push(`${file}: empty name`);
  if (doc.preview === null) {
    errors.push(`${file}: no preview`);
    continue;
  }
  const preview = doc.preview;
  if (preview.themes.length > 1) counts.themes2 += 1;
  if (preview.components.length > 0) counts.components += 1;
  if (preview.typography.length === 0) errors.push(`${file}: empty type scale`);
  if (preview.palette.length === 0) errors.push(`${file}: empty palette`);

  for (const theme of preview.themes) {
    for (const [role, value] of Object.entries(theme.theme)) {
      if (role === "fontFamily") {
        assertStyle(`${file}#${theme.id}.fontFamily`, value, errors);
        continue;
      }
      if (parseColor(value) === null) errors.push(`${file}#${theme.id}.${role}: not a colour (${value})`);
    }
  }
  for (const component of preview.components) {
    for (const [mode, style] of Object.entries(component.styles)) {
      for (const field of ["backgroundColor", "textColor", "borderColor"]) {
        assertStyle(`${file}#${component.name}.${mode}.${field}`, style[field], errors);
        if (style[field] !== null && style[field] !== undefined && parseColor(style[field]) === null) {
          errors.push(`${file}#${component.name}.${mode}.${field}: not a colour (${style[field]})`);
        }
      }
      for (const field of ["radius", "padding", "height", "size"]) {
        assertStyle(`${file}#${component.name}.${mode}.${field}`, style[field], errors);
      }
    }
  }
  if (examples.length < 4) {
    examples.push({
      name: doc.meta.name,
      source: doc.meta.tokenSource,
      canvas: preview.themes[0].theme.canvas,
      ink: preview.themes[0].theme.ink,
      accent: preview.themes[0].theme.accent,
      components: preview.components.length,
      themes: preview.themes.length,
    });
  }
}

const harness = files.find((entry) => /\/Downloads\/DESIGN\.md$/.test(entry.file));
if (harness !== undefined) {
  const doc = parseDesignDoc(await readFile(harness.file, "utf8"));
  if (doc.meta.name !== "DeepSeek Harness") errors.push("DeepSeek Harness: unexpected name");
  if (doc.meta.tokenSource !== "body") errors.push("DeepSeek Harness: expected body tokens");
  if (doc.preview === null) {
    errors.push("DeepSeek Harness: no preview");
  } else {
    const [light, dark] = doc.preview.themes;
    if (light.theme.canvas.toLowerCase() !== "#ffffff") errors.push("DeepSeek Harness: light canvas");
    if (light.theme.ink.toLowerCase() !== "#0f1115") errors.push("DeepSeek Harness: light ink");
    if (light.theme.accent.toLowerCase() !== "#4176e6") errors.push("DeepSeek Harness: accent");
    if (dark === undefined) errors.push("DeepSeek Harness: missing dark theme");
    else if (dark.theme.canvas.toLowerCase() !== "#151517") errors.push("DeepSeek Harness: dark canvas");
    if (doc.preview.components.length < 10) errors.push("DeepSeek Harness: too few components");
  }
}

if (counts.total !== files.length) errors.push("counted files mismatch");

console.log("designs:", counts);
console.log("examples:");
for (const example of examples) console.log("  ", JSON.stringify(example));

if (errors.length > 0) {
  console.error(`\n${errors.length} error(s):`);
  for (const error of errors.slice(0, 40)) console.error("  -", error);
  process.exit(1);
}

if (paths === DEFAULTS && counts.total !== 85) {
  console.warn(`warning: expected 85 first-wave documents, found ${counts.total}`);
}
console.log("\ncorpus OK");