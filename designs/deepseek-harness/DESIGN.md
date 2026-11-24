---
version: alpha
name: DeepSeek Harness
description: Instrument-grade, near-monochrome interface for an agentic coding harness. Hairline structure, dense type, a single blue signal.
---

# DeepSeek Harness

## Overview

DeepSeek Harness is a **control surface, not a destination page**. The UI behaves like a piece of measurement equipment: quiet chrome, precise alignment, and one job — keep the operator's attention on the model's output.

Personality: engineering-instrument minimalism, closer to a terminal multiplexer or an IDE than to a chat product. Density is a feature; whitespace is rationed. Surfaces stay near-monochrome (ink on white, off-white on near-black), and the only saturated color is the DeepSeek blue used as a **signal** — link, active state, focus ring, running indicator — never as decoration.

Both themes are first-class peers, not an afterthought: light is `#FFFFFF` canvas with `#0F1115` ink; dark is `#151517` canvas with `#F9FAFB` ink. Structure is carried by 1px hairlines and tonal steps, not by shadows or gradients.

Motion is functional only: state transitions in 120–160ms ease-out, no entrance choreography, no spring, no parallax.

## Colors

The palette is a neutral-bluish grayscale plus one accent. Grays are deliberately blue-tinted so the UI reads cool and technical rather than warm.

- **Primary (`#0F1115`)**: Deep Ink. All body copy, headings, primary button fill, and the brand mark. Pure black is avoided — this reads sharper on screens and leaves room for `#000` to mean "hard border".
- **Primary Hover (`#43454A`)**: The ink fill lightens on hover instead of adding an overlay.
- **Secondary (`#61666B`)**: Slate. Metadata, captions, icons at rest, secondary button labels. Never used for body copy.
- **Tertiary (`#4176E6`)**: DeepSeek Blue. The single signal color: links, selection, focus, active nav, streaming indicator. If blue appears twice on a screen, one of them is a bug.
- **Neutral (`#FFFFFF`)**: Canvas and the fill of floating controls (composer, menus, cards).
- **Surface Sunken (`#F5F6F7`)**: Inline inputs, selected rows, chips.
- **Surface Raised (`#F9FAFB`)**: Sidebar, code banners, tool-call cards.
- **Border Hairline (`#0000001A`)**: 1px structure. This is what replaces shadows.
- **User Bubble (`#EDF3FE`)**: The one place a tinted surface is allowed — the operator's own turn, marked in pale blue.
- **Semantic states** stay literal: green `#22C55E` for success/diff-added, amber `#F59E0B` for warnings, red `#EC1313` for errors/diff-deleted. They are never repurposed as brand colors.

Dark theme is a tonal inversion, not a dimming filter: canvas `#151517`, layers step up through `#232324`, `#2C2C2E`, `#353638`, ink becomes `#F9FAFB`, borders become `#FFFFFF1F`, and the accent brightens to `#7AAAFF` to hold equal perceived weight.

```yaml
colors:
  primary: "#0F1115"
  primary-hover: "#43454A"
  secondary: "#61666B"
  tertiary: "#4176E6"
  tertiary-hover: "#5686FE"
  neutral: "#FFFFFF"
  surface-sunken: "#F5F6F7"
  surface-raised: "#F9FAFB"
  surface-overlay: "#F8F9FA"
  border-hairline: "#0000001A"
  border-strong: "#00000029"
  user-bubble: "#EDF3FE"
  code-surface: "#F9FAFB"
  code-text: "#3C3C3D"
  success: "#22C55E"
  warning: "#F59E0B"
  error: "#EC1313"
  tooltip-surface: "#2C2C2E"
  toast-surface: "#353638"
  canvas-dark: "#151517"
  surface-dark-1: "#232324"
  surface-dark-2: "#2C2C2E"
  surface-dark-3: "#353638"
  ink-dark: "#F9FAFB"
  secondary-dark: "#CFD3D6"
  tertiary-dark: "#7AAAFF"
  border-dark: "#FFFFFF1F"
```

