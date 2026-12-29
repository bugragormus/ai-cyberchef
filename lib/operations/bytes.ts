const BINARY_DATA_URI_RE =
  /^data:application\/(?:gzip|zlib|octet-stream);base64,([A-Za-z0-9+/=\s]+)$/;

export function base64ToBytes(b64: string): Uint8Array {
  const cleaned = b64.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  if (!cleaned) throw new Error("Input is empty");
  const padded =
    cleaned.length % 4 === 0
      ? cleaned
      : cleaned + "=".repeat(4 - (cleaned.length % 4));
  let binary: string;
  try {
    binary = atob(padded);
  } catch {
    throw new Error("Invalid Base64 characters or padding");
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function isGzipBytes(bytes: Uint8Array): boolean {
  return bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
}

export function isZlibBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 2) return false;
  const cmf = bytes[0];
  const flg = bytes[1];
  return (cmf & 0x0f) === 8 && (cmf >> 4) <= 7 && ((cmf << 8) + flg) % 31 === 0;
}

export function bytesToDisplayOrCarrier(bytes: Uint8Array): string {
  if (isGzipBytes(bytes)) {
    return `data:application/gzip;base64,${bytesToBase64(bytes)}`;
  }
  if (isZlibBytes(bytes) && bytes.length > 6) {
    // Check if strict UTF-8 fails before tagging as zlib
    try {
      const txt = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      if (!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(txt)) return txt;
    } catch {
      return `data:application/zlib;base64,${bytesToBase64(bytes)}`;
    }
  }
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    if (!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(text)) {
      return text;
    }
  } catch {
    // fall through to lossless binary data URI
  }
  return `data:application/octet-stream;base64,${bytesToBase64(bytes)}`;
}

export function decodeCarrierOrUtf8(input: string): Uint8Array {
  const trimmed = input.trim();
  const match = BINARY_DATA_URI_RE.exec(trimmed);
  if (match) {
    return base64ToBytes(match[1]);
  }
  return new TextEncoder().encode(input);
}

export function extractBinaryCandidate(input: string): Uint8Array {
  const trimmed = input.trim();
  const match = BINARY_DATA_URI_RE.exec(trimmed);
  if (match) {
    return base64ToBytes(match[1]);
  }
  // Allow pasting raw Base64 directly into decompress steps
  if (/^[A-Za-z0-9+/=_\-\s]+$/.test(trimmed) && trimmed.length >= 16) {
    return base64ToBytes(trimmed);
  }
  // Fallback to latin1 byte string if raw bytes were passed
  const bytes = new Uint8Array(trimmed.length);
  for (let i = 0; i < trimmed.length; i++) {
    bytes[i] = trimmed.charCodeAt(i) & 0xff;
  }
  return bytes;
}
