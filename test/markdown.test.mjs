import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = await readFile(join(root, "client", "markdown.js"), "utf8");
const markdown = new Function(
  `${source}\nreturn { dcRenderMarkdown, dcRenderDocument, dcRenderInline, dcSplitFrontmatter };`,
)();

test("renders headings, lists, tables and code blocks", () => {
  const html = markdown.dcRenderMarkdown(
    "# Title\n\n- one\n- two\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n```js\nconst x = 1;\n```\n",
  );
  assert.match(html, /<h1>Title<\/h1>/);
  assert.match(html, /<ul><li>one<\/li><li>two<\/li><\/ul>/);
  assert.match(html, /<table class="dc-table">/);
  assert.match(html, /<td>1<\/td>/);
  assert.match(html, /<pre class="dc-code"><code>const x = 1;<\/code><\/pre>/);
});

test("escapes raw HTML and unsafe links", () => {
  const html = markdown.dcRenderMarkdown(
    '<script>alert(1)</script>\n\n[click](javascript:alert(1)) [ok](https://example.com/a?b=1&c=2)\n\n<img src=x onerror=alert(1)>\n',
  );
  assert.equal(html.includes("<script>"), false);
  assert.equal(html.includes("<img"), false);
  assert.equal(html.includes("javascript:"), false);
  assert.match(html, /\[click\]\(javascript:alert\(1\)\)|click/);
  assert.match(html, /<a href="https:\/\/example.com\/a\?b=1&amp;c=2" target="_blank" rel="noopener noreferrer">ok<\/a>/);
});

test("keeps inline code, bold and italics", () => {
  const html = markdown.dcRenderInline("a **bold** and `code` and *em*");
  assert.match(html, /<strong>bold<\/strong>/);
  assert.match(html, /<code>code<\/code>/);
  assert.match(html, /<em>em<\/em>/);
});

test("renders frontmatter separately from the body", () => {
  const html = markdown.dcRenderDocument("---\nname: Test\ncolors:\n  canvas: \"#fff\"\n---\n\n# Body\n\nText.\n");
  assert.match(html, /<details class="dc-fm">/);
  assert.match(html, /name: Test/);
  assert.match(html, /<h1>Body<\/h1>/);
  assert.equal(html.includes("<details"), true);
});

test("does not render block HTML inside table cells", () => {
  const html = markdown.dcRenderMarkdown("| A |\n| --- |\n| <b>x</b> |\n");
  assert.equal(html.includes("<b>x</b>"), false);
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
});