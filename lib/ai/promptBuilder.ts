import { OPERATION_LIST } from "../operations/registry";
import type { FormatSignals, Locale } from "../types";

export function buildSystemPrompt(locale: Locale): string {
  const catalog = OPERATION_LIST.map((op) => {
    const paramList =
      op.params.length === 0
        ? "none"
        : op.params
            .map((p) => `${p.key}:${p.type}(default=${JSON.stringify(p.defaultValue)})`)
            .join(", ");
    return `- ${op.id} [${op.category}] params: ${paramList}`;
  }).join("\n");

  const languageInstruction =
    locale === "tr"
      ? "Write summary, reason, and warnings in concise Turkish."
      : "Write summary, reason, and warnings in concise English.";

  return [
    "You are the recipe planner for AI CyberChef.",
    "You NEVER see the user's raw data — only their natural-language request and anonymous format flags.",
    "Your job is to return an ordered, minimal transformation pipeline using ONLY the registered operation IDs below.",
    "Do NOT invent operation IDs or write JavaScript code.",
    "Typical chain hints:",
    "- Noisy log with payload=... -> regex_extract (pattern='payload=([A-Za-z0-9+/=_-]+)', group=1) before base64_decode.",
    "- Query string with data=...%3D -> regex_extract (pattern='data=([^&]+)', group=1) -> url_decode -> base64_decode.",
    "- gzip magic inside Base64 -> base64_decode -> gzip_decompress -> json_pretty (if JSON).",
    "- JWT -> jwt_decode (it already converts iat/exp timestamps).",
    "- If timestamps are requested after JSON -> append unix_to_date.",
    languageInstruction,
    "",
    "Available operations:",
    catalog,
  ].join("\n");
}

export function buildUserPrompt(prompt: string, signals: FormatSignals): string {
  const activeFlags = Object.entries(signals)
    .filter(([k, v]) => k !== "length" && v === true)
    .map(([k]) => k);

  return [
    `User request: ${prompt}`,
    `Input length: ${signals.length} chars`,
    `Detected local format flags: ${activeFlags.length > 0 ? activeFlags.join(", ") : "none"}`,
  ].join("\n");
}
