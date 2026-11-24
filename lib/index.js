/**
 * dsh-design-console — Host half.
 *
 * Owns two prefix routes:
 *
 * `/design-console` — the console JSON API:
 *   GET  /design-console/api/state            list + counts + source status
 *   GET  /design-console/api/design?id=       one document with tokens and preview
 *   GET  /design-console/api/download?id=     the raw DESIGN.md as an attachment
 *   POST /design-console/api/import           re-import the configured seed paths
 *   POST /design-console/api/upload           create or replace a document
 *   POST /design-console/api/save             save edited markdown
 *   POST /design-console/api/meta             favourite flag
 *   POST /design-console/api/share            mint a 24-hour share link
 *   POST /design-console/api/delete           remove one design
 *
 * `/design` — public share pages:
 *   GET  /design/<token>                      read-only design page, 24h per link
 *
 * The console UI is the Client half's native React panel; share pages are
 * standalone server-rendered HTML. Documents live under
 * `$DSH_HOME/design-console/`, never inside the package. When the skill
 * registry is mounted, the plugin also contributes `design-ref` so
 * `/design-ref <id>` cites a library design by id.
 */

import { resolveConfig } from "./config.js";
import { createLibrary } from "./library.js";
import { createApiHandler } from "./api.js";
import { createShareStore } from "./share.js";
import { createShareHandler } from "./share-page.js";
import { buildDesignRefSkill } from "./skill.js";

/** Stable Cordis plugin name. */
export const name = "design-console";
/** The browser carrier supplies the HTTP listener this plugin registers routes on. */
export const inject = ["webServer"];

/** Route prefix owned by this plugin; nothing else may claim it. */
const PREFIX = "/design-console";
/** Public share pages. Segment-aware prefix matching keeps /design-console apart. */
const SHARE_PREFIX = "/design";
/** Last-resort share base when neither config nor the web app advertises a URL. */
const DEFAULT_SHARE_BASE = "http://127.0.0.1:3080";

/**
 * @param {{ effect: (run: () => () => void, label?: string) => unknown, inject: (services: string[], run: (ctx: any) => void) => unknown, webServer: { register: (route: object) => () => void } }} ctx
 * @param {unknown} rawConfig bundle patch `config` block (`libraryRoot`, `seedPaths`, `autoSeed`, `shareBaseUrl`)
 */
export function apply(ctx, rawConfig) {
  const config = resolveConfig(rawConfig);
  const library = createLibrary(config);

  // Start the first scan / seed immediately; requests await the same promise.
  library.ready().catch((error) => {
    console.error("[design-console] library bootstrap failed:", error);
  });

  const shares = createShareStore({ root: library.root });

  // Share links use the public URL browsers actually reach. An explicit config
  // wins; otherwise the web app's advertised URL (--public-url) is adopted as
  // soon as that service mounts, with a static fallback before / without it.
  let advertisedUrl = null;
  ctx.inject(["webApp"], (appCtx) => {
    appCtx.effect(() => {
      advertisedUrl = () => appCtx.webApp.getAdvertisedUrl();
      return () => {
        advertisedUrl = null;
      };
    }, "design-console share base url");
  });
  const shareBaseUrl = () => {
    if (config.shareBaseUrl !== null) return config.shareBaseUrl;
    if (advertisedUrl !== null) {
      try {
        return String(advertisedUrl()).replace(/\/+$/, "");
      } catch {
        // fall through to the static default
      }
    }
    return DEFAULT_SHARE_BASE;
  };

  const handler = createApiHandler(library, { prefix: PREFIX, shares, shareBaseUrl });
  ctx.effect(() => ctx.webServer.register({ kind: "prefix", path: PREFIX, handler }), "design-console routes");

  const shareHandler = createShareHandler({ library, shares, prefix: SHARE_PREFIX });
  ctx.effect(() => ctx.webServer.register({ kind: "prefix", path: SHARE_PREFIX, handler: shareHandler }), "design-console share pages");

  // Contribute the `design-ref` skill whenever the skill registry is mounted.
  // The child fiber waits for `skills`, so profiles without it still get the
  // panel and API; the citation command then resolves once skills is present.
  ctx.inject(["skills"], (skillCtx) => {
    skillCtx.effect(() => skillCtx.skills.register(buildDesignRefSkill(library.root)), "design-ref skill");
  });
}
