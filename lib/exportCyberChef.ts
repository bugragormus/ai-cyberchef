import type { OperationId, RecipeStep } from "./types";

interface CyberChefOpEntry {
  op: string;
  args: unknown[];
}

function mapStepToCyberChef(step: RecipeStep): CyberChefOpEntry | null {
  const map: Partial<Record<OperationId, () => CyberChefOpEntry>> = {
    base64_decode: () => ({
      op: "From_Base64",
      args: ["A-Za-z0-9+/=", true, false],
    }),
    base64_encode: () => ({
      op: "To_Base64",
      args: ["A-Za-z0-9+/="],
    }),
    base64url_decode: () => ({
      op: "From_Base64",
      args: ["A-Za-z0-9-_=", true, false],
    }),
    url_decode: () => ({ op: "URL_Decode", args: [] }),
    url_encode: () => ({ op: "URL_Encode", args: [false] }),
    hex_decode: () => ({ op: "From_Hex", args: ["Auto"] }),
    hex_encode: () => ({
      op: "To_Hex",
      args: [String(step.params.delimiter ?? "Space") || "None", 0],
    }),
    gzip_decompress: () => ({ op: "Gunzip", args: [] }),
    gzip_compress: () => ({
      op: "Gzip",
      args: ["Dynamic Huffman Coding", "", "", false],
    }),
    deflate_decompress: () => ({ op: "Raw_Inflate", args: [0, 0, "Adaptive", false, false] }),
    json_pretty: () => ({
      op: "JSON_Beautify",
      args: [" ".repeat(Math.max(0, Number(step.params.indent ?? 2))), false, true],
    }),
    json_minify: () => ({ op: "JSON_Minify", args: [] }),
    jwt_decode: () => ({ op: "JWT_Decode", args: [] }),
    sha256_hash: () => ({ op: "SHA2", args: ["256", 64, 160] }),
    sha512_hash: () => ({ op: "SHA2", args: ["512", 64, 160] }),
    rot13_caesar: () => ({
      op: "ROT13",
      args: [true, true, false, Number(step.params.shift ?? 13)],
    }),
    xml_pretty: () => ({
      op: "XML_Beautify",
      args: [" ".repeat(Math.max(0, Number(step.params.indent ?? 2)))],
    }),
    text_stats: () => ({ op: "Entropy", args: ["Shannon scale"] }),
    regex_extract: () => ({
      op: "Regular_expression",
      args: [
        "User defined",
        String(step.params.pattern ?? ""),
        true,
        true,
        false,
        false,
        false,
        false,
        step.params.allMatches ? "List matches" : "List capture groups",
      ],
    }),
  };

  const fn = map[step.opId];
  return fn ? fn() : null;
}

/**
 * Generates an official GCHQ CyberChef URL containing the mapped recipe steps.
 * Raw user input is NEVER included in the URL.
 */
export function buildOfficialCyberChefUrl(steps: RecipeStep[]): {
  url: string;
  mappedCount: number;
  skippedCount: number;
} {
  const active = steps.filter((s) => s.enabled);
  const ops: CyberChefOpEntry[] = [];
  let skippedCount = 0;

  for (const step of active) {
    const mapped = mapStepToCyberChef(step);
    if (mapped) {
      ops.push(mapped);
    } else {
      skippedCount += 1;
    }
  }

  // CyberChef URL syntax uses simple op(arg) tokens joined by whitespace
  const recipeFragment = ops
    .map((entry) => {
      if (entry.args.length === 0) return `${entry.op}()`;
      const formattedArgs = entry.args
        .map((a) => (typeof a === "string" ? `'${a.replace(/'/g, "\\'")}'` : String(a)))
        .join(",");
      return `${entry.op}(${formattedArgs})`;
    })
    .join("");

  const url = `https://gchq.github.io/CyberChef/#recipe=${encodeURIComponent(recipeFragment)}`;
  return { url, mappedCount: ops.length, skippedCount };
}

/**
 * Encodes recipe steps (NEVER raw input!) into a compact URL hash string.
 */
export function encodeRecipeHash(steps: RecipeStep[]): string {
  const minimal = steps.map((s) => ({
    o: s.opId,
    e: s.enabled ? 1 : 0,
    p: s.params,
  }));
  const json = JSON.stringify(minimal);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeRecipeHash(
  hashValue: string
): Array<{ opId: OperationId; enabled: boolean; params: Record<string, string | number | boolean> }> | null {
  try {
    const cleaned = hashValue.replace(/-/g, "+").replace(/_/g, "/");
    const padded = cleaned + "=".repeat((4 - (cleaned.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!Array.isArray(parsed)) return null;
    return parsed
      .filter((item) => item && typeof item.o === "string")
      .map((item) => ({
        opId: item.o as OperationId,
        enabled: item.e !== 0,
        params: item.p && typeof item.p === "object" ? item.p : {},
      }));
  } catch {
    return null;
  }
}