## Typography

One sans family, two weights, one mono family. The system stack is intentional: the harness runs on the operator's machine, so it should inherit the OS's own UI voice (`PingFang SC` and `Microsoft YaHei` are part of the stack, not fallbacks of last resort). Montserrat is reserved for the brand wordmark and never appears in product copy.

- **Display / Headline**: 24px and 20px at weight 500 with tight leading. Used for empty states and panel titles only — this is a tool, not a landing page.
- **Body**: 14px / 24px is the conversational default; 16px is reserved for the composer and long-form reading panes, 13px for dense sidebars.
- **Labels**: 11–13px at weight 500. Uppercase is allowed only for section eyebrows and keycaps, with 0.04em tracking.
- **Code**: 12px / 19px mono for inline code blocks and diffs, 11px / 16px for terminal output and gutter numbers. Numbers should be tabular; code never inherits the sans stack.

CJK runs at the same size as Latin but needs the extra line height already built into these tokens — do not tighten leading when Chinese is present.

```yaml
typography:
  display-lg:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: 24px
    fontWeight: 500
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: 20px
    fontWeight: 500
    lineHeight: 28px
  headline-md:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
  body-lg:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  body-md:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: 14px
    fontWeight: 400
    lineHeight: 24px
  body-sm:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: 13px
    fontWeight: 400
    lineHeight: 22px
  label-md:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
  label-sm:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: 12px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.01em
  label-xs:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.04em
  code-md:
    fontFamily: '"SF Mono", "JetBrains Mono", Consolas, Menlo, monospace'
    fontSize: 12px
    fontWeight: 400
    lineHeight: 19px
  code-sm:
    fontFamily: '"SF Mono", "JetBrains Mono", Consolas, Menlo, monospace'
    fontSize: 11px
    fontWeight: 400
    lineHeight: 16px
```

## Layout

A 4px base grid with an 8px rhythm. Every gap, padding, and row height is a multiple of 4; odd values (6px, 10px, 14px) are permitted only for optical correction inside a component, never for structural spacing.

The conversation column is fixed-measure and centered: `min(100% - 32px, 920px)` for turns, `952px` for the docked composer, so prose never runs past a comfortable line length. The sidebar is a narrow rail with 12px inline padding and its own 5px scrollbar; the right dock and titlebar share the same hairline language. Windows get a 16px outer radius; panels that dock to the viewport edge get 28px only on the floating edge.

Vertical rhythm: 32px between turns, 12px between a tool call and its output, 8px inside stacked controls, 4px between a label and its value. Density beats airiness — if a spacer is not doing structural work, remove it.

```yaml
spacing:
  base: 4px
  xxs: 2px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
  gutter: 12px
  turn-gap: 32px
  row-height: 32px
  control-height-sm: 28px
  control-height-md: 32px
  content-width: 920px
  composer-width: 952px
  sidebar-inline-padding: 12px
```

## Elevation & Depth

Hierarchy is tonal, not cast. Cards and panels do **not** float on shadows; they sit on hairline borders (`#0000001A` at 1px) and a one-step background shift (white → `#F9FAFB` → `#F5F6F7`). A surface that needs to feel "above" gains a slightly stronger border (`#00000029`), not a bigger blur.

Shadows exist only for genuinely floating layers — menus, popovers, toasts — and stay nearly invisible: `0 2px 4px rgba(0,0,0,5%)` for level 1, `0 4px 12px rgba(0,0,0,2%)` plus `0 2px 8px rgba(0,0,0,4%)` for level 2, `0 12px 32px rgba(0,0,0,8%)` for the top layer. Their job is to detach the layer, not to decorate it.

Menus and the composer queue are **translucent**: `#F8F9FA` at ~94% with a 12px backdrop blur and a hairline edge, so the transcript remains faintly legible behind them. In dark theme the same holds with `#43454A` at ~45%. Never blur more than 16px; heavy glass reads as marketing, not as a tool.

