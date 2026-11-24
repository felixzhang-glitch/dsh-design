/**
 * The token-driven demo board.
 *
 * Everything inside `.dc-demo` is styled from the document's own tokens through
 * CSS custom properties; the token panels below it use the Harness theme so the
 * console chrome stays consistent with the host.
 *
 * This file is concatenated into the Client bundle and must not use ESM syntax.
 */

const hDemo = React.createElement;

function dcTypeStyle(token) {
  if (token === null || token === undefined) return {};
  const style = {};
  if (token.fontFamily !== undefined) style.fontFamily = token.fontFamily;
  if (token.fontSize !== undefined) style.fontSize = token.fontSize;
  if (token.fontWeight !== undefined) style.fontWeight = token.fontWeight;
  if (token.lineHeight !== undefined) style.lineHeight = token.lineHeight;
  if (token.letterSpacing !== undefined) style.letterSpacing = token.letterSpacing;
  return style;
}

function dcHumanize(name) {
  const text = String(name ?? "").replace(/[-_]+/g, " ").trim();
  if (text === "") return name;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function dcClampPadding(value) {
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

function dcComponent(component, themeId) {
  if (component === null || component === undefined) return null;
  return component.styles[themeId] ?? component.styles.default ?? null;
}

function dcDemoVars(theme, preview) {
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

function dcPx(value) {
  const match = String(value ?? "").match(/^(-?\d+(?:\.\d+)?)px$/);
  return match === null ? null : Number(match[1]);
}

function dcCapLength(value, max) {
  const px = dcPx(value);
  return px === null ? value : `${Math.min(px, max)}px`;
}

/** Keep component specimens readable; the declared type scale stays in the typography board. */
function dcCapType(token, maxFontSize) {
  const style = dcTypeStyle(token);
  if (style.fontSize !== undefined) style.fontSize = dcCapLength(style.fontSize, maxFontSize);
  return style;
}

function DemoGallery({ preview, themeId, t }) {
  if (preview.components.length === 0) return null;
  const visible = preview.components.slice(0, 28);
  return hDemo(
    "div",
    { className: "dc-demoSection" },
    hDemo(
      "span",
      { className: "dc-demoSectionTitle", style: { color: "var(--dc-muted)" } },
      `${t("demoSectionComponents")} · ${preview.components.length}`,
    ),
    hDemo(
      "div",
      { className: "dc-demoGallery" },
      visible.map((component) => {
        const style = dcComponent(component, themeId) ?? {};
        const isDot = style.size !== null && style.typography === null && style.padding === null;
        return hDemo(
          "div",
          { key: component.name, className: "dc-demoComp" },
          isDot
            ? hDemo("span", {
                className: "dc-demoDot",
                style: {
                  width: style.size,
                  height: style.size,
                  background: style.backgroundColor ?? "var(--dc-accent)",
                  borderRadius: style.radius ?? "var(--dc-r-pill)",
                },
              })
            : hDemo(
                "span",
                {
                  className: "dc-demoCompBox",
                  style: {
                    background: style.backgroundColor ?? "transparent",
                    color: style.textColor ?? "var(--dc-ink)",
                    borderRadius: style.radius ?? "var(--dc-r-sm)",
                    padding: dcClampPadding(style.padding) ?? "6px 10px",
                    border: style.borderColor === null ? "1px solid transparent" : `1px solid ${style.borderColor}`,
                    height: style.height ?? undefined,
                    ...dcCapType(style.typography, 13),
                  },
                },
                dcHumanize(component.name),
              ),
          hDemo("span", { className: "dc-demoCompName", title: component.description ?? component.name }, component.name),
        );
      }),
    ),
  );
}

function DemoSurface({ preview, themeId, t }) {
  if (preview.components.length === 0) return null;
  const theme = preview.themes.find((entry) => entry.id === themeId) ?? preview.themes[0];
  return hDemo(
    "div",
    { className: "dc-demo", style: dcDemoVars(theme.theme, preview) },
    hDemo(DemoGallery, { preview, themeId, t }),
  );
}

function SwatchGrid({ palette, t, onCopy }) {
  return hDemo(
    "div",
    { className: "dc-swatches" },
    palette.map((entry) =>
      hDemo(
        "button",
        {
          key: entry.name,
          type: "button",
          className: "dc-swatch",
          title: `${entry.name}: ${entry.value}`,
          onClick: () => onCopy(entry.value),
        },
        hDemo("span", { className: "dc-swatchChip", style: { background: entry.value } }),
        hDemo("span", { className: "dc-swatchName" }, entry.name),
        hDemo("span", { className: "dc-swatchValue" }, entry.value),
        entry.role === null ? null : hDemo("span", { className: "dc-swatchRole" }, entry.role),
      ),
    ),
  );
}

function TypeSpecimens({ preview, t }) {
  const fonts = preview.fonts;
  return hDemo(
    "div",
    { className: "dc-typeList" },
    hDemo(
      "p",
      { className: "dc-hint" },
      `${t("fontFallback")} · ${t("fontDeclared")}: ${fonts.display}`,
    ),
    preview.typography.map((entry) => {
      const token = entry.token;
      const metrics = [token.fontSize, token.fontWeight, token.lineHeight === undefined ? null : `LH ${token.lineHeight}`, token.letterSpacing === undefined ? null : `LS ${token.letterSpacing}`]
        .filter(Boolean)
        .join(" · ");
      return hDemo(
        "div",
        { key: entry.name, className: "dc-typeRow" },
        hDemo(
          "div",
          { className: "dc-typeMeta" },
          hDemo("b", null, entry.name),
          hDemo("span", null, metrics),
        ),
        hDemo(
          "div",
          { className: "dc-typeSample", style: dcTypeStyle(token) },
          `${t("typeSample")} · 设计系统 0123456789`,
        ),
      );
    }),
  );
}

function RadiusScale({ preview, t }) {
  const values = preview.radii.slice(0, 10);
  return hDemo(
    "div",
    { className: "dc-scales" },
    values.map((entry) =>
      hDemo(
        "div",
        { key: entry.name, className: "dc-scaleItem" },
        hDemo("span", { className: "dc-radiusBox", style: { borderRadius: entry.value } }),
        hDemo("span", { className: "dc-scaleName" }, entry.name),
        hDemo("span", { className: "dc-scaleValue" }, entry.value),
      ),
    ),
  );
}

function SpacingScale({ preview, t }) {
  const values = preview.spacing.slice(0, 14);
  const max = values.reduce((best, entry) => {
    const num = Number.parseFloat(entry.value);
    return Number.isFinite(num) && num > best ? num : best;
  }, 1);
  return hDemo(
    "div",
    { className: "dc-spacingList" },
    values.map((entry) => {
      const num = Number.parseFloat(entry.value);
      const width = Number.isFinite(num) ? `${Math.max(2, Math.round((num / max) * 180))}px` : "auto";
      return hDemo(
        "div",
        { key: entry.name, className: "dc-spacingRow" },
        hDemo("span", { className: "dc-scaleName" }, entry.name),
        hDemo("span", { className: "dc-spacingBar", style: { width } }),
        hDemo("span", { className: "dc-scaleValue" }, entry.value),
      );
    }),
  );
}

function ComponentSpecs({ preview, themeId, t }) {
  if (preview.components.length === 0) {
    return hDemo("p", { className: "dc-hint" }, t("componentsEmpty"));
  }
  return hDemo(
    "details",
    { className: "dc-specs" },
    hDemo("summary", null, `${t("specsTitle")} · ${preview.components.length}`),
    hDemo(
      "div",
      { className: "dc-tableWrap" },
      hDemo(
        "table",
        { className: "dc-table" },
        hDemo(
          "thead",
          null,
          hDemo(
            "tr",
            null,
            hDemo("th", null, t("componentName")),
            hDemo("th", null, t("componentBg")),
            hDemo("th", null, t("componentFg")),
            hDemo("th", null, t("componentRadius")),
            hDemo("th", null, t("componentPadding")),
          ),
        ),
        hDemo(
          "tbody",
          null,
          preview.components.map((component) => {
            const style = dcComponent(component, themeId) ?? {};
            return hDemo(
              "tr",
              { key: component.name },
              hDemo("td", { className: "dc-specName" }, component.name),
              hDemo("td", null, hDemo("span", { className: "dc-specSwatch", style: { background: style.backgroundColor ?? "transparent" } }), style.backgroundColor ?? "—"),
              hDemo("td", null, hDemo("span", { className: "dc-specSwatch", style: { background: style.textColor ?? "transparent" } }), style.textColor ?? "—"),
              hDemo("td", null, style.radius ?? "—"),
              hDemo("td", null, style.padding ?? (style.size === null ? "—" : style.size)),
            );
          }),
        ),
      ),
    ),
  );
}

function TokenBoard({ preview, themeId, t, onCopy }) {
  return hDemo(
    "div",
    { className: "dc-tokens" },
    hDemo("h3", { className: "dc-h3" }, t("sectionPalette")),
    hDemo(SwatchGrid, { palette: preview.palette, t, onCopy }),
    hDemo("h3", { className: "dc-h3" }, t("sectionType")),
    hDemo(TypeSpecimens, { preview, t }),
    hDemo("h3", { className: "dc-h3" }, t("sectionRadius")),
    hDemo(RadiusScale, { preview, t }),
    hDemo("h3", { className: "dc-h3" }, t("sectionSpacing")),
    hDemo(SpacingScale, { preview, t }),
    hDemo("h3", { className: "dc-h3" }, t("sectionComponents")),
    hDemo(ComponentSpecs, { preview, themeId, t }),
  );
}

function DemoBoard({ preview, t, onCopy }) {
  const [themeId, setThemeId] = React.useState(preview.defaultThemeId);
  const active = preview.themes.some((entry) => entry.id === themeId) ? themeId : preview.themes[0].id;
  const activeTheme = preview.themes.find((entry) => entry.id === active) ?? preview.themes[0];
  const hasComponents = preview.components.length > 0;
  return hDemo(
    "div",
    { className: "dc-preview" },
    hasComponents
      ? hDemo(
          "div",
          { className: "dc-previewBar" },
          preview.themes.length > 1
            ? hDemo(
                "div",
                { className: "dc-seg" },
                preview.themes.map((entry) =>
                  hDemo(
                    "button",
                    {
                      key: entry.id,
                      type: "button",
                      className: entry.id === active ? "dc-segBtn is-on" : "dc-segBtn",
                      onClick: () => setThemeId(entry.id),
                    },
                    entry.id === "dark" ? t("themeDark") : t("themeDefault"),
                  ),
                ),
              )
            : hDemo("span", { className: "dc-hint" }, activeTheme.mode === "dark" ? t("themeNativeDark") : t("themeNativeLight")),
          hDemo("span", { className: "dc-previewHint" }, t("previewHint")),
        )
      : null,
    hasComponents
      ? hDemo(DemoSurface, { preview, themeId: active, t })
      : hDemo("div", { className: "dc-banner" }, t("componentsEmpty")),
    hDemo(TokenBoard, { preview, themeId: active, t, onCopy }),
  );
}
