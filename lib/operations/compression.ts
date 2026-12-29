import { gunzipSync, gzipSync, inflateSync, unzlibSync } from "fflate";
import {
  bytesToBase64,
  decodeCarrierOrUtf8,
  extractBinaryCandidate,
  isGzipBytes,
} from "./bytes";

export function gzipDecompress(input: string): string {
  const bytes = extractBinaryCandidate(input);
  if (!isGzipBytes(bytes)) {
    throw new Error("Input does not start with gzip magic bytes (1f 8b)");
  }
  try {
    const decompressed = gunzipSync(bytes);
    return new TextDecoder("utf-8").decode(decompressed);
  } catch (err) {
    throw new Error(
      `Gzip decompression failed: ${err instanceof Error ? err.message : "corrupted stream"}`
    );
  }
}

export function gzipCompress(input: string): string {
  const bytes = decodeCarrierOrUtf8(input);
  const compressed = gzipSync(bytes);
  return `data:application/gzip;base64,${bytesToBase64(compressed)}`;
}

export function deflateDecompress(input: string): string {
  const bytes = extractBinaryCandidate(input);
  try {
    const out = inflateSync(bytes);
    return new TextDecoder("utf-8").decode(out);
  } catch {
    try {
      const out = unzlibSync(bytes);
      return new TextDecoder("utf-8").decode(out);
    } catch (err) {
      throw new Error(
        `Deflate/Zlib decompression failed: ${err instanceof Error ? err.message : "invalid stream"}`
      );
    }
  }
}
