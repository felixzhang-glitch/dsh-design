/**
 * Markdown rendering for the document tab.
 *
 * The library is local and user-owned, but documents can be uploaded, so every
 * text run is escaped and link targets are restricted to http(s), mailto,
 * fragments and absolute paths. No raw HTML from the document ever reaches the
 * page; only the tags built here do.
 *
 * This file is concatenated into the Client bundle and must not use ESM syntax.
 */

function dcEscape(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function dcSafeHref(href) {
  const value = String(href ?? "").replace(/&amp;/g, "&").trim();
  if (value === "") return null;
  if (/^(https?:|mailto:)/i.test(value)) return value;
  if (value.startsWith("#") && !/[<>"\s]/.test(value)) return value;
  if (value.startsWith("/") && !/^\/\//.test(value) && !/[<>"\s]/.test(value)) return value;
  return null;
}

function dcRenderInline(text) {
  const codeSpans = [];
  let out = dcEscape(text).replace(/`([^`\n]+)`/g, (_whole, code) => {
    codeSpans.push(code);
    return `\u0000${codeSpans.length - 1}\u0000`;
  });

  out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, "$1");
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (whole, label, href) => {
    const safe = dcSafeHref(href);
    if (safe === null) return label;
    return `<a href="${dcEscape(safe)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/__([^_]+)__/g, "<strong>$1</strong>");
  out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  out = out.replace(/(^|[^_])_([^_\n]+)_/g, "$1<em>$2</em>");
  out = out.replace(/\u0000(\d+)\u0000/g, (_whole, index) => `<code>${dcEscape(codeSpans[Number(index)] ?? "")}</code>`);
  return out;
}

function dcSplitFrontmatter(markdown) {
  const text = String(markdown ?? "").replace(/^\uFEFF/, "");
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (match === null) return { frontmatter: null, body: text };
  return { frontmatter: match[1], body: text.slice(match[0].length) };
}

function dcSplitRow(line) {
  let text = String(line).trim();
  if (text.startsWith("|")) text = text.slice(1);
  if (text.endsWith("|")) text = text.slice(0, -1);
  return text.split("|").map((cell) => cell.trim());
}

function dcIsTableSeparator(line) {
  const text = String(line).trim();
  if (text === "" || !text.includes("-")) return false;
  return /^\|?[\s:|-]+\|[\s:|-]*$/.test(text);
}

function dcIsSpecialStart(line) {
  const text = line.trim();
  return (
    text === "" ||
    /^#{1,6}\s/.test(text) ||
    text.startsWith("```") ||
    text.startsWith("|") ||
    text.startsWith(">") ||
    /^[-*+]\s+/.test(text) ||
    /^\d+[.)]\s+/.test(text) ||
    /^ {0,3}([-*_])\s*(\1\s*){2,}$/.test(text)
  );
}

function dcRenderMarkdown(markdown) {
  const lines = String(markdown ?? "").replace(/\r\n?/g, "\n").split("\n");
  const html = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    const trimmed = line.trim();

    if (trimmed === "") {
      index += 1;
      continue;
    }

    const fence = trimmed.match(/^```\s*([A-Za-z0-9_+-]*)\s*$/);
    if (fence !== null) {
      index += 1;
      const code = [];
      while (index < lines.length && !/^\s*```\s*$/.test(lines[index])) {
        code.push(lines[index]);
        index += 1;
      }
      index += 1;
      html.push(`<pre class="dc-code"><code>${dcEscape(code.join("\n"))}</code></pre>`);
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (heading !== null) {
      const level = heading[1].length;
      html.push(`<h${level}>${dcRenderInline(heading[2])}</h${level}>`);
      index += 1;
      continue;
    }

    if (/^ {0,3}([-*_])\s*(\1\s*){2,}$/.test(trimmed)) {
      html.push("<hr/>");
      index += 1;
      continue;
    }

    if (trimmed.startsWith("|") && index + 1 < lines.length && dcIsTableSeparator(lines[index + 1])) {
      const header = dcSplitRow(trimmed);
      index += 2;
      const rows = [];
      while (index < lines.length && lines[index].trim().startsWith("|")) {
        rows.push(dcSplitRow(lines[index]));
        index += 1;
      }
      const head = header.map((cell) => `<th>${dcRenderInline(cell)}</th>`).join("");
      const body = rows
        .map((row) => `<tr>${header.map((_cell, column) => `<td>${dcRenderInline(row[column] ?? "")}</td>`).join("")}</tr>`)
        .join("");
      html.push(`<div class="dc-tableWrap"><table class="dc-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`);
      continue;
    }

    if (trimmed.startsWith(">")) {
      const quote = [];
      while (index < lines.length && lines[index].trim().startsWith(">")) {
        quote.push(lines[index].trim().replace(/^>\s?/, ""));
        index += 1;
      }
      html.push(`<blockquote><p>${dcRenderInline(quote.join(" "))}</p></blockquote>`);
      continue;
    }

    if (/^[-*+]\s+/.test(trimmed) || /^\d+[.)]\s+/.test(trimmed)) {
      const ordered = /^\d+[.)]\s+/.test(trimmed);
      const items = [];
      while (index < lines.length) {
        const candidate = lines[index].trim();
        const match = ordered ? candidate.match(/^\d+[.)]\s+(.*)$/) : candidate.match(/^[-*+]\s+(.*)$/);
        if (match === null) break;
        items.push(`<li>${dcRenderInline(match[1])}</li>`);
        index += 1;
      }
      html.push(ordered ? `<ol>${items.join("")}</ol>` : `<ul>${items.join("")}</ul>`);
      continue;
    }

    const paragraph = [];
    while (index < lines.length && !dcIsSpecialStart(lines[index])) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    if (paragraph.length === 0) {
      index += 1;
      continue;
    }
    html.push(`<p>${dcRenderInline(paragraph.join(" "))}</p>`);
  }

  return html.join("\n");
}

/** Render a full document, keeping the token frontmatter available on demand. */
function dcRenderDocument(markdown) {
  const { frontmatter, body } = dcSplitFrontmatter(markdown);
  const parts = [];
  if (frontmatter !== null) {
    parts.push(
      `<details class="dc-fm"><summary>frontmatter</summary><pre class="dc-code">${dcEscape(frontmatter)}</pre></details>`,
    );
  }
  parts.push(dcRenderMarkdown(body));
  return parts.join("\n");
}