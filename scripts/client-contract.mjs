/**
 * Client-bundle contract check without a browser.
 *
 * Loads `lib/client.js` with a fake module loader and a minimal React shim,
 * runs `apply`, and asserts the slot registrations, sidebar order, locale
 * dictionaries and injected stylesheet. It cannot prove layout; visual checks
 * still happen in the browser.
 *
 *   node scripts/client-contract.mjs
 */

import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = await readFile(join(root, "lib", "client.js"), "utf8");

let loaded = null;
globalThis.window = {
  __ModuleLoader__: {
    load(definition) {
      loaded = definition;
    },
  },
};

const styleTags = [];
globalThis.document = {
  head: { appendChild: (tag) => styleTags.push(tag) },
  createElement: () => ({ dataset: {}, textContent: "", remove() {} }),
};

const react = {
  createElement: (type, props, ...children) => ({ type, props: props ?? {}, children }),
  Fragment: Symbol("Fragment"),
  useState: (value) => [typeof value === "function" ? value() : value, () => {}],
  useEffect: () => {},
  useRef: (value) => ({ current: value }),
  useMemo: (factory) => factory(),
  useCallback: (fn) => fn,
};

new Function("window", source)(globalThis.window);

const fail = (message) => {
  throw new Error(`client contract: ${message}`);
};

if (loaded === null) fail("bundle did not call window.__ModuleLoader__.load");
if (loaded.id !== "dsh-design-console") fail(`bundle id is ${loaded.id}`);

const factory = loaded.factory((name) => {
  if (name === "react") return react;
  fail(`unexpected require("${name}")`);
});
if (!Array.isArray(factory.inject)) fail("factory has no inject array");
for (const service of ["slots", "locale"]) {
  if (!factory.inject.includes(service)) fail(`inject is missing "${service}"`);
}

const registrations = [];
const dictionaries = [];
const effects = [];

const ctx = {
  effect: (run) => {
    const dispose = run();
    effects.push(dispose);
    return () => {};
  },
  slots: {
    inject: (_slot, run) => {
      run();
      return () => {};
    },
    register: (options, component) => {
      registrations.push({ options, component });
      return () => {};
    },
  },
  locale: {
    register: (ns, dict) => {
      dictionaries.push({ ns, dict });
      return () => {};
    },
    bind: (ns) => (key) => `${ns}.${key}`,
  },
};

factory.apply(ctx);

const panel = registrations.find((entry) => entry.options.name === "main");
if (panel === undefined) fail("no main panel registration");
if (panel.options.key !== "design-console") fail(`main key is ${panel.options.key}`);

const row = registrations.find((entry) => entry.options.name === "sidebar.panellist");
if (row === undefined) fail("no sidebar.panellist registration");
if (row.options.id !== "design-console") fail(`sidebar id is ${row.options.id}`);
if (row.options.order !== 25) fail(`sidebar order is ${row.options.order}, expected 25 (below Qoder dashboard 20)`);
if (typeof row.options.label !== "function") fail("sidebar label is not a thunk");
if (typeof row.component !== "function") fail("sidebar icon is not a component");

const dictionary = dictionaries.find((entry) => entry.ns === "design-console");
if (dictionary === undefined) fail("design-console dictionary was not registered");
if (dictionary.dict.zh?.menu !== "Design") fail(`zh menu is ${dictionary.dict.zh?.menu}`);
if (dictionary.dict.en?.menu !== "Design") fail(`en menu is ${dictionary.dict.en?.menu}`);
if (dictionary.dict.zh?.title !== "Design") fail(`zh title is ${dictionary.dict.zh?.title}`);
if (dictionary.dict.en?.title !== "Design") fail(`en title is ${dictionary.dict.en?.title}`);
for (const key of ["share", "shareTitle", "sharing", "shareCopied", "shareHint", "shareExpires", "shared", "sharedTitle", "reshare", "reshareTitle", "unshare", "unshared", "listShared"]) {
  if (typeof dictionary.dict.zh?.[key] !== "string") fail(`zh dictionary is missing ${key}`);
  if (typeof dictionary.dict.en?.[key] !== "string") fail(`en dictionary is missing ${key}`);
}

if (effects.length < 2) fail("dictionary and style effects were not both registered");
if (styleTags.length !== 1) fail("expected exactly one injected style tag");
if (styleTags[0].dataset.plugin !== "dsh-design-console") fail("style tag is missing data-plugin");
const css = String(styleTags[0].textContent);
for (const needle of [".dc-root", ".dc-demo", ".dc-md", ".dc-swatches", "--dc-canvas", "--dsw-alias-label-primary"]) {
  if (!css.includes(needle)) fail(`injected CSS is missing ${needle}`);
}
if (css.includes("#0F1115")) fail("console chrome must not hardcode document colours");
if (source.includes("Design in practice")) fail("fabricated sample copy is still bundled");
if (source.includes("filterTokens")) fail("token filter is still bundled");
if (css.includes(".dc-demoHero")) fail("dead sample-page CSS remains");
if (!css.includes(".dc-seg{display:inline-flex;flex:none")) fail("segmented control can still shrink");
if (!css.includes("overflow-x:hidden")) fail("detail body lacks a horizontal overflow guard");
if (!css.includes("width:100%;max-width:100%")) fail("demo canvas lacks a width guard");
for (const needle of ["@media (max-width:768px)", ".dc-root.is-detailOpen .dc-side", ".dc-backBtn", "env(safe-area-inset-bottom"]) {
  if (!css.includes(needle)) fail(`responsive CSS is missing ${needle}`);
}
if (!source.includes("NARROW_QUERY")) fail("phone breakpoint is not wired into the client");

if (source.includes("@deepseek-ai/dsh-client-ui-primitives")) fail("bundle imports a Harness Client package");
if (row.options.label() !== "design-console.menu") fail(`sidebar label resolved to ${row.options.label()}`);

const icon = row.component({ size: 16, active: false });
if (icon.type !== "svg") fail("sidebar icon root is not an svg");
if (icon.props.width !== 16 || icon.props.height !== 16) fail("sidebar icon did not use the requested size");
if (icon.props.viewBox !== "0 0 16 16") fail(`sidebar icon viewBox is ${icon.props.viewBox}`);
const group = (icon.children ?? []).find((child) => child && child.type === "g");
if (group === undefined) fail("sidebar icon has no stroke group");
if (group.props?.stroke !== "currentColor") fail("sidebar icon does not stroke with currentColor");
const shapes = (group.children ?? []).filter(Boolean).map((child) => child.type);
if (!shapes.includes("rect") || !shapes.includes("circle") || !shapes.includes("path")) {
  fail(`sidebar icon shapes are unexpected: ${shapes.join(",")}`);
}

console.log("client contract OK");
console.log(`  main key        ${panel.options.key}`);
console.log(`  sidebar row id  ${row.options.id} (order ${row.options.order})`);
console.log(`  label           ${row.options.label()}`);
console.log(`  css bytes       ${css.length}`);
console.log(`  dictionaries    ${dictionaries.map((entry) => entry.ns).join(", ")}`);