import test from "node:test";
import assert from "node:assert/strict";

import { parseYamlSubset } from "../lib/yaml.js";

test("parses nested maps, quoted values, numbers and comments", () => {
  const parsed = parseYamlSubset(`# leading comment
version: alpha
name: "Airbnb-design-analysis"
colors:
  primary: "#ff385c"
  ink: '#222222'
typography:
  body:
    fontFamily: "-apple-system, 'Segoe UI', sans-serif"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.43
    letterSpacing: -0.01em
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    padding: 14px 24px
    description: "Primary CTA"
  # a comment between keys
  status-dot:
    size: 8px
`);
  assert.equal(parsed.version, "alpha");
  assert.equal(parsed.name, "Airbnb-design-analysis");
  assert.deepEqual(parsed.colors, { primary: "#ff385c", ink: "#222222" });
  assert.equal(parsed.typography.body.fontSize, "14px");
  assert.equal(parsed.typography.body.fontWeight, 500);
  assert.equal(parsed.typography.body.lineHeight, 1.43);
  assert.equal(parsed.components["button-primary"].padding, "14px 24px");
  assert.equal(parsed.components["status-dot"].size, "8px");
});

test("keeps block scalars, escaped quotes and CRLF input", () => {
  const parsed = parseYamlSubset(
    '\uFEFFdescription: |\r\n  First line.\r\n  Second "quoted" line.\r\nname: "A \\"quoted\\" name"\r\nnote: >\r\n  folded text\r\n  on one line\r\n',
  );
  assert.equal(parsed.description, 'First line.\nSecond "quoted" line.');
  assert.equal(parsed.name, 'A "quoted" name');
  assert.equal(parsed.note, "folded text on one line");
});

test("ignores unsupported lines instead of throwing", () => {
  const parsed = parseYamlSubset(`colors:
  primary: "#fff"
  - a list item
  random text
2xl: 32px
`);
  assert.deepEqual(parsed.colors, { primary: "#fff" });
  assert.equal(parsed["2xl"], "32px");
});

test("does not treat a hash inside a quoted value as a comment", () => {
  const parsed = parseYamlSubset('colors:\n  primary: "#ff385c" # trailing note\n');
  assert.equal(parsed.colors.primary, "#ff385c");
});