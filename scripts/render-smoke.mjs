#!/usr/bin/env node
/**
 * Render smoke test: drives the real Client bundle through a React-like runtime
 * and a stub DOM, against a temporary host half serving the real corpus.
 *
 *   node scripts/render-smoke.mjs
 *
 * It catches undefined variables, bad props, missing API fields and crashes in
 * the preview/document/source tabs, including the dark-theme toggle. It does not
 * verify layout or pixels; those still need the browser.
 */

import { createServer } from "node:http";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { createLibrary } from "../lib/library.js";
import { createApiHandler } from "../lib/api.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const PREFIX = "/design-console";
const SEEDS = [
  process.env.DC_SEED_FILE ?? join(root, "designs", "deepseek-harness", "DESIGN.md"),
  process.env.DC_SEED_DIR ?? join(root, "designs"),
];

let temporary = null;
let server = null;
let origin = process.env.DESIGN_CONSOLE_ORIGIN ?? "";

async function startTemporaryServer() {
  const seeds = [];
  let corpus = false;
  for (const seed of SEEDS) {
    try {
      const info = await stat(seed);
      seeds.push(seed);
      if (info.isDirectory()) corpus = true;
    } catch {
      // a missing single file is fine
    }
  }
  if (!corpus) {
    console.log("corpus not present; skipping render smoke");
    return false;
  }
  temporary = await mkdtemp(join(tmpdir(), "dc-render-"));
  const library = createLibrary({ libraryRoot: join(temporary, "library"), seedPaths: seeds, autoSeed: true });
  server = createServer(createApiHandler(library, { prefix: PREFIX }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  origin = `http://127.0.0.1:${address.port}`;
  return true;
}

function makeNode(name) {
  return {
    tagName: String(name).toUpperCase(),
    attrs: {},
    children: [],
    dataset: {},
    style: {},
    textContent: "",
    innerHTML: "",
    clientWidth: 960,
    clientHeight: 640,
    setAttribute(key, value) {
      this.attrs[key] = String(value);
    },
    appendChild(child) {
      this.children.push(child);
      return child;
    },
    addEventListener() {},
    removeEventListener() {},
    remove() {},
    click() {},
    getBoundingClientRect() {
      return { x: 0, y: 0, width: 0, height: 0 };
    },
  };
}

const documentBody = makeNode("body");
globalThis.document = {
  head: makeNode("head"),
  body: documentBody,
  createElement: (name) => makeNode(name),
  createElementNS: (_ns, name) => makeNode(name),
  createTextNode: (text) => String(text),
  querySelector: () => null,
};
globalThis.window = {
  setTimeout,
  clearTimeout,
  innerWidth: 1440,
  innerHeight: 900,
  addEventListener() {},
  removeEventListener() {},
  __ModuleLoader__: {
    load(definition) {
      loaded = definition;
    },
  },
};
globalThis.localStorage = {
  store: new Map(),
  getItem(key) {
    return this.store.has(key) ? this.store.get(key) : null;
  },
  setItem(key, value) {
    this.store.set(key, String(value));
  },
  removeItem(key) {
    this.store.delete(key);
  },
};
Object.defineProperty(globalThis, "navigator", { value: { clipboard: { writeText: async () => {} } }, configurable: true });
globalThis.requestAnimationFrame = (callback) => {
  callback();
  return 1;
};
globalThis.cancelAnimationFrame = () => {};
globalThis.ResizeObserver = class {
  observe() {}
  disconnect() {}
};

/* ------------------------------------------------------- React-like runtime */

let loaded = null;

const instances = new Map();
const hookStack = [];
let renderOrdinal = 0;
let dirty = false;
let pendingEffects = [];

function componentContext(fn) {
  const list = instances.get(fn) ?? [];
  instances.set(fn, list);
  const index = renderOrdinal++;
  if (list[index] !== undefined) return list[index];
  const created = { hooks: [], cursor: 0 };
  list[index] = created;
  return created;
}

function currentContext() {
  const context = hookStack[hookStack.length - 1];
  if (context === undefined) throw new Error("hook used outside a component render");
  return context;
}

function useState(initial) {
  const context = currentContext();
  const index = context.cursor++;
  if (!(index in context.hooks)) {
    context.hooks[index] = { kind: "state", value: typeof initial === "function" ? initial() : initial };
  }
  const slot = context.hooks[index];
  const set = (next) => {
    const value = typeof next === "function" ? next(slot.value) : next;
    if (value !== slot.value) {
      slot.value = value;
      dirty = true;
    }
  };
  return [slot.value, set];
}

function useRef(initial) {
  const context = currentContext();
  const index = context.cursor++;
  if (!(index in context.hooks)) context.hooks[index] = { kind: "ref", value: { current: initial ?? null } };
  return context.hooks[index].value;
}

function useEffect(callback, deps) {
  const context = currentContext();
  const index = context.cursor++;
  const previous = context.hooks[index];
  const changed =
    previous === undefined ||
    deps === undefined ||
    previous.deps === undefined ||
    deps.length !== previous.deps.length ||
    deps.some((dep, position) => !Object.is(dep, previous.deps[position]));
  if (!changed) return;
  context.hooks[index] = {
    kind: "effect",
    deps,
    cleanup: previous === undefined ? undefined : previous.cleanup,
    pending: callback,
  };
  pendingEffects.push(context.hooks[index]);
}

const React = {
  createElement(type, props, ...children) {
    const merged = { ...(props ?? {}) };
    if (children.length === 1) merged.children = children[0];
    else if (children.length > 1) merged.children = children;
    if (typeof type === "function") {
      const context = componentContext(type);
      context.cursor = 0;
      hookStack.push(context);
      try {
        return type(merged);
      } finally {
        hookStack.pop();
      }
    }
    return { type, props: merged };
  },
  Fragment: Symbol("Fragment"),
  useState,
  useEffect,
  useRef,
};

/* ---------------------------------------------------------------- load client */

const source = await readFile(join(root, "lib", "client.js"), "utf8");
new Function("window", source)(globalThis.window);
if (loaded === null) throw new Error("render smoke: bundle did not load");

const factory = loaded.factory((name) => {
  if (name === "react") return React;
  throw new Error(`render smoke: unexpected require("${name}")`);
});

if ((await startTemporaryServer()) === false) process.exit(0);

const requested = [];
const fetches = [];
const realFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const url = typeof input === "string" && /^https?:/.test(input) ? input : new URL(String(input), origin).href;
  requested.push(url);
  const promise = realFetch(url, init);
  fetches.push(promise.catch(() => undefined));
  return promise;
};

const registrations = [];
let dictionary = null;
const ctx = {
  effect: (run) => {
    run();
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
    register: (_ns, dict) => {
      dictionary = dict;
      return () => {};
    },
    bind: () => (key) => (dictionary !== null && dictionary.zh !== undefined ? dictionary.zh[key] ?? key : key),
  },
};
factory.apply(ctx);

const panel = registrations.find((entry) => entry.options.key === "design-console");
if (panel === undefined) throw new Error("render smoke: main panel component missing");

async function drain() {
  for (let round = 0; round < 10; round += 1) {
    const pending = fetches.splice(0);
    if (pending.length > 0) await Promise.all(pending);
    await new Promise((resolve) => setTimeout(resolve, 8));
    if (fetches.length === 0) return;
  }
}

async function renderApp() {
  let tree = null;
  for (let pass = 0; pass < 40; pass += 1) {
    renderOrdinal = 0;
    dirty = false;
    pendingEffects = [];
    const context = componentContext(panel.component);
    context.cursor = 0;
    hookStack.push(context);
    try {
      tree = panel.component({ t: (key) => (dictionary !== null ? dictionary.zh[key] ?? key : key) });
    } finally {
      hookStack.pop();
    }
    for (const effect of pendingEffects) {
      if (typeof effect.cleanup === "function") effect.cleanup();
      effect.cleanup = effect.pending();
    }
    await drain();
    if (!dirty) return tree;
  }
  throw new Error("render smoke: render did not settle");
}

function walk(node, visit) {
  if (node === null || node === undefined || node === false) return;
  if (typeof node === "string" || typeof node === "number") {
    visit({ text: String(node) });
    return;
  }
  if (Array.isArray(node)) {
    for (const child of node) walk(child, visit);
    return;
  }
  if (typeof node === "object" && node.type !== undefined) {
    visit(node);
    walk(node.props?.children, visit);
  }
}

function flatten(tree) {
  const texts = [];
  const types = [];
  const nodes = [];
  walk(tree, (node) => {
    if (node.text !== undefined) texts.push(node.text);
    if (node.type !== undefined) {
      types.push(node.type);
      nodes.push(node);
    }
  });
  return { texts, types, nodes, text: texts.join(" ") };
}

/** The `.dc-root` class list, which carries the phone pane state. */
function rootClass(tree) {
  const node = findAll(tree, (entry) => String(entry.props?.className ?? "").split(" ").includes("dc-root"))[0];
  return String(node?.props?.className ?? "");
}

function findAll(tree, predicate) {
  const found = [];
  walk(tree, (node) => {
    if (node.type !== undefined && predicate(node)) found.push(node);
  });
  return found;
}

let failures = 0;
const check = (ok, message, detail) => {
  if (ok) {
    console.log(`ok    ${message}`);
    return;
  }
  failures += 1;
  console.log(`FAIL  ${message}${detail === undefined ? "" : `\n        ${detail}`}`);
};

let tree = await renderApp();
let flat = flatten(tree);

check(flat.text.includes("85 个设计"), "library reports 85 designs", flat.text.slice(0, 200));
check(findAll(tree, (node) => String(node.props?.className ?? "").split(" ").includes("dc-item")).length === 85, "85 list rows");
check(flat.text.includes("近黑底色的加密博彩"), "list summaries render in Chinese");
check(!flat.text.includes("An analysis of 1win"), "the odd English analysis summary is gone from the list");
const titleNode = findAll(tree, (node) => node.props?.className === "dc-h2")[0];
check(titleNode !== undefined, "a design is selected on load", String(titleNode?.props?.children));

/* ---------------------------------------------------- select DeepSeek Harness */

const harnessRow = findAll(tree, (node) => {
  if (node.props?.className !== "dc-itemMain") return false;
  const row = flatten(node);
  return row.text.includes("DeepSeek Harness");
})[0];
check(harnessRow !== undefined, "DeepSeek Harness is present in the list");
if (harnessRow !== undefined) {
  harnessRow.props.onClick();
  tree = await renderApp();
  flat = flatten(tree);
}
check(flat.text.includes("DeepSeek Harness"), "detail shows DeepSeek Harness");
check(flat.types.includes("canvas") || findAll(tree, (node) => node.props?.className === "dc-demo").length > 0, "preview surface rendered");

/* ------------------------------------------- Chinese description + citation */

check(flat.text.includes("仪器级"), "detail description defaults to Chinese");
check(!flat.text.includes("token 来自正文代码块"), "no warning banner for body-sourced tokens");
check(findAll(tree, (node) => String(node.props?.className ?? "").includes("dc-langSeg")).length === 1, "language toggle shown for a translated design");
const enToggle = findAll(tree, (node) => node.type === "button" && node.props?.children === "EN")[0];
check(enToggle !== undefined, "EN toggle is available");
if (enToggle !== undefined) {
  enToggle.props.onClick();
  tree = await renderApp();
  flat = flatten(tree);
  check(flat.text.includes("Instrument-grade"), "EN toggle restores the original description");
  const zhToggle = findAll(tree, (node) => node.type === "button" && node.props?.children === "中")[0];
  if (zhToggle !== undefined) {
    zhToggle.props.onClick();
    tree = await renderApp();
    flat = flatten(tree);
  }
}
const citeBtn = findAll(tree, (node) => node.type === "button" && node.props?.children === "引用")[0];
check(citeBtn !== undefined, "cite button is present in the detail actions");
if (citeBtn !== undefined) {
  citeBtn.props.onClick();
  tree = await renderApp();
  flat = flatten(tree);
  check(flat.text.includes("已复制引用命令"), "cite copies the command and confirms with a toast");
}

const demoNode = findAll(tree, (node) => node.props?.className === "dc-demo")[0];
check(demoNode !== undefined, "demo canvas rendered");
check(demoNode?.props?.style?.["--dc-canvas"] === "#FFFFFF", "light demo canvas is #FFFFFF", JSON.stringify(demoNode?.props?.style?.["--dc-canvas"]));
const componentSamples = findAll(tree, (node) => node.props?.className === "dc-demoComp").length;
check(componentSamples >= 10, `demo component samples rendered (${componentSamples})`);

const darkToggle = findAll(tree, (node) => node.type === "button" && node.props?.children === "深色")[0];
check(darkToggle !== undefined, "dark theme toggle is available");
if (darkToggle !== undefined) {
  darkToggle.props.onClick();
  tree = await renderApp();
  flat = flatten(tree);
  const darkDemo = findAll(tree, (node) => node.props?.className === "dc-demo")[0];
  check(darkDemo?.props?.style?.["--dc-canvas"] === "#151517", "dark demo canvas switches to #151517", JSON.stringify(darkDemo?.props?.style?.["--dc-canvas"]));
}

/* -------------------------------------- no fabricated sample page, no token filter */

check(!flat.text.includes("Design in practice"), "fabricated sample copy is gone");
check(!flat.text.includes("带 Token"), "token filter is gone");
check(!flat.text.includes("Token 源目录") && !flat.text.includes("Token ·"), "the redundant Token badge is gone from the list");

const airtableRow = findAll(tree, (node) => {
  if (node.props?.className !== "dc-itemMain") return false;
  return flatten(node).text.includes("Airtable");
})[0];
check(airtableRow !== undefined, "Airtable is present in the list");
if (airtableRow !== undefined) {
  airtableRow.props.onClick();
  tree = await renderApp();
  flat = flatten(tree);
  const samples = findAll(tree, (node) => String(node.props?.className ?? "").split(" ").includes("dc-demoComp")).length;
  check(samples > 0, `Airtable component samples render (${samples})`);
  check(findAll(tree, (node) => node.props?.className === "dc-demoHeading").length === 0, "no fabricated hero heading");
  check(flat.text.includes("Airtable"), "Airtable detail renders");
}

/* --------------------------------------------------------- document / source */

function clickTab(label) {
  const button = findAll(tree, (node) => {
    if (node.type !== "button" || !String(node.props?.className ?? "").startsWith("dc-tab")) return false;
    const children = Array.isArray(node.props.children) ? node.props.children : [node.props.children];
    return children.includes(label);
  })[0];
  if (button === undefined) throw new Error(`tab not found: ${label}`);
  button.props.onClick();
  return renderApp();
}

function markdownHtml(current) {
  const node = findAll(current, (entry) => entry.props?.className === "dc-md")[0];
  return node?.props?.dangerouslySetInnerHTML?.__html ?? "";
}

tree = await clickTab("文档");
const renderedMarkdown = markdownHtml(tree);
check(findAll(tree, (node) => node.props?.className === "dc-md").length === 1, "document tab renders markdown");
check(renderedMarkdown.includes("<h2>Overview</h2>"), "document includes the Overview heading", renderedMarkdown.slice(0, 200));
check(!renderedMarkdown.includes("<script>"), "document escapes raw HTML");

tree = await clickTab("源码");
flat = flatten(tree);
const textarea = findAll(tree, (node) => node.type === "textarea")[0];
check(textarea !== undefined, "source tab renders the editor");
check(typeof textarea?.props?.value === "string" && textarea.props.value.length > 1000, "source editor is populated");
check(flat.text.includes("未保存的修改") === false, "a fresh source tab is not marked dirty");

/* -------------------------------------------------------------- legacy design */

tree = await clickTab("预览");
const spotifyRow = findAll(tree, (node) => {
  if (node.props?.className !== "dc-itemMain") return false;
  return flatten(node).text.includes("Spotify");
})[0];
check(spotifyRow !== undefined, "Spotify (inferred tokens) is present");
if (spotifyRow !== undefined) {
  spotifyRow.props.onClick();
  tree = await renderApp();
  flat = flatten(tree);
  check(findAll(tree, (node) => node.props?.className === "dc-demo").length === 0, "inferred design without components has no fake canvas");
  check(flat.text.includes("这份文档没有 components token"), "no-components notice is shown");
  check(findAll(tree, (node) => String(node.props?.className ?? "").split(" ").includes("dc-swatch")).length > 0, "palette still renders");
  check(flat.text.includes("Spotify"), "inferred design detail shows its name");
}

/* -------------------------------------------------------------------- hygiene */

let styleLeak = null;
walk(tree, (node) => {
  if (node.type === undefined || node.props?.style === undefined) return;
  const serialized = JSON.stringify(node.props.style);
  if (serialized.includes("undefined") || serialized.includes("NaN")) styleLeak = `${String(node.type)} ${serialized}`;
});
check(styleLeak === null, "no undefined/NaN values in inline styles", styleLeak ?? undefined);
check(!/\bNaN\b/.test(flat.text), "no NaN leaked into rendered text");
check(requested.every((url) => url.startsWith(`${origin}${PREFIX}/api/`)), "all requests go to the plugin API");
check(!requested.some((url) => url.includes("/api/download")), "no download request during render");

/* ------------------------------------------------------- optional full sweep */

if (process.env.DC_SMOKE_ALL === "1") {
  tree = await clickTab("预览");
  const total = findAll(tree, (node) => String(node.props?.className ?? "").split(" ").includes("dc-itemMain")).length;
  let swept = 0;
  for (let index = 0; index < total; index += 1) {
    const rows = findAll(tree, (node) => String(node.props?.className ?? "").split(" ").includes("dc-itemMain"));
    if (rows[index] === undefined) break;
    rows[index].props.onClick();
    tree = await renderApp();
    flat = flatten(tree);
    const demo = findAll(tree, (node) => node.props?.className === "dc-demo").length;
    const noPreview = flat.text.includes("这份文档没有可解析的设计 token");
    const noComponents = flat.text.includes("这份文档没有 components token");
    const detailLoaded = findAll(tree, (node) => node.props?.className === "dc-h2").length > 0;
    if (!detailLoaded || (demo === 0 && !noPreview && !noComponents)) {
      failures += 1;
      console.log(`FAIL  preview sweep: ${flat.text.replace(/\s+/g, " ").slice(0, 120)}`);
      continue;
    }
    let leak = null;
    walk(tree, (node) => {
      if (node.type === undefined || node.props?.style === undefined) return;
      const serialized = JSON.stringify(node.props.style);
      if (serialized.includes("undefined") || serialized.includes("NaN")) leak = serialized;
    });
    if (leak !== null) {
      failures += 1;
      console.log(`FAIL  preview sweep: style leak ${leak}`);
      continue;
    }
    swept += 1;
    if (swept % 20 === 0) console.log(`      swept ${swept}/${total}`);
  }
  check(swept === total, `preview sweep rendered all designs (${swept}/${total})`);
}

/* ---------------------------------------------------------- phone layout */

// Replay the console with a phone-width viewport: the list/detail flow must
// take over, and the back button must return to the list.
globalThis.window.matchMedia = (query) => ({
  matches: true,
  media: query,
  addEventListener() {},
  removeEventListener() {},
});
instances.clear();
tree = await renderApp();
flat = flatten(tree);
check(!rootClass(tree).includes("is-detailOpen"), "phone opens on the design list");
check(findAll(tree, (node) => node.props?.className === "dc-backBtn").length === 0, "no back button on the phone list");

const phoneRow = findAll(tree, (node) => node.props?.className === "dc-itemMain")[0];
check(phoneRow !== undefined, "phone list renders design rows");
if (phoneRow !== undefined) {
  phoneRow.props.onClick();
  tree = await renderApp();
  flat = flatten(tree);
  check(rootClass(tree).includes("is-detailOpen"), "tapping a design opens the detail pane on a phone");
  check(flat.text.includes("返回列表"), "the phone detail pane offers a back button");
  const back = findAll(tree, (node) => node.props?.className === "dc-backBtn")[0];
  if (back !== undefined) {
    back.props.onClick();
    tree = await renderApp();
    check(!rootClass(tree).includes("is-detailOpen"), "the back button returns to the phone list");
  }
}

console.log(`\nrequests: ${requested.length}`);

if (server !== null) await new Promise((resolve) => server.close(resolve));
if (temporary !== null) await rm(temporary, { recursive: true, force: true });

if (failures > 0) {
  console.log(`\nRENDER SMOKE FAILURES: ${failures}`);
  process.exitCode = 1;
} else {
  console.log("\nRENDER SMOKE OK");
}