Modals and command palettes use a 28px radius, a hairline, and a 40% black mask — no scrim gradient.

## Shapes

Shape language is **engineered softness**: small radii on controls, larger on containers, and nothing round except dots, chips, and avatars.

Controls (buttons, inline inputs, menu items) use 8px; composite containers (cards, code blocks, message bubbles) use 12px; the composer and docking panels use 16px; the floating queue uses 16px on its top corners only; modals and command palettes use 28px; pills, chips, and status dots use full rounding. 4px exists solely for tight inner elements — keycaps, swatches, inline tags.

One view uses at most three radius values, and a nested element's radius is always one step smaller than its container's.

```yaml
rounded:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  panel: 28px
  full: 9999px
```

## Components

**Buttons** are 32px tall with 14px horizontal padding and 8px radius. The primary button is an ink fill (`#0F1115`) with white label and no shadow; hover lightens the fill to `#43454A`, never scales it. Secondary buttons are white with a hairline border and ink label. Ghost buttons are borderless, slate label, and only gain a `#F5F6F7` fill on hover or when active. One primary button per screen — everything else is secondary or ghost.

**The composer** is the visual anchor: a white 16px-radius card, hairline border, 12px padding, ink text at 14px, and the send control pinned bottom-right. It stays docked, never grows into a modal, and its focus state is a 2px `#4176E6` ring at 20% opacity — the only glow-like treatment in the system.

**Message turns** are flat. The operator's turn is a `#EDF3FE` 12px-radius bubble, right-aligned, no tail, no shadow. The assistant's turn has no bubble at all — it sits directly on the canvas at 14px/24px, because it is the content, not a card.

**Tool calls** are collapsible `#F9FAFB` cards with a hairline border, 12px radius, a mono 11px status line, and a chevron that rotates 90°. Their running state is a pulsing blue dot; success and failure are 8px dots in green and red. Never use the accent color for a card fill.

**Code blocks** use `#F9FAFB` with a `#F5F6F7` banner, 12px radius, mono 12px / 19px body, and a copy affordance that appears on hover only. Diffs add `#E6F4E7` / `#FCE6E2` row fills with 3px gutter markers.

**Chips** are 20px tall, full-radius, `#F5F6F7` fill, slate 12px label, 8px horizontal padding. They are informational, never interactive — interactive selection uses a menu item or a segmented control instead.

**Menus** are translucent floating layers: 12px radius, hairline edge, 6px padding, 28px-tall items with 8px inner padding and 4px radius. The highlighted item uses `#F5F6F7`, not blue; blue is reserved for a checked state or a keyboard shortcut hint.

**Tooltips and toasts** are the only heavy-dark surfaces: `#2C2C2E` with white 12px text for tooltips (6px radius, 6px/8px padding), `#353638` with white 13px text for toasts (12px radius, 10px/14px padding). No icons required — text carries the message.

