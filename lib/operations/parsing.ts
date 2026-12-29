import { base64UrlDecode } from "./encoding";
import type { OperationParams } from "../types";

export function regexExtract(input: string, params: OperationParams): string {
  const pattern = String(params.pattern ?? "").trim();
  const groupIndex = Number(params.group ?? 0);
  const allMatches = Boolean(params.allMatches ?? false);

  if (!pattern) {
    throw new Error("Regex pattern cannot be empty");
  }

  let regex: RegExp;
  try {
    regex = new RegExp(pattern, allMatches ? "g" : "");
  } catch (err) {
    throw new Error(
      `Invalid regex pattern: ${err instanceof Error ? err.message : "syntax error"}`
    );
  }

  if (allMatches) {
    const matches = Array.from(input.matchAll(regex)).map(
      (m) => m[groupIndex] ?? m[0]
    );
    if (matches.length === 0) {
      throw new Error(`No matches found for /${pattern}/`);
    }
    return matches.join("\n");
  }

  const match = regex.exec(input);
  if (!match) {
    throw new Error(`No match found for /${pattern}/`);
  }
  return match[groupIndex] ?? match[0];
}

export function jsonPretty(input: string, params: OperationParams): string {
  const indent = Math.min(8, Math.max(0, Number(params.indent ?? 2)));
  const trimmed = input.trim();
  try {
    const parsed = JSON.parse(trimmed);
    return JSON.stringify(parsed, null, indent);
  } catch (err) {
    throw new Error(
      `Invalid JSON: ${err instanceof Error ? err.message : "parse error"}`
    );
  }
}

export function jsonMinify(input: string): string {
  try {
    return JSON.stringify(JSON.parse(input.trim()));
  } catch (err) {
    throw new Error(
      `Invalid JSON: ${err instanceof Error ? err.message : "parse error"}`
    );
  }
}

function enrichJwtTimestamps(obj: Record<string, unknown>): Record<string, unknown> {
  const timeKeys = ["iat", "exp", "nbf", "auth_time"];
  const enriched: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    enriched[k] = v;
    if (timeKeys.includes(k) && typeof v === "number" && Number.isFinite(v)) {
      const ms = v > 1e12 ? v : v * 1000;
      const date = new Date(ms);
      if (!Number.isNaN(date.getTime())) {
        enriched[`_${k}_iso`] = date.toISOString();
        if (k === "exp") {
          enriched["_expired"] = date.getTime() < Date.now();
        }
      }
    }
  }
  return enriched;
}

export function jwtDecode(input: string): string {
  const trimmed = input.trim().replace(/^Bearer\s+/i, "");
  const match = trimmed.match(
    /eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*/
  );
  const token = match ? match[0] : trimmed;
  const parts = token.split(".");
  if (parts.length < 2) {
    throw new Error("Expected JWT with at least header.payload segments");
  }

  let header: Record<string, unknown>;
  let payload: Record<string, unknown>;
  try {
    header = JSON.parse(base64UrlDecode(parts[0]));
  } catch {
    throw new Error("Failed to decode JWT header as JSON");
  }
  try {
    payload = JSON.parse(base64UrlDecode(parts[1]));
  } catch {
    throw new Error("Failed to decode JWT payload as JSON");
  }

  return JSON.stringify(
    {
      header,
      payload: enrichJwtTimestamps(payload),
      signature: parts[2]
        ? `${parts[2].slice(0, 18)}... (${parts[2].length} chars, not verified locally)`
        : "(none)",
    },
    null,
    2
  );
}
