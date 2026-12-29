/**
 * Lightweight, zero-dependency YAML <-> JSON converter (browser-safe).
 * Handles nested objects, arrays of scalars/objects, comments, quotes,
 * numbers, booleans, and null values cleanly for common config/API payloads.
 */

function parseScalar(raw: string): unknown {
  const s = raw.trim();
  if (s === "" || s === "null" || s === "~") return null;
  if (s === "true") return true;
  if (s === "false") return false;
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    return s.slice(1, -1).replace(/\\"/g, '"').replace(/\\n/g, "\n");
  }
  if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(s)) {
    const num = Number(s);
    if (Number.isFinite(num)) return num;
  }
  if (s.startsWith("[") && s.endsWith("]")) {
    const inner = s.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(",").map((item) => parseScalar(item));
  }
  return s;
}

function stripComment(line: string): string {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle && line[i - 1] !== "\\") inDouble = !inDouble;
    else if (ch === "#" && !inSingle && !inDouble && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i).trimEnd();
    }
  }
  return line.trimEnd();
}

interface YamlLine {
  indent: number;
  text: string;
}

function parseBlock(lines: YamlLine[], start: number, minIndent: number): [unknown, number] {
  if (start >= lines.length) return [null, start];
  const first = lines[start];

  // Sequence
  if (first.text.startsWith("- ") || first.text === "-") {
    const arr: unknown[] = [];
    let i = start;
    while (i < lines.length && lines[i].indent >= minIndent) {
      const cur = lines[i];
      if (cur.indent > minIndent) break;
      if (!cur.text.startsWith("- ") && cur.text !== "-") break;

      const rest = cur.text === "-" ? "" : cur.text.slice(2).trim();
      if (!rest) {
        if (i + 1 < lines.length && lines[i + 1].indent > cur.indent) {
          const [child, nextI] = parseBlock(lines, i + 1, lines[i + 1].indent);
          arr.push(child);
          i = nextI;
        } else {
          arr.push(null);
          i += 1;
        }
      } else if (/^[^:#"']+:\s*/.test(rest) && !rest.startsWith("{")) {
        // Inline mapping item inside list
        const subLines: YamlLine[] = [{ indent: cur.indent + 2, text: rest }];
        let j = i + 1;
        while (j < lines.length && lines[j].indent > cur.indent) {
          subLines.push(lines[j]);
          j += 1;
        }
        const [obj] = parseBlock(subLines, 0, cur.indent + 2);
        arr.push(obj);
        i = j;
      } else {
        arr.push(parseScalar(rest));
        i += 1;
      }
    }
    return [arr, i];
  }

  // Mapping
  const obj: Record<string, unknown> = {};
  let i = start;
  while (i < lines.length && lines[i].indent >= minIndent) {
    const cur = lines[i];
    if (cur.indent > minIndent) break;
    const colonIdx = cur.text.indexOf(":");
    if (colonIdx === -1) {
      throw new Error(`Invalid YAML line: "${cur.text}"`);
    }
    const key = cur.text.slice(0, colonIdx).trim().replace(/^["']|["']$/g, "");
    const rest = cur.text.slice(colonIdx + 1).trim();

    if (rest === "") {
      if (i + 1 < lines.length && lines[i + 1].indent > cur.indent) {
        const [child, nextI] = parseBlock(lines, i + 1, lines[i + 1].indent);
        obj[key] = child;
        i = nextI;
      } else {
        obj[key] = null;
        i += 1;
      }
    } else {
      obj[key] = parseScalar(rest);
      i += 1;
    }
  }
  return [obj, i];
}

export function yamlToJson(input: string): string {
  const rawLines = input.split(/\r?\n/);
  const lines: YamlLine[] = [];

  for (const raw of rawLines) {
    const noComment = stripComment(raw);
    const trimmed = noComment.trim();
    if (!trimmed || trimmed === "---" || trimmed === "...") continue;
    const indent = noComment.length - noComment.trimStart().length;
    lines.push({ indent, text: trimmed });
  }

  if (lines.length === 0) throw new Error("YAML input is empty");
  const [result] = parseBlock(lines, 0, lines[0].indent);
  return JSON.stringify(result, null, 2);
}

function formatYamlScalar(value: unknown): string {
  if (value === null || value === undefined) return "null";
  if (typeof value === "boolean" || typeof value === "number") return String(value);
  const str = String(value);
  if (
    str === "" ||
    /[:#\n\r"']/.test(str) ||
    /^(true|false|null|~|-?\d)/.test(str) ||
    str.trim() !== str
  ) {
    return JSON.stringify(str);
  }
  return str;
}

function toYaml(value: unknown, depth: number): string {
  const pad = "  ".repeat(depth);
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    return value
      .map((item) => {
        if (item !== null && typeof item === "object") {
          const nested = toYaml(item, depth + 1);
          const nestedLines = nested.split("\n");
          return `${pad}- ${nestedLines[0].trimStart()}\n${nestedLines.slice(1).join("\n")}`.trimEnd();
        }
        return `${pad}- ${formatYamlScalar(item)}`;
      })
      .join("\n");
  }
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) return "{}";
    return entries
      .map(([k, v]) => {
        const key = /^[A-Za-z0-9_-]+$/.test(k) ? k : JSON.stringify(k);
        if (v !== null && typeof v === "object") {
          const emptyArr = Array.isArray(v) && v.length === 0;
          const emptyObj = !Array.isArray(v) && Object.keys(v as object).length === 0;
          if (emptyArr || emptyObj) {
            return `${pad}${key}: ${emptyArr ? "[]" : "{}"}`;
          }
          return `${pad}${key}:\n${toYaml(v, depth + 1)}`;
        }
        return `${pad}${key}: ${formatYamlScalar(v)}`;
      })
      .join("\n");
  }
  return `${pad}${formatYamlScalar(value)}`;
}

export function jsonToYaml(input: string): string {
  let parsed: unknown;
  try {
    parsed = JSON.parse(input.trim());
  } catch (err) {
    throw new Error(
      `Invalid JSON: ${err instanceof Error ? err.message : "parse error"}`
    );
  }
  return toYaml(parsed, 0);
}
