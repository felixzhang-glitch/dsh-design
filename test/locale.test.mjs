import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const appSource = await readFile(join(root, "client", "app.js"), "utf8");
const demoSource = await readFile(join(root, "client", "demo.js"), "utf8");

const react = {
  createElement: () => null,
  Fragment: Symbol("Fragment"),
  useState: () => [undefined, () => {}],
  useEffect: () => {},
  useRef: () => ({ current: null }),
};
const { zh, en } = new Function("React", `${appSource}\nreturn { zh, en };`)(react);

test("zh and en dictionaries carry the same keys", () => {
  assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort());
});

test("every t() key used by the client exists in both dictionaries", () => {
  const used = new Set();
  for (const source of [appSource, demoSource]) {
    for (const match of source.matchAll(/\bt\("([A-Za-z0-9]+)"\)/g)) used.add(match[1]);
  }
  assert.ok(used.size > 40, `only ${used.size} keys found`);
  const missingZh = [...used].filter((key) => zh[key] === undefined);
  const missingEn = [...used].filter((key) => en[key] === undefined);
  assert.deepEqual(missingZh, [], `zh is missing ${missingZh.join(", ")}`);
  assert.deepEqual(missingEn, [], `en is missing ${missingEn.join(", ")}`);
});

test("placeholders used with dcFmt exist in both dictionaries", () => {
  assert.match(zh.countLine, /\{n\}/);
  assert.match(en.countLine, /\{n\}/);
  assert.equal(zh.menu, "Design");
  assert.equal(en.menu, "Design");
});
