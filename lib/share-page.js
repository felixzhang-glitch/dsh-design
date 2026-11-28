/**
 * Public share pages: `/design/<token>` renders one design read-only.
 *
 * The page is standalone HTML — no Harness shell, no client bundle — so a
 * shared link opens for anyone without signing in. The preview is rendered
 * server-side from the same preview model the console uses, with the
 * document's own tokens; the document tab reuses the client's escaped
 * markdown renderer (loaded from client/markdown.js, the same way the tests
 * load it). Expired links answer 410, unknown or deleted ones 404.
 *
 * Nothing on this page exposes library paths or provenance: only the design
 * name, description, tokens and document are shared.
 */

import { readFileSync } from "node:fs";
import { LibraryError } from "./library.js";
import { SHARE_TOKEN_PATTERN } from "./share.js";

const markdownSource = readFileSync(new URL("../client/markdown.js", import.meta.url), "utf8");
const { dcEscape, dcRenderDocument } = new Function(
  `${markdownSource}\nreturn { dcEscape, dcRenderDocument };`,
)();

const esc = dcEscape;

/* ------------------------------------------------------------------ styles */

/**
 * Token values are shape-validated by the parser; this is a second gate so a
 * value can never break out of its style attribute or pull a remote resource.
 */
function safeStyleValue(value) {
  if (typeof value !== "string" || value === "") return null;
  if (/[<>{};]|url\(|expression\(|javascript:/i.test(value)) return null;
  return value;
}

function styleAttr(styles) {
  const parts = [];
  for (const [key, value] of Object.entries(styles)) {
    if (value === undefined || value === null) continue;
    const safe = safeStyleValue(String(value));
    if (safe === null) continue;
    parts.push(`${key}:${safe}`);
  }
  return parts.length === 0 ? "" : ` style="${esc(parts.join(";"))}"`;
}

const SHARE_CSS = `
:root{--sp-bg:#f7f7f9;--sp-bg1:#ffffff;--sp-bg2:#efeff2;--sp-ink:#1a1a1e;--sp-ink2:#52525b;
  --sp-cap:#8b8b94;--sp-line:#e4e4e8;--sp-line2:#d4d4da;--sp-accent:#4f6ef7;--sp-warn:#b7791f;
  --sp-mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
@media (prefers-color-scheme: dark){
  :root{--sp-bg:#131316;--sp-bg1:#1c1c20;--sp-bg2:#26262b;--sp-ink:#ececf1;--sp-ink2:#b6b6bf;
    --sp-cap:#84848d;--sp-line:#2c2c33;--sp-line2:#3b3b43;--sp-accent:#7b93ff;--sp-warn:#d9a441}
}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
html,body{margin:0;padding:0}
body{background:var(--sp-bg);color:var(--sp-ink);
  font:14px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif}
button{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.sp-wrap{max-width:1080px;margin:0 auto;padding:0 24px}
.sp-head{border-bottom:1px solid var(--sp-line);padding-top:26px;background:var(--sp-bg)}
.sp-titleRow{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap}
.sp-h1{margin:0;font-size:22px;line-height:1.3;font-weight:650;overflow-wrap:break-word}
.sp-badges{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:6px}
.sp-tag{display:inline-flex;align-items:center;height:18px;padding:0 7px;border-radius:999px;
  border:1px solid var(--sp-line2);font-size:11px;color:var(--sp-ink2);white-space:nowrap}
.sp-tag.is-warn{color:var(--sp-warn);border-color:var(--sp-warn)}
.sp-shareNote{flex:none;font-size:12px;color:var(--sp-cap);font-variant-numeric:tabular-nums;padding-top:4px}
.sp-desc{margin:10px 0 0;font-size:13px;line-height:1.7;color:var(--sp-ink2);max-width:860px;overflow-wrap:break-word}
.sp-meta{margin-top:8px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;
  font-size:11px;color:var(--sp-cap);font-variant-numeric:tabular-nums}
.sp-tabs{display:flex;align-items:center;gap:22px;margin-top:14px}
.sp-tab{cursor:pointer;background:transparent;border:0;border-bottom:2px solid transparent;
  padding:0 0 8px;margin-bottom:-1px;color:var(--sp-ink2);font-size:14px}
.sp-tab:hover{color:var(--sp-ink)}
.sp-tab.is-on{color:var(--sp-ink);border-bottom-color:var(--sp-ink)}
.sp-main{padding:20px 0 56px}
.sp-foot{border-top:1px solid var(--sp-line);padding:14px 0 22px;font-size:11px;color:var(--sp-cap)}
.sp-hint{font-size:12px;color:var(--sp-cap);margin:0}
.sp-banner{display:flex;align-items:flex-start;gap:8px;border:1px solid var(--sp-line2);border-radius:10px;
  padding:8px 12px;font-size:12px;color:var(--sp-ink2);background:var(--sp-bg1);margin-bottom:12px}
.sp-previewBar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px}
.sp-seg{display:inline-flex;flex:none;gap:2px;border:1px solid var(--sp-line);border-radius:10px;padding:2px;background:var(--sp-bg1)}
.sp-segBtn{cursor:pointer;border:0;background:transparent;color:var(--sp-ink2);border-radius:8px;
  padding:2px 9px;font-size:11px;white-space:nowrap}
.sp-segBtn:hover{background:var(--sp-bg2)}
.sp-segBtn.is-on{color:var(--sp-ink);background:var(--sp-bg2);box-shadow:0 1px 2px #0000000d}
.sp-errorPage{min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:24px}
.sp-errorCard{max-width:420px;text-align:center;display:flex;flex-direction:column;gap:10px;
  border:1px solid var(--sp-line);border-radius:14px;background:var(--sp-bg1);padding:34px 30px}
.sp-errorTitle{font-size:18px;font-weight:650}
.sp-errorText{margin:0;font-size:13px;line-height:1.7;color:var(--sp-ink2)}
.sp-toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:30;
  background:var(--sp-bg1);color:var(--sp-ink);border:1px solid var(--sp-line2);border-radius:10px;
  padding:7px 14px;font-size:12px;box-shadow:0 6px 24px #00000026;max-width:80%;white-space:nowrap;
  overflow:hidden;text-overflow:ellipsis;opacity:0;pointer-events:none;transition:opacity .18s}
.sp-toast.is-on{opacity:1}

/* ------------------------------------------- demo surface (design tokens) */
.dc-demo{background:var(--dc-canvas);color:var(--dc-ink);font-family:var(--dc-font);
  border:1px solid var(--sp-line2);border-radius:12px;overflow:hidden;min-width:0;width:100%}
.dc-demo *,.dc-demo *::before,.dc-demo *::after{box-sizing:border-box}
.dc-demoSection{padding:16px 20px;border-top:1px solid var(--dc-border);background:var(--dc-canvas);
  display:flex;flex-direction:column;gap:10px;min-width:0}
.dc-demo>.dc-demoSection:first-child{border-top:0}
.dc-demoSectionTitle{font-size:11px;text-transform:uppercase;letter-spacing:.08em}
.dc-demoGallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;min-width:0}
.dc-demoComp{display:flex;flex-direction:column;gap:5px;min-width:0;padding:8px;
  border:1px dashed var(--dc-border);border-radius:8px;background:transparent}
.dc-demoCompBox{display:flex;align-items:center;justify-content:center;text-align:center;max-height:88px;
  overflow:hidden;font-size:12px;line-height:1.25;min-width:0}
.dc-demoCompName{font-size:10px;color:var(--dc-muted);overflow:hidden;text-overflow:ellipsis;
  white-space:nowrap;font-family:var(--sp-mono)}
.dc-demoDot{display:inline-block;flex:none}

/* ------------------------------------------------------------- token board */
.dc-tokens{display:flex;flex-direction:column;gap:10px;margin-top:18px}
.dc-h3{margin:8px 0 0;font-size:12px;font-weight:650;color:var(--sp-ink2);
  text-transform:uppercase;letter-spacing:.06em}
.dc-swatches{display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:8px}
.dc-swatch{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0;cursor:pointer;
  border:1px solid var(--sp-line);border-radius:10px;background:var(--sp-bg1);padding:7px;text-align:left}
.dc-swatch:hover{border-color:var(--sp-line2)}
.dc-swatchChip{display:block;width:100%;height:26px;border-radius:6px;border:1px solid var(--sp-line);margin-bottom:3px}
.dc-swatchName{font-size:12px;color:var(--sp-ink);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dc-swatchValue{font-size:11px;color:var(--sp-cap);font-variant-numeric:tabular-nums;max-width:100%;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dc-swatchRole{font-size:11px;color:var(--sp-accent)}
.dc-typeList{display:flex;flex-direction:column;gap:8px}
.dc-typeRow{display:grid;grid-template-columns:190px minmax(0,1fr);gap:12px;align-items:baseline;
  padding-bottom:8px;border-bottom:1px solid var(--sp-line)}
.dc-typeRow:last-child{border-bottom:0}
.dc-typeMeta{display:flex;flex-direction:column;gap:2px;min-width:0}
.dc-typeMeta b{font-size:12px;color:var(--sp-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dc-typeMeta span{font-size:11px;color:var(--sp-cap);font-variant-numeric:tabular-nums;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dc-typeSample{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.dc-scales{display:flex;flex-wrap:wrap;gap:12px}
.dc-scaleItem{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:64px}
.dc-radiusBox{display:block;width:56px;height:56px;border:1px solid var(--sp-line2);background:var(--sp-bg1)}
.dc-scaleName{font-size:11px;color:var(--sp-ink2)}
.dc-scaleValue{font-size:11px;color:var(--sp-cap);font-variant-numeric:tabular-nums}
.dc-spacingList{display:flex;flex-direction:column;gap:5px}
.dc-spacingRow{display:grid;grid-template-columns:96px 190px minmax(0,1fr);align-items:center;gap:8px}
.dc-spacingBar{display:block;height:8px;border-radius:4px;background:var(--sp-accent);opacity:.5}
.dc-specs{margin-top:2px}
.dc-specs summary{cursor:pointer;font-size:12px;color:var(--sp-ink2);user-select:none;padding:4px 0}
.dc-specs summary:hover{color:var(--sp-ink)}
.dc-specs .dc-tableWrap{margin-top:8px;max-height:340px;overflow:auto;border:1px solid var(--sp-line);border-radius:10px}
.dc-specs table.dc-table{width:100%;border-collapse:separate;border-spacing:0;font-size:12px}
.dc-specs th{position:sticky;top:0;background:var(--sp-bg2);text-align:left;padding:7px 10px;
  border-bottom:1px solid var(--sp-line);color:var(--sp-ink2);white-space:nowrap}
.dc-specs td{padding:5px 10px;border-bottom:1px solid var(--sp-line);white-space:nowrap;
  color:var(--sp-ink);max-width:260px;overflow:hidden;text-overflow:ellipsis}
.dc-specs tr:last-child td{border-bottom:0}
.dc-specName{font-family:var(--sp-mono);font-size:11px}
.dc-specSwatch{display:inline-block;width:10px;height:10px;border-radius:3px;border:1px solid var(--sp-line);
  margin-right:5px;vertical-align:-1px}
/* Phones: readable single column, full-width tabs, safe-area aware chrome. */
@media (max-width:640px){
  .sp-wrap{padding-left:calc(16px + env(safe-area-inset-left,0px));
    padding-right:calc(16px + env(safe-area-inset-right,0px))}
  .sp-head{padding-top:18px}
  .sp-titleRow{gap:8px}
  .sp-h1{font-size:20px;line-height:1.32}
  .sp-shareNote{font-size:11px;padding-top:0}
  .sp-desc{font-size:13px;line-height:1.68}
  .sp-meta{gap:8px}
  .sp-tabs{gap:0;margin-top:12px}
  .sp-tab{flex:1 1 0;text-align:center;padding:12px 0 10px;font-size:13px}
  .sp-main{padding:14px 0 40px}
  .sp-foot{padding:12px 0 20px;padding-bottom:calc(20px + env(safe-area-inset-bottom,0px))}
  .sp-previewBar{gap:8px}
  .sp-segBtn{padding:7px 11px;font-size:12px}
  .sp-errorPage{padding:16px}
  .sp-errorCard{padding:28px 20px}
  .sp-toast{bottom:calc(16px + env(safe-area-inset-bottom,0px));max-width:calc(100% - 32px);
    white-space:normal;text-align:center}
  .dc-demoSection{padding:14px}
  .dc-demoGallery{grid-template-columns:repeat(auto-fill,minmax(120px,1fr))}
  .dc-swatches{grid-template-columns:repeat(auto-fill,minmax(104px,1fr))}
  .dc-typeRow{grid-template-columns:1fr}
  .dc-typeSample{white-space:normal;overflow:visible;text-overflow:clip}
  .dc-spacingRow{grid-template-columns:72px minmax(0,1fr) auto}
  .dc-spacingBar{max-width:100%}
  .dc-specs td{max-width:190px}
  .dc-md{font-size:14px}
  .dc-md pre.dc-code{-webkit-overflow-scrolling:touch}
}
@media (max-width:420px){
  .dc-demoGallery{grid-template-columns:repeat(auto-fill,minmax(112px,1fr))}
}

/* ---------------------------------------------------------------- document */
.dc-md{max-width:min(920px,100%);font-size:14px;line-height:1.72;color:var(--sp-ink);overflow-wrap:break-word}
.dc-md h1,.dc-md h2,.dc-md h3,.dc-md h4,.dc-md h5,.dc-md h6{margin:24px 0 10px;line-height:1.3;font-weight:600}
.dc-md h1{font-size:22px;margin-top:8px}
.dc-md h2{font-size:18px;border-bottom:1px solid var(--sp-line);padding-bottom:6px}
.dc-md h3{font-size:15px}
.dc-md h4{font-size:14px}
.dc-md h5{font-size:13px}
.dc-md h6{font-size:12px;color:var(--sp-ink2)}
.dc-md p{margin:0 0 12px}
.dc-md ul,.dc-md ol{margin:0 0 12px;padding-left:22px}
.dc-md li{margin:3px 0}
.dc-md strong{font-weight:600}
.dc-md a{color:var(--sp-accent);text-decoration:none}
.dc-md a:hover{text-decoration:underline}
.dc-md code{font-family:var(--sp-mono);font-size:12px;background:var(--sp-bg2);
  border:1px solid var(--sp-line);border-radius:4px;padding:0 4px}
.dc-md pre.dc-code{margin:0 0 12px;background:var(--sp-bg2);border:1px solid var(--sp-line);
  border-radius:8px;padding:10px 12px;overflow:auto;font-size:12px;line-height:1.55}
.dc-md pre.dc-code code{background:transparent;border:0;padding:0;font-size:12px}
.dc-md blockquote{margin:0 0 12px;padding:2px 0 2px 12px;border-left:2px solid var(--sp-line2);color:var(--sp-ink2)}
.dc-md blockquote p{margin:0}
.dc-md hr{border:0;border-top:1px solid var(--sp-line);margin:18px 0}
.dc-md .dc-tableWrap{overflow:auto;margin:0 0 14px;border:1px solid var(--sp-line);border-radius:10px}
.dc-md table.dc-table{width:100%;border-collapse:separate;border-spacing:0;font-size:12px}
.dc-md table.dc-table th{position:sticky;top:0;background:var(--sp-bg2);text-align:left;font-weight:600;
  color:var(--sp-ink2);padding:7px 10px;border-bottom:1px solid var(--sp-line);white-space:nowrap}
.dc-md table.dc-table td{padding:6px 10px;border-bottom:1px solid var(--sp-line);vertical-align:top}
.dc-md table.dc-table tr:last-child td{border-bottom:0}
.dc-md .dc-fm{margin:0 0 14px;border:1px solid var(--sp-line);border-radius:10px;background:var(--sp-bg1);padding:8px 10px}
.dc-md .dc-fm summary{cursor:pointer;font-size:12px;color:var(--sp-ink2);user-select:none}
.dc-md .dc-fm pre.dc-code{margin:8px 0 0;max-height:260px}
`;

/** Tab / theme switching, expiry countdown and swatch copy; no dependencies. */
const SHARE_JS = `
(function () {
  "use strict";
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-sp-tab]"));
  tabs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      tabs.forEach(function (b) { b.classList.toggle("is-on", b === btn); });
      ["preview", "doc"].forEach(function (key) {
        var pane = document.getElementById("sp-" + key);
        if (pane) pane.hidden = key !== btn.getAttribute("data-sp-tab");
      });
    });
  });
  var themeBtns = Array.prototype.slice.call(document.querySelectorAll("[data-sp-theme]"));
  themeBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-sp-theme");
      themeBtns.forEach(function (b) { b.classList.toggle("is-on", b === btn); });
      Array.prototype.slice.call(document.querySelectorAll("[data-sp-theme-pane]")).forEach(function (pane) {
        pane.hidden = pane.getAttribute("data-sp-theme-pane") !== id;
      });
    });
  });
  var note = document.getElementById("sp-expiry");
  if (note) {
    var expires = new Date(note.getAttribute("data-expires"));
    var pad = function (v) { return String(v).padStart(2, "0"); };
    var render = function () {
      var ms = expires.getTime() - Date.now();
      if (!isFinite(ms) || ms <= 0) { note.textContent = "分享链接已过期"; return; }
      var local = expires.getFullYear() + "-" + pad(expires.getMonth() + 1) + "-" + pad(expires.getDate())
        + " " + pad(expires.getHours()) + ":" + pad(expires.getMinutes());
      var hours = Math.floor(ms / 3600000);
      var minutes = Math.floor((ms % 3600000) / 60000);
      note.textContent = "分享链接 · 有效期至 " + local + "（剩余 " + hours + " 小时 " + minutes + " 分）";
    };
    render();
    setInterval(render, 30000);
  }
  var toast = document.getElementById("sp-toast");
  var toastTimer = null;
  var showToast = function (text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("is-on");
    if (toastTimer !== null) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-on"); }, 2200);
  };
  Array.prototype.slice.call(document.querySelectorAll("[data-copy]")).forEach(function (el) {
    el.addEventListener("click", function () {
      var value = el.getAttribute("data-copy");
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(value).then(
          function () { showToast("已复制 " + value); },
          function () { showToast("复制失败，请手动复制"); }
        );
      } else {
        showToast("复制失败，请手动复制");
      }
    });
  });
})();
`;

/* ------------------------------------------------------------ demo helpers */

function typeStyle(token) {
  if (token === null || token === undefined) return {};
  const style = {};
  if (token.fontFamily !== undefined) style["font-family"] = token.fontFamily;
  if (token.fontSize !== undefined) style["font-size"] = token.fontSize;
  if (token.fontWeight !== undefined) style["font-weight"] = token.fontWeight;
  if (token.lineHeight !== undefined) style["line-height"] = token.lineHeight;
  if (token.letterSpacing !== undefined) style["letter-spacing"] = token.letterSpacing;
  return style;
}

function humanize(name) {
  const text = String(name ?? "").replace(/[-_]+/g, " ").trim();
  if (text === "") return name;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function clampPadding(value) {
  if (typeof value !== "string" || value === "") return undefined;
  return value
    .split(/\s+/)
    .map((part) => {
      const px = part.match(/^(\d+(?:\.\d+)?)px$/);
      if (px === null) return part;
      return `${Math.min(Number(px[1]), 16)}px`;
    })
    .join(" ");
}

function capLength(value, max) {
  const match = String(value ?? "").match(/^(-?\d+(?:\.\d+)?)px$/);
  return match === null ? value : `${Math.min(Number(match[1]), max)}px`;
}

function capType(token, maxFontSize) {
  const style = typeStyle(token);
  if (style["font-size"] !== undefined) style["font-size"] = capLength(style["font-size"], maxFontSize);
  return style;
}

function componentStyle(component, themeId) {
  if (component === null || component === undefined) return {};
  return component.styles[themeId] ?? component.styles.default ?? {};
}

function demoVars(theme, preview) {
  return {
    "--dc-canvas": theme.canvas,
    "--dc-ink": theme.ink,
    "--dc-muted": theme.muted,
    "--dc-accent": theme.accent,
    "--dc-on-accent": theme.onAccent,
    "--dc-surface": theme.surface,
    "--dc-surface-2": theme.surface2,
    "--dc-border": theme.border,
    "--dc-r-sm": preview.radius.sm,
    "--dc-r-md": preview.radius.md,
    "--dc-r-lg": preview.radius.lg,
    "--dc-r-pill": preview.radius.pill,
    "--dc-sp-sm": preview.space.sm,
    "--dc-sp-md": preview.space.md,
    "--dc-sp-lg": preview.space.lg,
    "--dc-font": theme.fontFamily ?? preview.fonts.body,
  };
}

function renderGallery(preview, themeId) {
  const visible = preview.components.slice(0, 28);
  const items = visible.map((component) => {
    const style = componentStyle(component, themeId);
    const isDot = style.size !== null && style.size !== undefined && style.typography == null && style.padding == null;
    const specimen = isDot
      ? `<span class="dc-demoDot"${styleAttr({
          width: style.size,
          height: style.size,
          background: style.backgroundColor ?? "var(--dc-accent)",
          "border-radius": style.radius ?? "var(--dc-r-pill)",
        })}></span>`
      : `<span class="dc-demoCompBox"${styleAttr({
          background: style.backgroundColor ?? "transparent",
          color: style.textColor ?? "var(--dc-ink)",
          "border-radius": style.radius ?? "var(--dc-r-sm)",
          padding: clampPadding(style.padding) ?? "6px 10px",
          border: style.borderColor == null ? "1px solid transparent" : `1px solid ${style.borderColor}`,
          height: style.height ?? undefined,
          ...capType(style.typography, 13),
        })}>${esc(humanize(component.name))}</span>`;
    return `<div class="dc-demoComp">${specimen}<span class="dc-demoCompName" title="${esc(component.description ?? component.name)}">${esc(component.name)}</span></div>`;
  });
  return `<div class="dc-demoGallery">${items.join("")}</div>`;
}

function renderSpecs(preview, themeId) {
  if (preview.components.length === 0) return `<p class="sp-hint">这份文档没有 components token</p>`;
  const rows = preview.components.map((component) => {
    const style = componentStyle(component, themeId);
    const swatch = (value) => `<span class="dc-specSwatch"${styleAttr({ background: value ?? "transparent" })}></span>`;
    return `<tr><td class="dc-specName">${esc(component.name)}</td>` +
      `<td>${swatch(style.backgroundColor)}${esc(style.backgroundColor ?? "—")}</td>` +
      `<td>${swatch(style.textColor)}${esc(style.textColor ?? "—")}</td>` +
      `<td>${esc(style.radius ?? "—")}</td>` +
      `<td>${esc(style.padding ?? (style.size == null ? "—" : style.size))}</td></tr>`;
  });
  return `<details class="dc-specs"><summary>组件规格 · ${preview.components.length}</summary>` +
    `<div class="dc-tableWrap"><table class="dc-table"><thead><tr>` +
    `<th>组件</th><th>背景</th><th>文字</th><th>圆角</th><th>内边距</th>` +
    `</tr></thead><tbody>${rows.join("")}</tbody></table></div></details>`;
}

function renderSwatches(palette) {
  const items = palette.map((entry) =>
    `<button type="button" class="dc-swatch" data-copy="${esc(entry.value)}" title="${esc(entry.name)}: ${esc(entry.value)}">` +
    `<span class="dc-swatchChip"${styleAttr({ background: entry.value })}></span>` +
    `<span class="dc-swatchName">${esc(entry.name)}</span>` +
    `<span class="dc-swatchValue">${esc(entry.value)}</span>` +
    (entry.role === null ? "" : `<span class="dc-swatchRole">${esc(entry.role)}</span>`) +
    `</button>`,
  );
  return `<div class="dc-swatches">${items.join("")}</div>`;
}

function renderTypography(preview) {
  const rows = preview.typography.map((entry) => {
    const token = entry.token;
    const metrics = [
      token.fontSize,
      token.fontWeight,
      token.lineHeight === undefined ? null : `LH ${token.lineHeight}`,
      token.letterSpacing === undefined ? null : `LS ${token.letterSpacing}`,
    ].filter(Boolean).join(" · ");
    return `<div class="dc-typeRow"><div class="dc-typeMeta"><b>${esc(entry.name)}</b><span>${esc(metrics)}</span></div>` +
      `<div class="dc-typeSample"${styleAttr(typeStyle(token))}>设计系统 Design System 0123456789</div></div>`;
  });
  return `<p class="sp-hint">未安装的自定义字体会回退到系统字体 · 声明字体: ${esc(preview.fonts.display)}</p>` +
    `<div class="dc-typeList">${rows.join("")}</div>`;
}

function renderRadii(preview) {
  const items = preview.radii.slice(0, 10).map((entry) =>
    `<div class="dc-scaleItem"><span class="dc-radiusBox"${styleAttr({ "border-radius": entry.value })}></span>` +
    `<span class="dc-scaleName">${esc(entry.name)}</span><span class="dc-scaleValue">${esc(entry.value)}</span></div>`,
  );
  return `<div class="dc-scales">${items.join("")}</div>`;
}

function renderSpacing(preview) {
  const values = preview.spacing.slice(0, 14);
  const max = values.reduce((best, entry) => {
    const num = Number.parseFloat(entry.value);
    return Number.isFinite(num) && num > best ? num : best;
  }, 1);
  const rows = values.map((entry) => {
    const num = Number.parseFloat(entry.value);
    const width = Number.isFinite(num) ? `${Math.max(2, Math.round((num / max) * 180))}px` : "auto";
    return `<div class="dc-spacingRow"><span class="dc-scaleName">${esc(entry.name)}</span>` +
      `<span class="dc-spacingBar"${styleAttr({ width })}></span><span class="dc-scaleValue">${esc(entry.value)}</span></div>`;
  });
  return `<div class="dc-spacingList">${rows.join("")}</div>`;
}

function renderPreview(preview) {
  if (preview === null) {
    return `<div class="sp-banner">这份文档没有可解析的设计 token</div>` +
      `<p class="sp-hint">仍可在「文档」页签查看完整内容。token 需要 YAML frontmatter，或正文里的 yaml 代码块。</p>`;
  }
  const hasComponents = preview.components.length > 0;
  const defaultTheme = preview.themes[0];
  const bar = hasComponents
    ? `<div class="sp-previewBar">` +
      (preview.themes.length > 1
        ? `<div class="sp-seg">${preview.themes.map((entry) =>
            `<button type="button" class="sp-segBtn${entry.id === preview.defaultThemeId ? " is-on" : ""}" data-sp-theme="${esc(entry.id)}">${entry.id === "dark" ? "深色" : "默认"}</button>`,
          ).join("")}</div>`
        : `<span class="sp-hint">${defaultTheme.mode === "dark" ? "原生深色" : "原生浅色"}</span>`) +
      `<span class="sp-hint">画布使用这份设计自己的 token；组件样张来自文档的 components 区块</span></div>`
    : "";
  const galleries = hasComponents
    ? preview.themes.map((entry) =>
        `<div data-sp-theme-pane="${esc(entry.id)}"${entry.id === preview.defaultThemeId ? "" : " hidden"}>` +
        `<div class="dc-demo"${styleAttr(demoVars(entry.theme, preview))}>` +
        `<div class="dc-demoSection"><span class="dc-demoSectionTitle" style="color:var(--dc-muted)">组件样张 · ${preview.components.length}</span>` +
        renderGallery(preview, entry.id) +
        `</div></div></div>`,
      ).join("")
    : `<div class="sp-banner">这份文档没有 components token</div>`;
  const specs = preview.themes.map((entry) =>
    `<div data-sp-theme-pane="${esc(entry.id)}"${entry.id === preview.defaultThemeId ? "" : " hidden"}>${renderSpecs(preview, entry.id)}</div>`,
  ).join("");
  return bar + galleries +
    `<div class="dc-tokens">` +
    `<h3 class="dc-h3">配色</h3>${renderSwatches(preview.palette)}` +
    `<h3 class="dc-h3">字体</h3>${renderTypography(preview)}` +
    `<h3 class="dc-h3">圆角</h3>${renderRadii(preview)}` +
    `<h3 class="dc-h3">间距</h3>${renderSpacing(preview)}` +
    `<h3 class="dc-h3">组件</h3>${specs}` +
    `</div>`;
}

/* ------------------------------------------------------------------- pages */

function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatBytes(bytes) {
  const value = Number(bytes ?? 0);
  if (value >= 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`;
  if (value >= 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${value} B`;
}

function htmlDocument({ title, description, body, headExtra = "" }) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f7f7f9" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#131316" media="(prefers-color-scheme: dark)">
<meta name="color-scheme" content="light dark">
<meta name="robots" content="noindex,nofollow">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<title>${esc(title)}</title>
${headExtra}<style>${SHARE_CSS}</style>
</head>
<body>
${body}
</body>
</html>
`;
}

/**
 * Render the shared design page.
 * @param {{ detail: object, share: { designId: string, createdAt: string, expiresAt: string } }} input
 */
export function renderSharePage({ detail, share }) {
  const meta = detail.meta;
  const name = meta.name || meta.id;
  const description = meta.descriptionZh || meta.description || meta.summaryZh || meta.summary || "";
  const badges =
    (meta.tokenSource === "inferred" ? `<span class="sp-tag is-warn" title="文档里没有 token 区块，配色与字体按正文推断">推断</span>` : "") +
    (meta.version === null || meta.version === undefined ? "" : `<span class="sp-tag">${esc(meta.version)}</span>`);
  const body = `
<header class="sp-head">
  <div class="sp-wrap">
    <div class="sp-titleRow">
      <div>
        <h1 class="sp-h1">${esc(name)}</h1>
        <div class="sp-badges">${badges}</div>
      </div>
      <div class="sp-shareNote" id="sp-expiry" data-expires="${esc(share.expiresAt)}">分享链接 · 有效期至 ${esc(formatDate(share.expiresAt))}</div>
    </div>
    ${description === "" ? "" : `<p class="sp-desc">${esc(description)}</p>`}
    <div class="sp-meta">
      <span>更新于 ${esc(formatDate(meta.updatedAt))}</span>
      <span>${esc(formatBytes(meta.bytes))}</span>
      <span>${esc(String(meta.lines))} 行</span>
    </div>
    <nav class="sp-tabs">
      <button type="button" class="sp-tab is-on" data-sp-tab="preview">预览</button>
      <button type="button" class="sp-tab" data-sp-tab="doc">文档</button>
    </nav>
  </div>
</header>
<main class="sp-main">
  <div class="sp-wrap">
    <section id="sp-preview">${renderPreview(detail.preview)}</section>
    <section id="sp-doc" hidden><div class="dc-md">${dcRenderDocument(detail.markdown)}</div></section>
  </div>
</main>
<footer class="sp-foot"><div class="sp-wrap">DeepSeek Harness · Design 设计库分享</div></footer>
<div class="sp-toast" id="sp-toast"></div>
<script>${SHARE_JS}</script>
`;
  return htmlDocument({
    title: `${name} · Design 分享`,
    description: description.slice(0, 200),
    body,
  });
}

/** Render a standalone error card (expired / unknown / deleted links). */
export function renderShareError({ title, text }) {
  const body = `
<div class="sp-errorPage">
  <div class="sp-errorCard">
    <div class="sp-errorTitle">${esc(title)}</div>
    <p class="sp-errorText">${esc(text)}</p>
  </div>
</div>
`;
  return htmlDocument({ title: `${title} · Design 分享`, description: text, body });
}

/* ------------------------------------------------------------------ route */

const HTML_HEADERS = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "x-robots-tag": "noindex, nofollow",
  "referrer-policy": "no-referrer",
  "content-security-policy":
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};

function sendHtml(res, status, html, extra = {}, headOnly = false) {
  res.writeHead(status, {
    ...HTML_HEADERS,
    ...extra,
    "content-length": Buffer.byteLength(html, "utf8"),
  });
  res.end(headOnly ? undefined : html);
}

/**
 * Handler for the `/design` prefix route: GET /design/<token> serves the
 * share page; anything else answers a styled error card.
 * @param {{ library: object, shares: object, prefix?: string }} deps
 */
export function createShareHandler({ library, shares, prefix = "/design" }) {
  return async function handler(req, res) {
    const method = (req.method ?? "GET").toUpperCase();
    const headOnly = method === "HEAD";
    if (method !== "GET" && method !== "HEAD") {
      sendHtml(res, 405, renderShareError({ title: "方法不允许", text: "分享页只支持 GET 请求" }), { allow: "GET, HEAD" });
      return;
    }

    let url;
    try {
      url = new URL(req.url ?? "/", "http://localhost");
    } catch {
      sendHtml(res, 400, renderShareError({ title: "链接不合法", text: "请检查分享链接是否完整" }), {}, headOnly);
      return;
    }
    const rest = url.pathname.startsWith(prefix) ? url.pathname.slice(prefix.length) : url.pathname;
    const match = rest.match(/^\/([A-Za-z0-9_-]{16})\/?$/);
    if (match === null || !SHARE_TOKEN_PATTERN.test(match[1])) {
      sendHtml(res, 404, renderShareError({ title: "链接不存在", text: "分享链接可能已被删除或从未生效，请联系分享者重新获取" }), {}, headOnly);
      return;
    }

    let resolved;
    try {
      resolved = await shares.resolve(match[1]);
    } catch (error) {
      console.error("[design-console] share resolve failed:", error);
      sendHtml(res, 500, renderShareError({ title: "服务暂时不可用", text: "请稍后重试" }), {}, headOnly);
      return;
    }
    if (resolved.status === "expired") {
      sendHtml(res, 410, renderShareError({ title: "链接已过期", text: "分享链接有效期为 24 小时，请联系分享者重新生成" }), {}, headOnly);
      return;
    }
    if (resolved.status !== "ok") {
      sendHtml(res, 404, renderShareError({ title: "链接不存在", text: "分享链接可能已被删除或从未生效，请联系分享者重新获取" }), {}, headOnly);
      return;
    }

    let detail;
    try {
      detail = await library.getDesign(resolved.entry.designId);
    } catch (error) {
      if (error instanceof LibraryError && error.status === 404) {
        sendHtml(res, 404, renderShareError({ title: "设计已被删除", text: "这份设计已从库中移除，分享链接随之失效" }), {}, headOnly);
        return;
      }
      console.error("[design-console] share page failed:", error);
      sendHtml(res, 500, renderShareError({ title: "服务暂时不可用", text: "请稍后重试" }), {}, headOnly);
      return;
    }

    sendHtml(res, 200, renderSharePage({ detail, share: resolved.entry }), {}, headOnly);
  };
}
