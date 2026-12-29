import type { OperationParams } from "../types";

const EPOCH_RE = /\b(1[5-9]\d{8}|2\d{9}|1[5-9]\d{11}|2\d{11})\b/g;
const EPOCH_EXACT_RE = /^(1[5-9]\d{8}|2\d{9}|1[5-9]\d{11}|2\d{11})$/;

function formatEpoch(raw: string, format: string): string | null {
  const num = Number(raw);
  if (!Number.isFinite(num)) return null;
  const ms = raw.length >= 13 ? num : num * 1000;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return null;
  if (format === "local") {
    return `${date.toLocaleString("en-GB", { hour12: false })} (${raw})`;
  }
  if (format === "both") {
    return `${date.toISOString()} [${date.toLocaleString("en-GB", { hour12: false })}]`;
  }
  return date.toISOString();
}

function replaceInJson(
  node: unknown,
  format: string,
  counter: { count: number }
): unknown {
  if (Array.isArray(node)) {
    return node.map((item) => replaceInJson(item, format, counter));
  }
  if (node !== null && typeof node === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      out[k] = replaceInJson(v, format, counter);
    }
    return out;
  }
  if (typeof node === "number" && Number.isInteger(node)) {
    const raw = String(node);
    if (EPOCH_EXACT_RE.test(raw)) {
      const formatted = formatEpoch(raw, format);
      if (formatted) {
        counter.count += 1;
        return formatted;
      }
    }
  }
  return node;
}

export function unixToDate(input: string, params: OperationParams): string {
  const format = String(params.format ?? "iso");
  const trimmed = input.trim();

  // Preserve valid JSON structure & syntax highlighting when converting epoch fields inside JSON
  if (
    (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
    (trimmed.startsWith("[") && trimmed.endsWith("]"))
  ) {
    try {
      const parsed = JSON.parse(trimmed);
      const counter = { count: 0 };
      const converted = replaceInJson(parsed, format, counter);
      if (counter.count > 0) {
        const isPretty = trimmed.includes("\n");
        return JSON.stringify(converted, null, isPretty ? 2 : 0);
      }
    } catch {
      // fall through to plain text replacement
    }
  }

  let replaced = 0;
  const output = input.replace(EPOCH_RE, (raw) => {
    const formatted = formatEpoch(raw, format);
    if (!formatted) return raw;
    replaced += 1;
    return formatted;
  });

  if (replaced === 0) {
    throw new Error("No Unix timestamps (10-digit s or 13-digit ms) found");
  }
  return output;
}
