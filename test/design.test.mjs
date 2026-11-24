import test from "node:test";
import assert from "node:assert/strict";

import { parseDesignDoc, makeSummary, parseColor, contrastRatio } from "../lib/design.js";

const BODY_FENCE_DOC = `---
version: alpha
name: Harness Test
description: Instrument-grade interface for a local agent harness.
---

# Harness Test

## Colors

\`\`\`yaml
colors:
  primary: "#0F1115"
  neutral: "#FFFFFF"
  secondary: "#61666B"
  tertiary: "#4176E6"
  surface-raised: "#F9FAFB"
  border-hairline: "#0000001A"
  canvas-dark: "#151517"
  ink-dark: "#F9FAFB"
  tertiary-dark: "#7AAAFF"
  border-dark: "#FFFFFF1F"
\`\`\`

## Typography

\`\`\`yaml
typography:
  display-lg:
    fontFamily: '-apple-system, "Segoe UI", sans-serif'
    fontSize: 24px
    fontWeight: 500
    lineHeight: 32px
  body-md:
    fontFamily: '-apple-system, "Segoe UI", sans-serif'
    fontSize: 14px
    fontWeight: 400
    lineHeight: 24px
\`\`\`

## Components

\`\`\`yaml
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral}"
    typography: "{typography.body-md}"
    rounded: 8px
    padding: 8px 14px
    height: 32px
\`\`\`
`;

const FRONTMATTER_DOC = `---
version: alpha
name: Acme-design-analysis
description: |
  A warm consumer marketplace anchored on a clean canvas.
  The second sentence should not become the summary.
colors:
  canvas: "#ffffff"
  ink: "#222222"
  primary: "#ff385c"
  on-primary: "#ffffff"
  muted: "#6a6a6a"
  surface-soft: "#f7f7f7"
  hairline: "#dddddd"
typography:
  display-xl:
    fontFamily: "Acme Sans, sans-serif"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.2
  body-md:
    fontFamily: "Acme Sans, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: "Acme Sans, sans-serif"
    fontSize: 12px
    fontWeight: 400
rounded:
  sm: 8px
  md: 14px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 24px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: 14px 24px
  text-input:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    border: "1px solid {colors.hairline}"
---

## Overview

Acme is a marketplace. It uses generous whitespace.
`;

const LEGACY_DOC = `# Design System Inspired by Oldco

## 1. Visual Theme & Atmosphere

Oldco is a dark editorial surface built around premium photography.

## 2. Color Palette & Roles

### Primary
- **Oldco Purple** (\`#7132f5\`): Primary CTA, brand accent, links
- **Purple Dark** (\`#5741d8\`): Button borders, outlined variants

### Neutral
- **Near Black** (\`#101114\`): Primary text
- **Cool Gray** (\`#686b82\`): Primary neutral
- **Silver Blue** (\`#9497a9\`): Secondary text, muted elements
- **White** (\`#ffffff\`): Primary surface
- **Border Gray** (\`#dedee5\`): Divider borders

## 3. Typography Rules

### Hierarchy

| Role | Font | Size | Weight | Line Height | Letter Spacing |
|------|------|------|--------|-------------|----------------|
| Display Hero | Oldco Sans | 48px | 700 | 1.17 | -1px |
| Section Heading | Oldco Sans | 36px | 700 | 1.22 | normal |
| Body | Oldco Sans | 16px | 400 | 1.38 | normal |
| Caption | Oldco Sans | 14px | 400 | 1.43 | normal |

## 4. Layout Principles

### Border Radius: 3px, 6px, 8px, 12px, 16px, 9999px
`;

test("reads tokens from fenced yaml blocks when the frontmatter has none", () => {
  const doc = parseDesignDoc(BODY_FENCE_DOC);
  assert.equal(doc.meta.name, "Harness Test");
  assert.equal(doc.meta.tokenSource, "body");
  assert.deepEqual(doc.warnings, []);
  assert.ok(doc.preview);
  assert.equal(doc.preview.themes.length, 2);
  assert.equal(doc.preview.themes[0].theme.canvas, "#FFFFFF");
  assert.equal(doc.preview.themes[0].theme.ink, "#0F1115");
  assert.equal(doc.preview.themes[0].theme.accent, "#4176E6");
  assert.equal(doc.preview.themes[1].theme.canvas, "#151517");
  assert.equal(doc.preview.themes[1].theme.accent, "#7AAAFF");
  const button = doc.preview.components.find((component) => component.name === "button-primary");
  assert.equal(button.styles.default.backgroundColor, "#0F1115");
  assert.equal(button.styles.default.textColor, "#FFFFFF");
  assert.equal(button.styles.default.radius, "8px");
  assert.equal(button.styles.default.padding, "8px 14px");
  assert.equal(button.styles.dark.backgroundColor, "#F9FAFB");
  assert.equal(button.styles.dark.textColor, "#0F1115");
  assert.equal(doc.preview.typeRoles.body.key, "body-md");
});

