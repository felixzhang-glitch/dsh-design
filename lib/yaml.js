/**
 * Minimal YAML reader for the subset DESIGN.md uses.
 *
 * The files in this library all share the same shape: two-space nested maps,
 * quoted or plain scalars, and the occasional `|` / `>` block scalar for the
 * description. Lists, anchors, tags, and flow collections do not appear, so
 * they are intentionally unsupported instead of half-implemented.
 *
 * Parsing is only a transport step: every value is treated as untrusted text
 * and sanitized again when the preview model is built.
 */

const KEY_RE = /^([A-Za-z0-9_][A-Za-z0-9_-]*):(?:[ \t]+(.*))?$/;

/**
 * @param {string} text
 * @returns {Record<string, unknown>}
 */
export function parseYamlSubset(text) {
  const root = {};
  /** @type {{ indent: number, obj: Record<string, unknown> }[]} */
  const stack = [{ indent: -1, obj: root }];
  const lines = String(text ?? "")
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/);

  let index = 0;
  while (index < lines.length) {
    const raw = lines[index];
    index += 1;
    if (raw.trim() === "" || /^\s*#/.test(raw)) continue;
    const indent = raw.length - raw.trimStart().length;
    const body = raw.trim();

    const match = body.match(KEY_RE);
    if (match === null) continue;

    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) stack.pop();
    const parent = stack[stack.length - 1].obj;
    const key = match[1];
    const valueText = match[2] ?? "";

    const block = valueText.match(/^([|>])[+-]?\s*(?:#.*)?$/);
    if (block !== null) {
      const collected = [];
      while (index < lines.length) {
        const line = lines[index];
        if (line.trim() === "") {
          collected.push("");
          index += 1;
          continue;
        }
        const lineIndent = line.length - line.trimStart().length;
        if (lineIndent <= indent) break;
        collected.push(line.slice(Math.min(lineIndent, indent + 2)));
        index += 1;
      }
      while (collected.length > 0 && collected[collected.length - 1] === "") collected.pop();
      while (collected.length > 0 && collected[0] === "") collected.shift();
      parent[key] = collected.join(block[1] === "|" ? "\n" : " ");
      continue;
    }

    if (valueText === "" || /^#/.test(valueText)) {
      const child = {};
      parent[key] = child;
      stack.push({ indent, obj: child });
      continue;
    }

    parent[key] = parseScalar(valueText);
  }

  return root;
}

function parseScalar(raw) {
  const text = raw.trim();
  if (text === "") return "";
  const first = text[0];

  if (first === '"') {
    let out = "";
    let index = 1;
    while (index < text.length) {
      const ch = text[index];
      if (ch === "\\") {
        const next = text[index + 1];
        if (next === "n") out += "\n";
        else if (next === "t") out += "\t";
        else if (next === "r") out += "\r";
        else if (next === '"') out += '"';
        else if (next === "\\") out += "\\";
        else out += next ?? "";
        index += 2;
        continue;
      }
      if (ch === '"') return out;
      out += ch;
      index += 1;
    }
    return out;
  }

  if (first === "'") {
    let out = "";
    let index = 1;
    while (index < text.length) {
      const ch = text[index];
      if (ch === "'") {
        if (text[index + 1] === "'") {
          out += "'";
          index += 2;
          continue;
        }
        return out;
      }
      out += ch;
      index += 1;
    }
    return out;
  }

  const hash = text.indexOf(" #");
  const value = (hash >= 0 ? text.slice(0, hash) : text).trim();
  if (value === "true") return true;
  if (value === "false") return false;
  if (value === "null" || value === "~") return null;
  if (/^-?\d+(?:\.\d+)?$/.test(value)) return Number(value);
  return value;
}