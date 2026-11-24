import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { DESIGNS_ZH } from "../lib/designs-zh.js";
import { ID_PATTERN } from "../lib/library.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const corpusIds = readdirSync(join(root, "designs"))
  .filter((name) => statSync(join(root, "designs", name)).isDirectory())
  .sort();

test("every corpus design has a Chinese summary and description", () => {
  const missing = corpusIds.filter((id) => DESIGNS_ZH[id] === undefined);
  assert.deepEqual(missing, [], `missing translations: ${missing.join(", ")}`);
});

test("translation map carries no ids outside the corpus", () => {
  const extra = Object.keys(DESIGNS_ZH).filter((id) => !corpusIds.includes(id));
  assert.deepEqual(extra, [], `unexpected ids: ${extra.join(", ")}`);
});

test("translations are non-empty, concise and use valid ids", () => {
  for (const [id, entry] of Object.entries(DESIGNS_ZH)) {
    assert.match(id, ID_PATTERN, `invalid id ${id}`);
    assert.ok(typeof entry.summary === "string" && entry.summary.trim() !== "", `${id} summary empty`);
    assert.ok(typeof entry.description === "string" && entry.description.trim() !== "", `${id} description empty`);
    assert.ok([...entry.summary].length <= 60, `${id} summary too long (${[...entry.summary].length})`);
  }
});
