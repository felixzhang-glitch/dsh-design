/**
 * Bundle the Client sources into the Harness module format.
 *
 *   node scripts/build-client.mjs
 *
 * The Harness browser loader expects one self-executing script that registers a
 * lazy factory with `window.__ModuleLoader__.load({ id, factory })`. React is
 * provided by the page; everything else is plain code sharing one scope, so the
 * sources must not use ESM syntax.
 */

import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILES = ["styles.js", "markdown.js", "demo.js", "app.js"];

const sources = [];
for (const file of FILES) {
  const source = await readFile(join(root, "client", file), "utf8");
  if (/^\s*(?:export|import)\s/m.test(source)) {
    throw new Error(`client/${file}: ESM syntax is not allowed inside the factory scope`);
  }
  sources.push(source);
}

const bundle = `window.__ModuleLoader__.load({
\tid: "dsh-design-console",
\tfactory: (require) => {
\t\tconst React = require("react");
\t\tconst { useState, useEffect, useRef } = React;

${sources.join("\n\n")}

\t\treturn { inject, apply, name: NS };
\t},
});
`;

await writeFile(join(root, "lib", "client.js"), bundle, "utf8");
console.log(`lib/client.js  ${Buffer.byteLength(bundle, "utf8")} bytes  (${FILES.join(" + ")})`);