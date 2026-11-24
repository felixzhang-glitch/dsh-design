/**
 * DESIGN.md parsing and preview-model building.
 *
 * Three sources are supported, in priority order:
 *   1. YAML frontmatter (`colors`, `typography`, `rounded`, `spacing`, `components`)
 *   2. fenced ```yaml blocks in the body for keys the frontmatter lacks
 *   3. inference from prose (old-format documents) — colours from bullet lists,
 *      type scale from the Hierarchy table, radii from the radius section
 *
 * Everything that reaches the Client is sanitized: colours, lengths and font
 * stacks are validated against narrow shapes so a hand-written or uploaded
 * document can never inject a URL or an arbitrary CSS expression.
 */

import { parseYamlSubset } from "./yaml.js";

const TOKEN_SECTIONS = ["colors", "typography", "rounded", "spacing", "components"];

const COLOR_RE =
  /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*[^()]*\)|hsla?\(\s*[^()]*\)|transparent|currentColor|[a-zA-Z]{3,20})$/;
const LENGTH_ONE_RE = /^-?\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|vmin|vmax|ch|pt)?$/i;
const LENGTH_MULTI_RE =
  /^-?\d+(?:\.\d+)?(?:px|rem|em|%|vw|vh)?(?: -?\d+(?:\.\d+)?(?:px|rem|em|%|vw|vh)?){0,3}$/i;
const FONT_RE = /^[A-Za-z0-9\s,'"\-_.]+$/;
const BORDER_RE = /^(\d+(?:\.\d+)?)px\s+(solid|dashed|dotted)\s+(.+)$/i;

const TYPE_ROLE_NAMES = {
  display: ["display-xl", "display-lg", "display-md", "display", "hero", "headline-xl"],
  heading: ["headline-lg", "headline-md", "headline", "title-lg", "title", "section", "h2", "heading"],
  body: ["body-md", "body", "body-lg", "paragraph", "text", "base"],
  caption: ["caption", "label-sm", "label-xs", "label-md", "small", "eyebrow"],
  mono: ["code-md", "code-sm", "mono", "code"],
};

const ROLE_COLOR_NAMES = {
  canvas: ["canvas", "neutral", "canvas-light", "background", "background-base", "surface-canvas-light"],
  ink: ["ink", "ink-primary", "text-primary", "foreground", "body-strong", "ink-deep"],
  accent: ["tertiary", "accent", "brand", "link", "primary-bright", "primary"],
  onAccent: ["on-primary", "on-accent", "on-dark", "inverse-ink", "neutral", "on-tertiary"],
  muted: ["muted", "mute", "secondary", "ink-muted", "body", "stone", "ash", "ink-subtle", "text-secondary"],
  surface: ["surface-card", "surface", "canvas-soft", "surface-soft", "surface-raised", "soft-cloud", "surface-elevated"],
  surface2: ["surface-strong", "surface-sunken", "surface-soft", "surface-card", "surface-muted"],
  border: ["hairline", "border-hairline", "hairline-soft", "border", "divider", "hairline-strong", "border-strong"],
};

const DARK_COLOR_NAMES = {
  canvas: ["canvas-dark", "canvas-night", "surface-canvas-dark", "surface-night", "canvas-night-soft", "surface-canvas-night"],
  ink: ["ink-dark", "on-dark", "text-on-dark", "on-dark-primary", "body", "ink"],
  accent: ["tertiary-dark", "link-dark", "accent-dark", "primary-bright", "primary"],
  onAccent: ["on-primary", "on-accent", "on-dark", "inverse-ink", "neutral"],
  muted: ["secondary-dark", "on-dark-mute", "muted-dark", "ink-muted", "muted"],
  surface: ["surface-dark-1", "surface-dark-elevated", "surface-card-dark", "surface-dark", "surface-night", "surface-1"],
  surface2: ["surface-dark-2", "surface-dark-3", "surface-dark-strong", "surface-strong"],
  border: ["border-dark", "hairline-on-dark", "divider-dark", "hairline-dark", "hairline-strong"],
};

/* ------------------------------------------------------------------ colours */

const NAMED_RGB = {
  white: [255, 255, 255],
  black: [0, 0, 0],
  red: [255, 0, 0],
  green: [0, 128, 0],
  blue: [0, 0, 255],
  gray: [128, 128, 128],
  grey: [128, 128, 128],
  silver: [192, 192, 192],
  transparent: [0, 0, 0, 0],
};

/**
 * Parse a CSS colour into channels. Returns null for anything that is not a
 * literal colour we can reason about.
 * @param {unknown} value
 */
export function parseColor(value) {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (text === "") return null;

  const hex = text.match(/^#([0-9a-fA-F]{3,8})$/);
  if (hex !== null) {
    let digits = hex[1];
    if (digits.length === 3 || digits.length === 4) {
      digits = digits
        .split("")
        .map((ch) => ch + ch)
        .join("");
    }
    if (digits.length !== 6 && digits.length !== 8) return null;
    return {
      r: parseInt(digits.slice(0, 2), 16),
      g: parseInt(digits.slice(2, 4), 16),
      b: parseInt(digits.slice(4, 6), 16),
      a: digits.length === 8 ? parseInt(digits.slice(6, 8), 16) / 255 : 1,
    };
  }

  const rgb = text.match(/^rgba?\(\s*([^)]+)\)$/i);
  if (rgb !== null) {
    const parts = rgb[1].split(/[,/]/).map((part) => part.trim()).filter(Boolean);
    if (parts.length < 3) return null;
    const channel = (part) => {
      const num = Number.parseFloat(part);
      if (!Number.isFinite(num)) return null;
      return part.endsWith("%") ? Math.round((num / 100) * 255) : Math.round(num);
    };
    const r = channel(parts[0]);
    const g = channel(parts[1]);
    const b = channel(parts[2]);
    if (r === null || g === null || b === null) return null;
    const alpha = parts[3] === undefined ? 1 : Number.parseFloat(parts[3]);
    return {
      r: clampChannel(r),
      g: clampChannel(g),
      b: clampChannel(b),
      a: Number.isFinite(alpha) ? Math.max(0, Math.min(1, alpha)) : 1,
    };
  }

  const hsl = text.match(/^hsla?\(\s*([^)]+)\)$/i);
  if (hsl !== null) {
    const parts = hsl[1].split(/[,/]/).map((part) => part.trim()).filter(Boolean);
    if (parts.length < 3) return null;
    const h = ((Number.parseFloat(parts[0]) % 360) + 360) % 360;
    const s = Math.max(0, Math.min(100, Number.parseFloat(parts[1].replace("%", "")))) / 100;
    const l = Math.max(0, Math.min(100, Number.parseFloat(parts[2].replace("%", "")))) / 100;
    const alpha = parts[3] === undefined ? 1 : Number.parseFloat(parts[3]);
    const [r, g, b] = hslToRgb(h, s, l);
    return { r, g, b, a: Number.isFinite(alpha) ? Math.max(0, Math.min(1, alpha)) : 1 };
  }

  const named = NAMED_RGB[text.toLowerCase()];
  if (named !== undefined) {
    return { r: named[0], g: named[1], b: named[2], a: named[3] === undefined ? 1 : named[3] };
  }
  return null;
}

