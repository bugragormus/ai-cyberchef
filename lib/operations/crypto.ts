import { bytesToHex, decodeCarrierOrUtf8 } from "./bytes";

async function digest(algorithm: "SHA-256" | "SHA-512", input: string): Promise<string> {
  if (typeof globalThis.crypto?.subtle === "undefined") {
    throw new Error("Web Crypto API is unavailable in this environment");
  }
  const bytes = decodeCarrierOrUtf8(input);
  const buffer = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  ) as ArrayBuffer;
  const hashBuffer = await globalThis.crypto.subtle.digest(algorithm, buffer);
  return bytesToHex(new Uint8Array(hashBuffer));
}

export async function sha256Hash(input: string): Promise<string> {
  return digest("SHA-256", input);
}

export async function sha512Hash(input: string): Promise<string> {
  return digest("SHA-512", input);
}
