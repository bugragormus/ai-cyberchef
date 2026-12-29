import {
  base64ToBytes,
  bytesToBase64,
  bytesToDisplayOrCarrier,
  bytesToHex,
  decodeCarrierOrUtf8,
} from "./bytes";
import type { OperationParams } from "../types";

export function base64Decode(input: string): string {
  const bytes = base64ToBytes(input);
  return bytesToDisplayOrCarrier(bytes);
}

export function base64Encode(input: string): string {
  if (!input) return "";
  return bytesToBase64(decodeCarrierOrUtf8(input));
}

export function base64UrlDecode(input: string): string {
  const cleaned = input.trim().replace(/-/g, "+").replace(/_/g, "/");
  const bytes = base64ToBytes(cleaned);
  return bytesToDisplayOrCarrier(bytes);
}

export function urlDecode(input: string): string {
  try {
    return decodeURIComponent(input.replace(/\+/g, " "));
  } catch {
    throw new Error("Invalid URL-encoded sequence");
  }
}

export function urlEncode(input: string): string {
  return encodeURIComponent(input);
}

export function hexDecode(input: string): string {
  const cleaned = input
    .replace(/0x/gi, "")
    .replace(/[^0-9a-fA-F]/g, "");
  if (!cleaned) throw new Error("No valid hex characters found");
  if (cleaned.length % 2 !== 0) {
    throw new Error("Hex input must have an even number of characters");
  }
  const bytes = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < cleaned.length; i += 2) {
    bytes[i / 2] = parseInt(cleaned.slice(i, i + 2), 16);
  }
  return bytesToDisplayOrCarrier(bytes);
}

export function hexEncode(input: string, params: OperationParams): string {
  const delimiter = String(params.delimiter ?? " ");
  const bytes = decodeCarrierOrUtf8(input);
  if (!delimiter) return bytesToHex(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join(delimiter);
}
