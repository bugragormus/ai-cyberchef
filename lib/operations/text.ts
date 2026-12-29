import type { OperationParams } from "../types";

export function rot13Caesar(input: string, params: OperationParams): string {
  const rawShift = Number(params.shift ?? 13);
  const shift = ((rawShift % 26) + 26) % 26;
  return input.replace(/[A-Za-z]/g, (ch) => {
    const code = ch.charCodeAt(0);
    const base = code >= 97 ? 97 : 65;
    return String.fromCharCode(((code - base + shift) % 26) + base);
  });
}

export function urlQueryToJson(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) throw new Error("Input is empty");
  const queryStart = trimmed.indexOf("?");
  const queryPart =
    queryStart >= 0 ? trimmed.slice(queryStart + 1).split("#")[0] : trimmed;
  const params = new URLSearchParams(queryPart);
  const out: Record<string, string | string[]> = {};
  let count = 0;
  for (const [k, v] of params.entries()) {
    count += 1;
    if (Object.prototype.hasOwnProperty.call(out, k)) {
      const existing = out[k];
      out[k] = Array.isArray(existing) ? [...existing, v] : [existing, v];
    } else {
      out[k] = v;
    }
  }
  if (count === 0) throw new Error("No URL query parameters found");
  return JSON.stringify(out, null, 2);
}

export function xmlPretty(input: string, params: OperationParams): string {
  const indentSize = Math.min(8, Math.max(0, Number(params.indent ?? 2)));
  const unit = " ".repeat(indentSize);
  const trimmed = input.trim();
  if (!trimmed.startsWith("<")) {
    throw new Error("Input does not look like XML/HTML (must start with '<')");
  }

  const tokens = trimmed
    .replace(/>\s*</g, ">\n<")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  let depth = 0;
  const formatted: string[] = [];

  for (const token of tokens) {
    const isClosing = /^<\/[^>]+>/.test(token);
    const isSelfClosing = /\/>$/.test(token) || /^<\?/.test(token) || /^<!/.test(token);
    const isSingleLinePair = /^<[^/!?][^>]*>.*<\/[^>]+>$/.test(token);

    if (isClosing) depth = Math.max(0, depth - 1);
    formatted.push(`${unit.repeat(depth)}${token}`);
    if (!isClosing && !isSelfClosing && !isSingleLinePair && /^<[^/!?]/.test(token)) {
      depth += 1;
    }
  }

  return formatted.join("\n");
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export function csvToJson(input: string, params: OperationParams): string {
  const delimiter = String(params.delimiter ?? ",") === "\\t"
    ? "\t"
    : String(params.delimiter ?? ",");
  const lines = input
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    throw new Error("CSV input requires a header row and at least one data row");
  }
  const headers = parseCsvLine(lines[0], delimiter);
  const rows = lines.slice(1).map((line) => {
    const values = parseCsvLine(line, delimiter);
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h || `col_${i + 1}`] = values[i] ?? "";
    });
    return obj;
  });
  return JSON.stringify(rows, null, 2);
}

export function textStats(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const freq = new Map<string, number>();
  for (const ch of input) {
    freq.set(ch, (freq.get(ch) ?? 0) + 1);
  }
  let entropy = 0;
  const len = input.length || 1;
  for (const count of freq.values()) {
    const p = count / len;
    entropy -= p * Math.log2(p);
  }
  const lines = input ? input.split(/\r?\n/).length : 0;
  const words = input.trim() ? input.trim().split(/\s+/).length : 0;

  return JSON.stringify(
    {
      chars: input.length,
      bytes: bytes.length,
      lines,
      words,
      unique_chars: freq.size,
      shannon_entropy: Number(entropy.toFixed(3)),
    },
    null,
    2
  );
}