function clampChannel(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function hslToRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let rgb;
  if (h < 60) rgb = [c, x, 0];
  else if (h < 120) rgb = [x, c, 0];
  else if (h < 180) rgb = [0, c, x];
  else if (h < 240) rgb = [0, x, c];
  else if (h < 300) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  return rgb.map((channel) => clampChannel((channel + m) * 255));
}

function relativeLuminance(color) {
  const convert = (channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * convert(color.r) + 0.7152 * convert(color.g) + 0.0722 * convert(color.b);
}

/** WCAG contrast ratio, 1 when either side is unavailable or transparent. */
export function contrastRatio(a, b) {
  if (a === null || b === null || a === undefined || b === undefined) return 1;
  if (a.a === 0 || b.a === 0) return 1;
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const light = Math.max(la, lb);
  const dark = Math.min(la, lb);
  return (light + 0.05) / (dark + 0.05);
}

function contrastInk(color) {
  if (color === null) return "#0F1115";
  return relativeLuminance(color) > 0.45 ? "#0F1115" : "#FFFFFF";
}

function isDark(color) {
  return color !== null && relativeLuminance(color) < 0.4;
}

function mixColors(from, to, amount) {
  const a = parseColor(from);
  const b = parseColor(to);
  if (a === null || b === null) return from;
  const channel = (x, y) => clampChannel(x + (y - x) * amount);
  const hex = (value) => value.toString(16).padStart(2, "0");
  return `#${hex(channel(a.r, b.r))}${hex(channel(a.g, b.g))}${hex(channel(a.b, b.b))}`;
}

function sanitizeColor(value) {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  return COLOR_RE.test(text) ? text : null;
}

function sanitizeLength(value) {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  return LENGTH_ONE_RE.test(text) ? text : null;
}

function sanitizePadding(value) {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  return LENGTH_MULTI_RE.test(text) ? text : null;
}

function sanitizeFontFamily(value) {
  if (value === null || value === undefined) return null;
  const text = String(value).replace(/\s+/g, " ").trim();
  if (text === "" || text.length > 200 || !FONT_RE.test(text)) return null;
  return text;
}

function sanitizeWeight(value) {
  const num = Number.parseFloat(String(value ?? ""));
  if (!Number.isFinite(num) || num < 100 || num > 900) return null;
  return Math.round(num);
}

function sanitizeLineHeight(value) {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  const num = Number.parseFloat(text);
  if (/^-?\d+(?:\.\d+)?$/.test(text) && Number.isFinite(num) && num > 0) return num;
  return LENGTH_ONE_RE.test(text) ? text : null;
}

function sanitizeTypography(raw) {
  if (raw === null || typeof raw !== "object") return null;
  const token = {};
  const fontFamily = sanitizeFontFamily(raw.fontFamily);
  const fontSize = sanitizeLength(raw.fontSize);
  const fontWeight = sanitizeWeight(raw.fontWeight);
  const lineHeight = sanitizeLineHeight(raw.lineHeight);
  const letterSpacing = sanitizeLength(raw.letterSpacing);
  if (fontFamily !== null) token.fontFamily = fontFamily;
  if (fontSize !== null) token.fontSize = fontSize;
  if (fontWeight !== null) token.fontWeight = fontWeight;
  if (lineHeight !== null) token.lineHeight = lineHeight;
  if (letterSpacing !== null) token.letterSpacing = letterSpacing;
  return Object.keys(token).length === 0 ? null : token;
}

/* -------------------------------------------------------------- frontmatter */

/**
 * @param {string} markdown
 */
export function splitFrontmatter(markdown) {
  const text = String(markdown ?? "").replace(/^\uFEFF/, "");
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (match === null) return { frontmatter: null, body: text };
  return { frontmatter: match[1], body: text.slice(match[0].length) };
}

function cleanName(raw) {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/\s+/g, " ")
    .replace(/\s*[-–—]\s*design-analysis$/i, "")
    .replace(/\s+design\s+analysis$/i, "")
    .replace(/\s+analysis$/i, "")
    .replace(/\s*[-–—]\s*inspired$/i, "")
    .replace(/\s+inspired$/i, "")
    .trim();
}