test("reads frontmatter tokens, derives name/summary and resolves roles", () => {
  const doc = parseDesignDoc(FRONTMATTER_DOC);
  assert.equal(doc.meta.name, "Acme");
  assert.equal(doc.meta.summary, "A warm consumer marketplace anchored on a clean canvas.");
  assert.equal(doc.meta.tokenSource, "frontmatter");
  assert.ok(doc.preview);
  assert.equal(doc.preview.themes.length, 1);
  const theme = doc.preview.themes[0].theme;
  assert.equal(theme.canvas, "#ffffff");
  assert.equal(theme.ink, "#222222");
  assert.equal(theme.accent, "#ff385c");
  assert.equal(theme.onAccent, "#ffffff");
  assert.equal(theme.surface, "#f7f7f7");
  assert.equal(theme.border, "#dddddd");
  assert.equal(doc.preview.radius.sm, "8px");
  assert.equal(doc.preview.radius.md, "14px");
  assert.equal(doc.preview.space.md, "16px");
  const input = doc.preview.components.find((component) => component.name === "text-input");
  assert.equal(input.styles.default.borderColor, "#dddddd");
  assert.equal(input.styles.default.borderWidth, "1px");
  assert.ok(doc.preview.typography.some((entry) => entry.name === "display-xl"));
});

test("infers a usable palette and type scale from an old-format document", () => {
  const doc = parseDesignDoc(LEGACY_DOC);
  assert.equal(doc.meta.name, "Oldco");
  assert.equal(doc.meta.tokenSource, "inferred");
  assert.ok(doc.preview);
  const theme = doc.preview.themes[0].theme;
  assert.equal(theme.canvas, "#ffffff");
  assert.equal(theme.ink, "#101114");
  assert.equal(theme.accent, "#7132f5");
  assert.equal(theme.muted, "#9497a9");
  assert.equal(theme.border, "#dedee5");
  assert.equal(doc.preview.radii.some((entry) => entry.name === "full" && entry.value === "9999px"), true);
  assert.ok(doc.preview.typography.length >= 3);
  assert.equal(doc.meta.warnings.includes("tokens-inferred"), true);
});

test("drops values that are not literal colours or lengths", () => {
  const doc = parseDesignDoc(`---
name: Unsafe
colors:
  canvas: "#ffffff"
  ink: "url(javascript:alert(1))"
  primary: "expression(alert(1))"
  accent: "#3366ff"
components:
  bad:
    backgroundColor: "{colors.ink}"
    textColor: "javascript:alert(1)"
    padding: "calc(100vw - 1px)"
    rounded: "{rounded.missing}"
---
# Unsafe
`);
  assert.ok(doc.preview);
  const serialized = JSON.stringify(doc.preview);
  assert.equal(serialized.includes("javascript:"), false);
  assert.equal(serialized.includes("url("), false);
  assert.equal(serialized.includes("calc("), false);
  assert.equal(serialized.includes("expression("), false);
  const theme = doc.preview.themes[0].theme;
  assert.equal(theme.canvas, "#ffffff");
  assert.equal(theme.accent, "#3366ff");
  const bad = doc.preview.components.find((component) => component.name === "bad");
  assert.equal(bad.styles.default.backgroundColor, null);
  assert.equal(bad.styles.default.textColor, null);
  assert.equal(bad.styles.default.padding, null);
  assert.equal(bad.styles.default.radius, null);
});

test("reports a document without tokens instead of inventing a preview", () => {
  const doc = parseDesignDoc("# Notes\n\nJust prose, no colours.\n");
  assert.equal(doc.meta.tokenSource, "none");
  assert.equal(doc.meta.hasTokens, false);
  assert.equal(doc.preview, null);
  assert.ok(doc.warnings.includes("tokens-missing"));
});

test("keeps summaries short and safe helpers sane", () => {
  assert.equal(makeSummary("One. Two."), "One.");
  assert.ok(makeSummary("x".repeat(400)).length <= 181);
  assert.equal(parseColor("#fff")?.r, 255);
  assert.equal(parseColor("rgba(255, 255, 255, 0.5)")?.a, 0.5);
  assert.equal(parseColor("nonsense value("), null);
  assert.ok(contrastRatio(parseColor("#000"), parseColor("#fff")) > 20);
});

const NATIVE_DARK_DOC = `---
name: Native Dark
colors:
  canvas: "#141415"
  ink: "#f0f2f5"
  primary: "#00b24b"
typography:
  body:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 600
components:
  featured-card:
    backgroundColor: "#ffffff"
    rounded: 12px
  low-contrast:
    backgroundColor: "#f5f5f5"
    textColor: "#eeeeee"
---
# Native Dark
`;

test("derives readable text for light components on a native-dark canvas", () => {
  const doc = parseDesignDoc(NATIVE_DARK_DOC);
  assert.equal(doc.preview.mode, "dark");
  const featured = doc.preview.components.find((component) => component.name === "featured-card");
  const style = featured.styles.default;
  assert.equal(style.backgroundColor, "#ffffff");
  // A missing text colour is derived from the light background instead of
  // inheriting the canvas's light ink (which would be white-on-white).
  assert.equal(style.textColor, "#0F1115");
  assert.ok(contrastRatio(parseColor(style.textColor), parseColor(style.backgroundColor)) >= 3);
});

test("repairs a low-contrast component text/background pair", () => {
  const doc = parseDesignDoc(NATIVE_DARK_DOC);
  const low = doc.preview.components.find((component) => component.name === "low-contrast");
  const style = low.styles.default;
  assert.ok(contrastRatio(parseColor(style.textColor), parseColor(style.backgroundColor)) >= 3);
});