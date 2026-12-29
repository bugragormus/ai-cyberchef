import type { FormatSignals } from "../types";

const JWT_RE = /eyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]*/;
const URL_ENC_RE = /%[0-9A-Fa-f]{2}/;
const GZIP_B64_RE = /H4sI[A-Za-z0-9+/=_-]{8,}/;
const BASE64_CHUNK_RE = /(?:^|[\s=:"'&?])([A-Za-z0-9+/]{16,}={0,2})(?:$|[\s"'&;,}])/;
const BASE64URL_CHUNK_RE = /(?:^|[\s=:"'&?])([A-Za-z0-9_-]{20,})(?:$|[\s"'&;,}])/;
const HEX_RE = /^(?:0x)?(?:[0-9A-Fa-f]{2}[\s:-]?){6,}$/;
const UNIX_TS_RE = /\b(1[5-9]\d{8}|2\d{9}|1[5-9]\d{11}|2\d{11})\b/;
const SECRET_RE =
  /(?:Bearer\s+[A-Za-z0-9\-._~+/]{12,}|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|\b(?:sk|pk)_(?:live|test)?_?[A-Za-z0-9]{12,}\b|\bAKIA[0-9A-Z]{16}\b|\b(?:\d{1,3}\.){3}\d{1,3}\b)/i;

/**
 * Computes strictly anonymous structural booleans from user input.
 * Safe to send to /api/recipe without leaking any raw payload content.
 */
export function detectFormats(input: string): FormatSignals {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      length: 0,
      hasJwt: false,
      hasBase64: false,
      hasBase64Url: false,
      hasUrlEncoding: false,
      hasHex: false,
      hasGzipInBase64: false,
      hasJson: false,
      hasUnixTimestamp: false,
      hasSecrets: false,
    };
  }

  let hasJson = false;
  if (
    (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
    (trimmed.startsWith("[") && trimmed.endsWith("]"))
  ) {
    try {
      JSON.parse(trimmed);
      hasJson = true;
    } catch {
      hasJson = false;
    }
  }

  const hasJwt = JWT_RE.test(trimmed);
  const hasGzipInBase64 = GZIP_B64_RE.test(trimmed);
  const hasUrlEncoding = URL_ENC_RE.test(trimmed);
  const hasHex = HEX_RE.test(trimmed);
  const hasUnixTimestamp = UNIX_TS_RE.test(trimmed);
  const hasSecrets = SECRET_RE.test(trimmed);
  const hasBase64 =
    hasGzipInBase64 ||
    (!hasHex && BASE64_CHUNK_RE.test(trimmed));
  const hasBase64Url = !hasJwt && BASE64URL_CHUNK_RE.test(trimmed) && /[-_]/.test(trimmed);

  return {
    length: trimmed.length,
    hasJwt,
    hasBase64,
    hasBase64Url,
    hasUrlEncoding,
    hasHex,
    hasGzipInBase64,
    hasJson,
    hasUnixTimestamp,
    hasSecrets,
  };
}
