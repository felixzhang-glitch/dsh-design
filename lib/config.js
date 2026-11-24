/**
 * Runtime configuration for the design console.
 *
 * Values come from the bundle patch `config` block first, then environment
 * variables, then defaults. The library lives outside the plugin package so
 * upgrading or reinstalling the bundle never touches user documents.
 */

import { homedir } from "node:os";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Package root (the directory holding package.json), for relative seed paths. */
const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const str = (value) => {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
};

export function dshHome() {
  return str(process.env.DSH_HOME) ?? join(homedir(), ".dsh");
}

export function defaultLibraryRoot() {
  return join(dshHome(), "design-console");
}

function expandHome(value) {
  if (value === "~") return homedir();
  if (value.startsWith("~/") || value.startsWith("~\\")) return join(homedir(), value.slice(2));
  return value;
}

function absolutePath(value) {
  const expanded = expandHome(value);
  return isAbsolute(expanded) ? resolve(expanded) : resolve(process.cwd(), expanded);
}

/** Relative seed paths resolve against the package root, so `./designs` works
 * no matter where the bundle is installed or which cwd the host runs from. */
function seedPath(value) {
  const expanded = expandHome(value);
  return isAbsolute(expanded) ? resolve(expanded) : resolve(packageRoot, expanded);
}

function readSeedPaths(raw) {
  const fromConfig = Array.isArray(raw)
    ? raw.filter((entry) => typeof entry === "string" && entry.trim() !== "")
    : [];
  if (fromConfig.length > 0) return fromConfig.map((entry) => seedPath(entry.trim()));
  const fromEnv = str(process.env.DESIGN_CONSOLE_SEEDS);
  if (fromEnv === undefined) return [];
  return fromEnv
    .split(":")
    .map((entry) => entry.trim())
    .filter((entry) => entry !== "")
    .map((entry) => seedPath(entry));
}

/**
 * Optional public base for share links (`https://host[/path]`, no trailing
 * slash). When unset, the host falls back to the web app's advertised URL.
 */
function readShareBaseUrl(raw) {
  const value = str(raw) ?? str(process.env.DESIGN_CONSOLE_SHARE_BASE);
  if (value === undefined) return null;
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  return url.href.replace(/\/+$/, "");
}

/**
 * @param {unknown} raw bundle patch `config` block
 */
export function resolveConfig(raw) {
  const source = raw !== null && typeof raw === "object" ? raw : {};
  const envRoot = str(process.env.DESIGN_CONSOLE_HOME);
  const configuredRoot = str(source.libraryRoot);
  return {
    libraryRoot: absolutePath(configuredRoot ?? envRoot ?? defaultLibraryRoot()),
    seedPaths: readSeedPaths(source.seedPaths),
    autoSeed: source.autoSeed !== false,
    shareBaseUrl: readShareBaseUrl(source.shareBaseUrl),
  };
}