function firstHeading(body) {
  const match = String(body ?? "").match(/^#\s+(.+)$/m);
  if (match === null) return null;
  return match[1]
    .replace(/^design system inspired by\s+/i, "")
    .replace(/^design system for\s+/i, "")
    .replace(/^design analysis:\s*/i, "")
    .trim();
}

function firstParagraph(body) {
  const lines = String(body ?? "").split(/\r?\n/);
  let inFence = false;
  const collected = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    if (trimmed === "") {
      if (collected.length > 0) break;
      continue;
    }
    if (/^#{1,6}\s/.test(trimmed)) {
      if (collected.length > 0) break;
      continue;
    }
    if (/^[|>]/.test(trimmed) || /^[-*]\s/.test(trimmed) || /^\d+\.\s/.test(trimmed)) {
      if (collected.length > 0) break;
      continue;
    }
    collected.push(trimmed.replace(/[*_`]/g, ""));
  }
  return collected.join(" ");
}

/** @param {string} text */
export function makeSummary(text, limit = 180) {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  if (clean === "") return "";
  const sentence = clean.split(/(?<=[.!?。！？])\s+/)[0] ?? clean;
  if (sentence.length <= limit) return sentence;
  const cut = sentence.slice(0, limit);
  return `${cut.replace(/[,;:\s]+\S*$/, "")}…`;
}

/* ------------------------------------------------------------------- tokens */

function pickObject(raw) {
  return raw !== null && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
}

function normalizeColorMap(raw) {
  const source = pickObject(raw);
  const out = {};
  for (const [key, value] of Object.entries(source)) {
    if (typeof value !== "string") continue;
    if (sanitizeColor(value) === null) continue;
    out[key] = value.trim();
  }
  return out;
}

function normalizeTypographyMap(raw) {
  const source = pickObject(raw);
  const out = {};
  for (const [key, value] of Object.entries(source)) {
    const token = sanitizeTypography(value);
    if (token !== null) out[key] = token;
  }
  return out;
}

function normalizeLengthMap(raw, kind) {
  const source = pickObject(raw);
  const out = {};
  for (const [key, value] of Object.entries(source)) {
    const text = typeof value === "number" ? `${value}px` : value;
    const token = kind === "padding" ? sanitizePadding(text) : sanitizeLength(text);
    if (token !== null) out[key] = token;
  }
  return out;
}

function normalizeComponents(raw) {
  const source = pickObject(raw);
  const out = {};
  for (const [key, value] of Object.entries(source)) {
    if (value === null || typeof value !== "object" || Array.isArray(value)) continue;
    const fields = {};
    for (const [field, fieldValue] of Object.entries(value)) {
      if (typeof fieldValue === "string" || typeof fieldValue === "number") fields[field] = fieldValue;
    }
    if (Object.keys(fields).length > 0) out[key] = fields;
  }
  return out;
}

function hasSection(map) {
  return map !== null && typeof map === "object" && Object.keys(map).length > 0;
}

/* --------------------------------------------------------------- inference */

/** Collect the lines of every colour-related section, ignoring Key Characteristics noise. */
function colorSectionLines(body) {
  const lines = String(body ?? "").split(/\r?\n/);
  const sections = [];
  let current = null;
  for (const line of lines) {
    const heading = line.match(/^(#{2,4})\s+(.*)$/);
    if (heading !== null) {
      const level = heading[1].length;
      if (current !== null && level <= current.level) {
        sections.push(current.lines);
        current = null;
      }
      if (current === null && /color|palette/i.test(heading[2])) {
        current = { level, lines: [] };
      }
      continue;
    }
    if (current !== null) current.lines.push(line);
  }
  if (current !== null) sections.push(current.lines);
  return sections.flat();
}

function colorLineEntries(line) {
  if (!/^[-*]\s+/.test(line)) return null;
  const valueMatch = line.match(/(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)|hsla?\([^)]*\))/);
  if (valueMatch === null) return null;
  const value = valueMatch[0];
  const parsed = parseColor(value);
  if (parsed === null) return null;

  let label = line
    .slice(0, valueMatch.index)
    .replace(/^[-*]\s+/, "")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .trim()
    .replace(/[(\s]+$/, "")
    .replace(/[:：]\s*$/, "")
    .replace(/^["'“”]+|["'“”]+$/g, "")
    .trim();
  let roleText = line
    .slice(valueMatch.index + value.length)
    .replace(/^[`)\]）\s:：—–-]+/, "")
    .replace(/[*`]/g, "");

  if (label.includes(":") || label.includes("：")) {
    const parts = label.split(/[:：]/);
    const name = parts.pop().trim();
    roleText = `${parts.join(" ")} ${roleText}`;
    label = name;
  }
  return { name: label || value, value, parsed, text: `${label} ${roleText.slice(0, 120)}` };
}

/** Candidate roles for one colour description, scored by how specific the wording is. */
function roleScores(text) {
  const value = text.toLowerCase();
  const scores = new Map();
  const push = (role, score) => {
    scores.set(role, Math.max(scores.get(role) ?? 0, score));
  };
  const buttonish = /(button|hover|focus|pressed|active|interactive|overlay)/.test(value);

  if (/(page|primary|main|default|body|dominant|deepest).{0,26}(canvas|background|surface)/.test(value)) push("canvas", 10);
  else if (/(canvas|background)/.test(value) && !buttonish && !/(footer|card|panel|modal)/.test(value)) push("canvas", 6);

  if (/(primary|body|headline|main|base).{0,18}(text|copy|ink|foreground)/.test(value)) push("ink", 10);
  else if (/(text|ink|foreground).{0,12}colou?r/.test(value)) push("ink", 10);
  else if (/(text|ink)/.test(value) && !/(background|surface|button|border|link)/.test(value)) push("ink", 5);

  if (/(secondary|muted|tertiary|subtle|metadata|caption|disabled).{0,18}(text|label|copy|caption)/.test(value)) push("muted", 10);
  else if (/(secondary|muted|metadata)/.test(value) && !/(button|border|background|surface)/.test(value)) push("muted", 6);

  if (/(divider|hairline|separator|border colou?r|borders? (?:gray|grey|colou?r))/.test(value)) push("border", 10);
  else if (/border|outline/.test(value) && !/(button|primary|cta)/.test(value)) push("border", 5);

  if (
    /(card|panel|container|elevated|sheet|modal).{0,22}(surface|background|fill)/.test(value) &&
    !/(footer|band|hero)/.test(value)
  ) {
    push("surface", 10);
  } else if (
    (/(surface|card|panel|container)/.test(value) && !/(text|button|border|link)/.test(value)) ||
    (/(surface|background).{0,22}(card|panel|container|surface)/.test(value) && !/(footer|band|hero)/.test(value))
  ) {
    push("surface", 6);
  }

  if (/(cta|call.to.action|primary action|primary button|brand accent|brand colou?r|primary accent|accent colou?r|primary fill)/.test(value)) {
    push("accent", 10);
  } else if (/(accent|brand|link|primary|button)/.test(value) && !/(text|background|surface)/.test(value)) {
    push("accent", 6);
  }
  return scores;
}

const INFERRED_ROLE_ORDER = ["canvas", "ink", "muted", "border", "surface", "accent"];
const INFERRED_ROLE_ALPHA = { canvas: 0.9, ink: 0.6, muted: 0.3, border: 0.2, surface: 0.4, accent: 0.8 };
const INFERRED_ROLE_KEY = { accent: "primary" };

/** How strongly a line reads as "the page canvas" rather than a tint or a button fill. */
function canvasScore(text) {
  const value = text.toLowerCase();
  if (!/(canvas|background|surface)/.test(value)) return 0;
  if (/\bpage[\s-]+(?:canvas|background)\b/.test(value)) return 20;
  if (/\b(?:primary|main|default|body|dominant|deepest)[\s-]+(?:page[\s-]+)?(?:canvas|background)\b/.test(value)) return 18;
  if (/\b(?:primary|dominant|main|default)\s+surface\b/.test(value)) return 16;
  if (/\bpage[\s-]+surface\b/.test(value)) return 14;
  if (/\boverlay\b|\bgradient\b|\b(?:wash|tint)\b/.test(value)) return 0;
  if (/(?:button|hover|focus|pressed|interactive)[\s-]+(?:background|surface|fill|state)/.test(value)) return 0;
  return 6;
}

function inferColors(body) {
  const entries = [];
  for (const line of colorSectionLines(body)) {
    const entry = colorLineEntries(line);
    if (entry === null) continue;
    const existing = entries.find((item) => item.value.toLowerCase() === entry.value.toLowerCase());
    if (existing !== undefined) {
      existing.text = `${existing.text} ${entry.text}`;
      continue;
    }
    entries.push(entry);
  }

  const roleOf = new Array(entries.length).fill(null);
  const used = new Set();
  const markRole = (role, index) => {
    roleOf[index] = role;
    used.add(index);
  };

  // 1. Canvas: the page background, not a tint or a button fill.
  let canvasIndex = -1;
  let canvasBest = 0;
  entries.forEach((entry, index) => {
    if (entry.parsed.a < 0.9) return;
    const score = canvasScore(`${entry.name} ${entry.text}`);
    if (score > canvasBest) {
      canvasBest = score;
      canvasIndex = index;
    }
  });
  if (canvasIndex >= 0) markRole("canvas", canvasIndex);
  const canvasParsed = canvasIndex >= 0 ? entries[canvasIndex].parsed : { r: 255, g: 255, b: 255, a: 1 };

  // 2. Ink: readable text, low saturation preferred.
  let inkIndex = -1;
  let inkBest = 0;
  entries.forEach((entry, index) => {
    if (used.has(index) || entry.parsed.a < 0.85) return;
    const ratio = contrastRatio(entry.parsed, canvasParsed);
    const max = Math.max(entry.parsed.r, entry.parsed.g, entry.parsed.b);
    const min = Math.min(entry.parsed.r, entry.parsed.g, entry.parsed.b);
    const saturation = max === 0 ? 0 : (max - min) / max;
    const penalty = Math.max(0, saturation - 0.3) * 0.8;
    const score = ratio * (1 - penalty) + (ratio >= 7 ? 0.6 : 0) + (entry.parsed.a - 0.85) * 2;
    if (score > inkBest) {
      inkBest = score;
      inkIndex = index;
    }
  });
  if (inkIndex >= 0) markRole("ink", inkIndex);

  // 3. Accent: a CTA colour that actually contrasts with the canvas; the ink
  //    colour is reserved so a black-on-white system keeps black buttons.
  let accentIndex = -1;
  let accentBest = 0;
  entries.forEach((entry, index) => {
    if (used.has(index) || entry.parsed.a < 0.8) return;
    if (contrastRatio(entry.parsed, canvasParsed) < 2.2) return;
    const max = Math.max(entry.parsed.r, entry.parsed.g, entry.parsed.b);
    const min = Math.min(entry.parsed.r, entry.parsed.g, entry.parsed.b);
    const saturation = max === 0 ? 0 : (max - min) / max;
    const score = (roleScores(entry.text).get("accent") ?? 0) + saturation * 2;
    if (score > accentBest) {
      accentBest = score;
      accentIndex = index;
    }
  });
  if (accentBest >= 6 && accentIndex >= 0) markRole("accent", accentIndex);

  // 4. Structural roles: only explicit wording, so a stray "border" mention
  //    cannot turn a brand colour into the document border.
  for (const [role, threshold, minAlpha] of [
    ["muted", 10, 0.3],
    ["surface", 10, 0.4],
    ["border", 10, 0.2],
  ]) {
    const index = entries.findIndex(
      (entry, position) =>
        !used.has(position) &&
        entry.parsed.a >= minAlpha &&
        (roleScores(entry.text).get(role) ?? 0) >= threshold,
    );
    if (index >= 0) markRole(role, index);
  }

  const colors = {};
  const keyFor = { accent: "primary" };
  entries.forEach((entry, index) => {
    const role = roleOf[index];
    if (role === null) return;
    colors[keyFor[role] ?? role] = entry.value;
    entry.role = role;
  });
  let extra = 1;
  entries.forEach((entry) => {
    if (entry.role !== undefined && entry.role !== null) return;
    entry.role = null;
    colors[`extra-${extra}`] = entry.value;
    extra += 1;
  });

  return {
    colors,
    palette: entries.map((entry) => ({ name: entry.name, value: entry.value, role: entry.role })),
  };
}

function inferTypography(body) {
  const typography = {};
  const lines = String(body ?? "").split(/\r?\n/);
  for (let index = 0; index < lines.length - 1; index += 1) {
    if (!/^\|/.test(lines[index])) continue;
    if (!/^\|[\s:|-]+\|$/.test(lines[index + 1].trim())) continue;
    const header = splitRow(lines[index]);
    const lower = header.map((cell) => cell.toLowerCase());
    const roleIndex = lower.findIndex((cell) => cell === "role");
    const sizeIndex = lower.findIndex((cell) => cell === "size");
    const weightIndex = lower.findIndex((cell) => /weight/.test(cell));
    const lineIndex = lower.findIndex((cell) => /line/.test(cell));
    const spacingIndex = lower.findIndex((cell) => /letter/.test(cell));
    const fontIndex = lower.findIndex((cell) => cell === "font");
    if (roleIndex < 0 || sizeIndex < 0) continue;

    let cursor = index + 2;
    while (cursor < lines.length && /^\|/.test(lines[cursor])) {
      const cells = splitRow(lines[cursor]);
      const role = (cells[roleIndex] ?? "").toLowerCase();
      const sizeMatch = (cells[sizeIndex] ?? "").match(/(\d+(?:\.\d+)?)\s*px/);
      if (role !== "" && sizeMatch !== null) {
        const key = inferTypeKey(role);
        if (key !== null) {
          const weightMatch = (cells[weightIndex] ?? "").match(/(\d{3})/);
          const lineMatch = (cells[lineIndex] ?? "").match(/(\d+(?:\.\d+)?)/);
          const spacingMatch = (cells[spacingIndex] ?? "").match(/(-?\d+(?:\.\d+)?)\s*px/);
          const fontName = sanitizeFontFamily((cells[fontIndex] ?? "").replace(/^`|`$/g, ""));
          const token = {
            fontSize: `${sizeMatch[1]}px`,
            fontWeight: weightMatch === null ? 400 : Number(weightMatch[1]),
            lineHeight: lineMatch === null ? 1.4 : Number(lineMatch[1]),
          };
          if (spacingMatch !== null) token.letterSpacing = `${spacingMatch[1]}px`;
          if (fontName !== null && /^[A-Za-z][A-Za-z0-9 _-]*$/.test(fontName)) {
            token.fontFamily = `${fontName}, system-ui, -apple-system, "Segoe UI", sans-serif`;
          }
          let target = key;
          let suffix = 2;
          while (typography[target] !== undefined) {
            target = `${key}-${suffix}`;
            suffix += 1;
          }
          const sanitized = sanitizeTypography(token);
          if (sanitized !== null) typography[target] = sanitized;
        }
      }
      cursor += 1;
    }
    index = cursor - 1;
  }
  return typography;
}

function splitRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function inferTypeKey(role) {
  if (/display|hero|masthead|jumbotron/.test(role)) return "display-lg";
  if (/section|heading|headline|title/.test(role)) return "headline-lg";
  if (/sub-?heading|feature/.test(role)) return "headline-md";
  if (/body/.test(role)) return "body";
  if (/caption|small|micro|badge|label|nav/.test(role)) return "caption";
  if (/button/.test(role)) return "button";
  return null;
}

function sectionLines(body, pattern) {
  const lines = String(body ?? "").split(/\r?\n/);
  const collected = [];
  let current = null;
  for (const line of lines) {
    const heading = line.match(/^(#{2,4})\s+(.*)$/);
    if (heading !== null) {
      const level = heading[1].length;
      if (current !== null && level <= current.level) current = null;
      else if (current === null && pattern.test(heading[2])) current = { level };
      continue;
    }
    if (current !== null) collected.push(line);
  }
  return collected;
}

function inferRounded(body) {
  const lines = sectionLines(body, /border\s*radius|radius\s*scale|corner/i);
  const headings = [...String(body ?? "").matchAll(/^#{2,4}\s+.*(?:border\s*radius|radius\s*scale|corner).*$/gim)].map(
    (match) => match[0],
  );
  if (lines.length === 0 && headings.length === 0) return {};
  const values = [...`${headings.join("\n")}\n${lines.join("\n")}`.matchAll(/(\d+(?:\.\d+)?)px/g)].map(
    (match) => `${match[1]}px`,
  );
  const unique = [...new Set(values)];
  if (unique.length === 0) return {};
  const sorted = unique
    .map((value) => ({ value, num: Number.parseFloat(value) }))
    .sort((a, b) => a.num - b.num)
    .filter((entry) => entry.num <= 40);
  const keys = ["xs", "sm", "md", "lg", "xl", "xxl"];
  const out = {};
  sorted.slice(0, keys.length).forEach((entry, index) => {
    out[keys[index]] = entry.value;
  });
  if (unique.some((value) => Number.parseFloat(value) >= 100)) out.full = "9999px";
  return out;
}

/* ------------------------------------------------------------- role lookup */

function colorEntries(colors) {
  return Object.entries(colors)
    .map(([key, value]) => ({ key, value, parsed: parseColor(value) }))
    .filter((entry) => entry.parsed !== null);
}

function pickColor(entries, names, exclude = []) {
  for (const name of names) {
    const found = entries.find(
      (entry) => entry.key.toLowerCase() === name.toLowerCase() && !exclude.includes(entry.key),
    );
    if (found !== undefined) return found;
  }
  return null;
}

/** Pick a readable text colour: contrast first, low saturation preferred. */
function bestContrastEntry(entries, background, exclude = []) {
  let best = null;
  let bestScore = 0;
  for (const entry of entries) {
    if (exclude.includes(entry.key)) continue;
    if (entry.parsed.a < 0.6) continue;
    const ratio = contrastRatio(entry.parsed, background);
    const max = Math.max(entry.parsed.r, entry.parsed.g, entry.parsed.b);
    const min = Math.min(entry.parsed.r, entry.parsed.g, entry.parsed.b);
    const saturation = max === 0 ? 0 : (max - min) / max;
    const penalty = Math.max(0, saturation - 0.3) * 0.8;
    const score = ratio * (1 - penalty) + (ratio >= 7 ? 0.6 : 0);
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }
  return best;
}

function roleValue(entry, fallback) {
  return entry === null ? fallback : entry.value;
}

function pickType(typography, names) {
  const keys = Object.keys(typography);
  for (const name of names) {
    const key = keys.find((candidate) => candidate.toLowerCase() === name.toLowerCase());
    if (key !== undefined) return { key, token: typography[key] };
  }
  for (const name of names) {
    const key = keys.find((candidate) => candidate.toLowerCase().includes(name.toLowerCase()));
    if (key !== undefined) return { key, token: typography[key] };
  }
  return null;
}

function typeRoles(typography) {
  const roles = {};
  for (const [role, names] of Object.entries(TYPE_ROLE_NAMES)) {
    roles[role] = pickType(typography, names);
  }
  return roles;
}

function fontStack(role, fallback) {
  if (role !== null && role.token.fontFamily !== undefined) return role.token.fontFamily;
  return fallback;
}

/* ------------------------------------------------------------------ themes */

const SYSTEM_SANS = '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
const SYSTEM_MONO = '"SF Mono", "JetBrains Mono", Consolas, Menlo, monospace';

function themeFromColors(colors, roles, typography, fonts) {
  return {
    canvas: roles.canvas,
    ink: roles.ink,
    muted: roles.muted,
    accent: roles.accent,
    onAccent: roles.onAccent,
    surface: roles.surface,
    surface2: roles.surface2,
    border: roles.border,
    fontFamily: fonts.body,
  };
}

function resolveLightTheme(colors, typography, fonts) {
  const entries = colorEntries(colors);
  const canvas = pickColor(entries, ROLE_COLOR_NAMES.canvas);
  const canvasColor = canvas === null ? { r: 255, g: 255, b: 255, a: 1 } : canvas.parsed;
  let ink = pickColor(entries, ROLE_COLOR_NAMES.ink);
  if (ink === null || contrastRatio(ink.parsed, canvasColor) < 2.5) {
    const better = bestContrastEntry(entries, canvasColor, canvas === null ? [] : [canvas.key]);
    if (better !== null) ink = better;
  }
  const exclude = [ink?.key, canvas?.key].filter((key) => typeof key === "string");
  let accent = pickColor(entries, ROLE_COLOR_NAMES.accent, exclude);
  if (accent === null) accent = pickColor(entries, ROLE_COLOR_NAMES.accent);
  if (accent !== null && contrastRatio(accent.parsed, canvasColor) < 2.2) accent = null;
  if (accent === null) accent = ink;

  const onAccentEntry = pickColor(entries, ROLE_COLOR_NAMES.onAccent);
  let onAccent = roleValue(onAccentEntry, contrastInk(accent === null ? null : accent.parsed));
  if (accent !== null && contrastRatio(parseColor(onAccent), accent.parsed) < 2.5) {
    onAccent = contrastInk(accent.parsed);
  }

  let mutedEntry = pickColor(entries, ROLE_COLOR_NAMES.muted, exclude);
  const surfaceEntry = pickColor(entries, ROLE_COLOR_NAMES.surface);
  const surface2Entry = pickColor(entries, ROLE_COLOR_NAMES.surface2);
  const borderEntry = pickColor(entries, ROLE_COLOR_NAMES.border);

  const canvasValue = roleValue(canvas, "#FFFFFF");
  const inkValue = roleValue(ink, isDark(canvasColor) ? "#F9FAFB" : "#0F1115");
  let mutedValue = roleValue(mutedEntry, mixColors(canvasValue, inkValue, 0.55));
  if (mutedEntry !== null && contrastRatio(mutedEntry.parsed, canvasColor) >= 12) {
    mutedValue = mixColors(canvasValue, inkValue, 0.55);
  }
  const theme = themeFromColors(
    colors,
    {
      canvas: canvasValue,
      ink: inkValue,
      accent: roleValue(accent, inkValue),
      onAccent,
      muted: mutedValue,
      surface: roleValue(surfaceEntry, mixColors(canvasValue, inkValue, 0.04)),
      surface2: roleValue(surface2Entry, mixColors(canvasValue, inkValue, 0.08)),
      border: roleValue(borderEntry, mixColors(canvasValue, inkValue, 0.16)),
    },
    typography,
    fonts,
  );
  return {
    theme,
    roles: {
      canvas: canvas?.key ?? null,
      ink: ink?.key ?? null,
      accent: accent?.key ?? null,
      muted: mutedEntry?.key ?? null,
      surface: surfaceEntry?.key ?? null,
      surface2: surface2Entry?.key ?? null,
      border: borderEntry?.key ?? null,
    },
    mode: isDark(canvasColor) ? "dark" : "light",
  };
}

function resolveDarkTheme(colors, light) {
  const entries = colorEntries(colors);
  const canvas = pickColor(entries, DARK_COLOR_NAMES.canvas);
  if (canvas === null) return null;
  if (canvas.value.toLowerCase() === light.theme.canvas.toLowerCase()) return null;

  let ink = pickColor(entries, DARK_COLOR_NAMES.ink);
  if (ink === null || contrastRatio(ink.parsed, canvas.parsed) < 2.5) {
    const better = bestContrastEntry(entries, canvas.parsed, [canvas.key]);
    if (better !== null) ink = better;
  }
  const accent = pickColor(entries, DARK_COLOR_NAMES.accent) ?? {
    key: null,
    value: light.theme.accent,
    parsed: parseColor(light.theme.accent),
  };
  const secondary = pickColor(entries, ["surface-dark-2", "surface-dark-3", "surface-dark-strong"]);
  const background = pickColor(entries, ["surface-dark-1", "surface-dark-elevated", "surface-card-dark", "surface-dark", "surface-night"]);
  const border = pickColor(entries, DARK_COLOR_NAMES.border);
  const muted = pickColor(entries, DARK_COLOR_NAMES.muted);

  const canvasValue = canvas.value;
  const inkValue = roleValue(ink, "#F9FAFB");
  const theme = {
    canvas: canvasValue,
    ink: inkValue,
    muted: roleValue(muted, mixColors(canvasValue, inkValue, 0.6)),
    accent: roleValue(accent, light.theme.accent),
    onAccent: light.theme.onAccent,
    surface: roleValue(background, mixColors(canvasValue, inkValue, 0.06)),
    surface2: roleValue(secondary, mixColors(canvasValue, inkValue, 0.1)),
    border: roleValue(border, mixColors(canvasValue, inkValue, 0.2)),
    fontFamily: light.theme.fontFamily,
  };
  if (contrastRatio(parseColor(theme.onAccent), parseColor(theme.accent)) < 2.5) {
    theme.onAccent = contrastInk(parseColor(theme.accent));
  }
  // Require a usable dark set: canvas, ink plus at least one structural token.
  if (border === null && background === null && muted === null) return null;
  return { theme, roles: { canvas: canvas.key, ink: ink?.key ?? null } };
}

/* -------------------------------------------------------------- components */

function resolveTemplate(value, maps, mode, light, dark) {
  const single = String(value).match(/^\{(colors|rounded|spacing)\.([A-Za-z0-9_-]+)\}$/);
  if (single !== null) {
    const [, namespace, key] = single;
    const source = namespace === "colors" ? maps.colors : namespace === "rounded" ? maps.rounded : maps.spacing;
    if (source[key] === undefined) return null;
    if (namespace === "colors" && mode === "dark" && dark !== null) {
      return darkColor(key, String(source[key]), light, dark);
    }
    return String(source[key]);
  }
  return String(value).replace(/\{(colors|rounded|spacing)\.([A-Za-z0-9_-]+)\}/g, (whole, namespace, key) => {
    const source = namespace === "colors" ? maps.colors : namespace === "rounded" ? maps.rounded : maps.spacing;
    if (source[key] === undefined) return whole;
    return String(source[key]);
  });
}

function darkColor(key, value, light, dark) {
  if (value === light.theme.ink && key !== light.roles.accent) return dark.theme.ink;
  if (key === light.roles.ink) return dark.theme.ink;
  if (key === light.roles.accent) return dark.theme.accent;
  if (key === light.roles.surface) return dark.theme.surface;
  if (key === light.roles.surface2) return dark.theme.surface2;
  if (key === light.roles.border) return dark.theme.border;
  if (key === light.roles.muted) return dark.theme.muted;
  return value;
}

function resolveColorField(raw, maps, mode, light, dark) {
  if (raw === null || raw === undefined) return null;
  const text = resolveTemplate(raw, maps, mode, light, dark);
  return text === null ? null : sanitizeColor(text);
}

function resolveBorderField(raw, maps, mode, light, dark) {
  if (raw === null || raw === undefined) return null;
  const text = resolveTemplate(raw, maps, mode, light, dark);
  if (text === null) return null;
  const match = String(text).trim().match(BORDER_RE);
  if (match === null) return null;
  const color = sanitizeColor(match[3].trim());
  return {
    width: `${match[1]}px`,
    style: match[2].toLowerCase(),
    color,
  };
}

function resolveLengthField(raw, maps, mode, light, dark) {
  const text = raw === null || raw === undefined ? null : resolveTemplate(raw, maps, mode, light, dark);
  return text === null ? null : sanitizeLength(text);
}

function resolvePaddingField(raw, maps, mode, light, dark) {
  if (raw === null || raw === undefined) return null;
  const text = resolveTemplate(raw, maps, mode, light, dark);
  return text === null ? null : sanitizePadding(text);
}

function resolveTypeField(raw, typography) {
  if (typeof raw !== "string") return null;
  const match = raw.trim().match(/^\{typography\.([A-Za-z0-9_-]+)\}$/);
  if (match === null) return null;
  return typography[match[1]] ?? null;
}

function resolveComponentStyle(raw, maps, typography, mode, light, dark) {
  let backgroundColor = resolveColorField(raw.backgroundColor, maps, mode, light, dark);
  let textColor = resolveColorField(raw.textColor, maps, mode, light, dark);
  let borderColor = resolveColorField(raw.borderColor, maps, mode, light, dark);
  const border = resolveBorderField(raw.border, maps, mode, light, dark);
  if (borderColor === null && border !== null) borderColor = border.color;

  // Keep specimens readable in every theme, including native-dark documents:
  // first blend a background that would disappear into the dark canvas, then
  // derive a missing text colour or repair a low-contrast pair against the
  // final background.
  if (
    mode === "dark" && dark !== null && backgroundColor !== null &&
    contrastRatio(parseColor(backgroundColor), parseColor(dark.theme.canvas)) < 1.25
  ) {
    backgroundColor = dark.theme.ink;
  }
  if (backgroundColor !== null) {
    if (textColor === null || contrastRatio(parseColor(textColor), parseColor(backgroundColor)) < 3) {
      textColor = contrastInk(parseColor(backgroundColor));
    }
  }

  return {
    backgroundColor,
    textColor,
    borderColor,
    borderWidth: border?.width ?? null,
    borderStyle: border?.style ?? null,
    radius: resolveLengthField(raw.rounded, maps, mode, light, dark),
    padding: resolvePaddingField(raw.padding, maps, mode, light, dark),
    height: resolveLengthField(raw.height, maps, mode, light, dark),
    size: resolveLengthField(raw.size, maps, mode, light, dark),
    typography: resolveTypeField(raw.typography, typography),
  };
}

function buildComponents(tokens, light, dark) {
  const maps = { colors: tokens.colors, rounded: tokens.rounded, spacing: tokens.spacing };
  const list = [];
  for (const [name, raw] of Object.entries(tokens.components)) {
    const styles = {
      default: resolveComponentStyle(raw, maps, tokens.typography, "default", light, null),
    };
    if (dark !== null) {
      styles.dark = resolveComponentStyle(raw, maps, tokens.typography, "dark", light, dark);
    }
    list.push({
      name,
      description: typeof raw.description === "string" ? raw.description : null,
      styles,
    });
  }
  return list;
}

/* ------------------------------------------------------------------ preview */

function sortRadii(tokens) {
  return Object.entries(tokens.rounded)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => {
      const numA = Number.parseFloat(a.value);
      const numB = Number.parseFloat(b.value);
      const safeA = Number.isFinite(numA) ? numA : Number.POSITIVE_INFINITY;
      const safeB = Number.isFinite(numB) ? numB : Number.POSITIVE_INFINITY;
      return safeA - safeB;
    });
}

function sortSpacing(tokens) {
  return Object.entries(tokens.spacing).map(([name, value]) => ({ name, value }));
}

function pickThemeToken(radii, names, fallback) {
  for (const name of names) {
    const found = radii.find((entry) => entry.name.toLowerCase() === name);
    if (found !== undefined) return found.value;
  }
  return fallback;
}

function pickSpacingToken(spacing, names, fallback) {
  for (const name of names) {
    const found = spacing.find((entry) => entry.name.toLowerCase() === name);
    if (found !== undefined) return entryValue(found);
  }
  return fallback;
}

function entryValue(entry) {
  return entry.value;
}

/**
 * Build the preview model consumed by the Client demo.
 *
 * @param {ReturnType<typeof normalizeTokens>} tokens
 * @param {{name: string, value: string, role: string|null}[]|null} paletteHint
 */
export function buildPreview(tokens, paletteHint = null) {
  const typography = tokens.typography;
  const roles = typeRoles(typography);
  if (roles.display === null && roles.heading !== null) roles.display = roles.heading;
  if (roles.heading === null && roles.display !== null) roles.heading = roles.display;
  const bodyFallback = SYSTEM_SANS;
  const fonts = {
    display: fontStack(roles.display, bodyFallback),
    body: fontStack(roles.body, bodyFallback),
    mono: fontStack(roles.mono, SYSTEM_MONO),
  };
  const light = resolveLightTheme(tokens.colors, typography, fonts);
  const dark = resolveDarkTheme(tokens.colors, light);

  const themes = [{ id: "default", mode: light.mode, theme: light.theme }];
  if (dark !== null) themes.push({ id: "dark", mode: "dark", theme: dark.theme });

  const radii = sortRadii(tokens);
  const spacing = sortSpacing(tokens);
  const radiusTheme = {
    sm: pickThemeToken(radii, ["sm", "xs"], "6px"),
    md: pickThemeToken(radii, ["md", "sm"], "10px"),
    lg: pickThemeToken(radii, ["lg", "md"], "14px"),
    pill: pickThemeToken(radii, ["full", "pill"], "9999px"),
  };
  const spacingTheme = {
    sm: pickSpacingToken(spacing, ["sm", "xs"], "8px"),
    md: pickSpacingToken(spacing, ["md", "base"], "12px"),
    lg: pickSpacingToken(spacing, ["lg", "xl"], "16px"),
  };

  const roleOrder = ["canvas", "ink", "accent", "surface", "surface2", "border", "muted"];
  const roleNames = {};
  for (const role of roleOrder) {
    const key = light.roles[role];
    if (key !== null) roleNames[key] = role;
  }
  let palette;
  if (paletteHint !== null && paletteHint.length > 0) {
    palette = paletteHint
      .map((entry) => ({
        name: entry.name,
        value: entry.value,
        role: entry.role === null ? null : roleLabel(entry.role),
      }))
      .filter((entry) => sanitizeColor(entry.value) !== null);
  } else {
    const entries = colorEntries(tokens.colors);
    palette = entries
      .map((entry) => ({ name: entry.key, value: entry.value, role: roleNames[entry.key] ?? null }))
      .sort((a, b) => {
        const indexA = a.role === null ? 99 : roleOrder.indexOf(a.role);
        const indexB = b.role === null ? 99 : roleOrder.indexOf(b.role);
        return indexA - indexB;
      });
  }

  const typeList = Object.entries(typography).map(([name, token]) => ({ name, token }));

  return {
    themes,
    defaultThemeId: "default",
    mode: light.mode,
    typeRoles: {
      display: roles.display,
      heading: roles.heading,
      body: roles.body,
      caption: roles.caption,
      mono: roles.mono,
    },
    typography: typeList,
    palette,
    radii,
    spacing,
    radius: radiusTheme,
    space: spacingTheme,
    fonts,
    components: buildComponents(tokens, light, dark),
  };
}

function roleLabel(role) {
  if (role === "primary") return "accent";
  if (role === "hairline") return "border";
  return role;
}

/* ------------------------------------------------------------------- parser */

function normalizeTokens(raw) {
  return {
    colors: normalizeColorMap(raw.colors),
    typography: normalizeTypographyMap(raw.typography),
    rounded: normalizeLengthMap(raw.rounded),
    spacing: normalizeLengthMap(raw.spacing),
    components: normalizeComponents(raw.components),
  };
}

function mergeMissing(target, source) {
  for (const section of TOKEN_SECTIONS) {
    if (hasSection(target[section])) continue;
    if (hasSection(source[section])) target[section] = source[section];
  }
}

/**
 * @param {string} markdown
 * @param {{ preview?: boolean }} [options]
 */
export function parseDesignDoc(markdown, options = {}) {
  const text = String(markdown ?? "");
  const { frontmatter, body } = splitFrontmatter(text);
  const warnings = [];

  const fm = frontmatter === null ? {} : parseYamlSubset(frontmatter);
  const fenced = {};
  for (const match of body.matchAll(/```ya?ml[^\n]*\n([\s\S]*?)```/g)) {
    const parsed = parseYamlSubset(match[1]);
    mergeMissing(fenced, parsed);
  }

  const merged = {};
  for (const section of TOKEN_SECTIONS) {
    if (hasSection(fm[section])) merged[section] = fm[section];
    else if (hasSection(fenced[section])) merged[section] = fenced[section];
  }

  let tokenSource = "none";
  const structuredFromFrontmatter = TOKEN_SECTIONS.some((section) => hasSection(fm[section]));
  const structuredFromBody = TOKEN_SECTIONS.some((section) => hasSection(fenced[section]));
  if (structuredFromFrontmatter) tokenSource = "frontmatter";
  else if (structuredFromBody) tokenSource = "body";
  // Body ```yaml blocks are the documented second source for tokens, not an
  // anomaly, so they are tracked by `tokenSource` and never raised as a
  // warning banner.

  const tokens = normalizeTokens(merged);
  let paletteHint = null;

  if (!hasSection(tokens.colors) || !hasSection(tokens.typography)) {
    const inferredColors = inferColors(body);
    const inferredType = inferTypography(body);
    if (!hasSection(tokens.colors) && Object.keys(inferredColors.colors).length > 0) {
      tokens.colors = inferredColors.colors;
      paletteHint = inferredColors.palette;
      warnings.push("tokens-inferred");
      if (tokenSource === "none") tokenSource = "inferred";
    }
    if (!hasSection(tokens.typography) && Object.keys(inferredType).length > 0) {
      tokens.typography = inferredType;
      if (!warnings.includes("tokens-inferred")) warnings.push("tokens-inferred");
      if (tokenSource === "none") tokenSource = "inferred";
    }
    if (!hasSection(tokens.rounded)) {
      const inferredRadii = inferRounded(body);
      if (Object.keys(inferredRadii).length > 0) tokens.rounded = inferredRadii;
    }
  }

  if (Object.keys(tokens.components).length > 0 && !hasSection(tokens.colors)) {
    tokens.components = {};
    warnings.push("components-dropped");
  }

  const rawName = typeof fm.name === "string" ? cleanName(fm.name) : "";
  const name = rawName !== "" ? rawName : firstHeading(body) ?? "";
  const rawDescription = typeof fm.description === "string" ? fm.description : "";
  const description = rawDescription.trim() !== "" ? rawDescription.trim() : firstParagraph(body);

  if (tokenSource === "none") warnings.push("tokens-missing");

  const preview =
    options.preview === false
      ? null
      : Object.keys(tokens.colors).length > 0 || Object.keys(tokens.typography).length > 0
        ? buildPreview(tokens, paletteHint)
        : null;

  return {
    meta: {
      name,
      description,
      summary: makeSummary(description),
      version: typeof fm.version === "string" ? fm.version : null,
      tokenSource,
      hasTokens: tokenSource !== "none",
      warnings,
    },
    tokens: {
      version: typeof fm.version === "string" ? fm.version : null,
      name: typeof fm.name === "string" ? fm.name : null,
      description,
      colors: tokens.colors,
      typography: tokens.typography,
      rounded: tokens.rounded,
      spacing: tokens.spacing,
      components: tokens.components,
      tokenSource,
    },
    preview,
    warnings,
  };
}