```yaml
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    padding: 8px 14px
    height: 32px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.neutral}"
    rounded: "{rounded.sm}"
  button-secondary:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    padding: 8px 14px
    height: 32px
  button-ghost:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.secondary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    padding: 6px 10px
    height: 28px
  composer:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: 12px
  message-user:
    backgroundColor: "{colors.user-bubble}"
    textColor: "{colors.primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 12px 16px
  message-assistant:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
    typography: "{typography.body-md}"
    padding: 0px
  tool-card:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.primary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: 12px
  tool-status:
    textColor: "{colors.secondary}"
    typography: "{typography.label-xs}"
    size: 8px
  code-block:
    backgroundColor: "{colors.code-surface}"
    textColor: "{colors.code-text}"
    typography: "{typography.code-md}"
    rounded: "{rounded.md}"
    padding: 12px
  menu:
    backgroundColor: "{colors.surface-overlay}"
    textColor: "{colors.primary}"
    rounded: "{rounded.md}"
    padding: 6px
  menu-item:
    backgroundColor: "{colors.surface-overlay}"
    textColor: "{colors.primary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.xs}"
    padding: 6px 8px
    height: 28px
  chip:
    backgroundColor: "{colors.surface-sunken}"
    textColor: "{colors.secondary}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 2px 8px
    height: 20px
  inline-input:
    backgroundColor: "{colors.surface-sunken}"
    textColor: "{colors.primary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: 6px 10px
    height: 28px
  tooltip:
    backgroundColor: "{colors.tooltip-surface}"
    textColor: "{colors.neutral}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.sm}"
    padding: 6px 8px
  toast:
    backgroundColor: "{colors.toast-surface}"
    textColor: "{colors.neutral}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 10px 14px
  status-dot:
    backgroundColor: "{colors.success}"
    size: 8px
  status-dot-warning:
    backgroundColor: "{colors.warning}"
    size: 8px
  status-dot-error:
    backgroundColor: "{colors.error}"
    size: 8px
  brand-mark:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral}"
    rounded: "{rounded.full}"
    size: 20px
```

## Do's and Don'ts

- Do use ink fill for the single most important action on a screen; do not introduce a blue primary button
- Do keep blue to one occurrence per view — link, active, or focus, whichever is load-bearing
- Do build structure from 1px hairlines and one-step tonal shifts before reaching for a shadow
- Do keep the assistant's answer on the bare canvas; only the operator gets a bubble
- Do run every spacing value through the 4px grid, and every radius through the defined scale
- Do keep at most two font weights in a single view (400 and 500); 600+ reads as marketing
- Do set code, identifiers, paths, and commands in mono at 12px, with tabular numerals
- Don't use gradients, glows, or accent-colored surfaces anywhere in the chrome
- Don't exceed 12px backdrop blur, and never blur the primary transcript layer
- Don't put Montserrat in product copy — it is the wordmark only
- Don't let prose run past 920px or below 13px for any persistent label
- Don't set the accent at 13–14px on white — it measures 4.2:1; use it at 16px/500 or larger, or pair it with an underline
- Don't mix more than three radii in one view, or reuse a saturated state color as a brand color

## Appendix: CSS Variable Mapping

The shipped app exposes the same values as CSS custom properties, so a token here can be read as a variable there. This section is informational and does not affect token parsing.

| DESIGN.md token | CSS variable | Value (light) |
| --- | --- | --- |
| `colors.primary` | `--dsw-alias-label-primary` | `#0F1115` |
| `colors.secondary` | `--dsw-alias-label-secondary` | `#61666B` |
| `colors.tertiary` | `--dsw-alias-link` | `#4176E6` |
| `colors.neutral` | `--dsw-alias-bg-base` | `#FFFFFF` |
| `colors.surface-sunken` | `--dsw-static-neutral-bluish-60` | `#F5F6F7` |
| `colors.surface-raised` | `--dsw-static-neutral-bluish-50` | `#F9FAFB` |
| `colors.surface-overlay` | `--dsw-specific-menu` | `#F8F9FA` (94%) |
| `colors.border-hairline` | `--dsw-alias-border-l2` | `#0000001A` |
| `colors.user-bubble` | `--dsw-specific-bubble` | `#EDF3FE` |
| `colors.code-surface` | `--dsw-alias-markdown-code-block` | `#F9FAFB` |
| `colors.canvas-dark` | `--dsw-alias-bg-base` (dark) | `#151517` |
| `rounded.sm` | `--dsw-radius-sm` | `8px` |
| `rounded.md` | `--dsw-radius-md` | `12px` |
| `rounded.lg` | `--dsw-radius-lg` | `16px` |
| `rounded.panel` | `--dsw-radius-panel` | `28px` |
| `typography.body-md` | `--dsw-font-markdown-base` | `14px / 24px` |
| `typography.code-md` | `--dsw-font-markdown-code` | `12px / 19px` |
| `spacing.content-width` | `--dsh-chat-content-width` | `920px` |