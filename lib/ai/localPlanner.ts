import { getDefaultParams } from "../operations/registry";
import type {
  FormatSignals,
  Locale,
  OperationId,
  OperationParams,
  RecipePlanResponse,
} from "../types";

interface PlannedStep {
  opId: OperationId;
  params: OperationParams;
  reason: string;
}

function addIfMissing(
  steps: PlannedStep[],
  opId: OperationId,
  reason: string,
  params?: OperationParams
) {
  if (steps.some((s) => s.opId === opId)) return;
  steps.push({
    opId,
    params: { ...getDefaultParams(opId), ...(params ?? {}) },
    reason,
  });
}

/**
 * Deterministic offline EN/TR recipe planner.
 * Used when GEMINI_API_KEY is unset, rate-limited, or unreachable.
 */
export function buildLocalRecipe(
  rawPrompt: string,
  signals: FormatSignals,
  locale: Locale
): RecipePlanResponse {
  const p = rawPrompt.toLowerCase();
  const tr = locale === "tr";
  const steps: PlannedStep[] = [];
  const warnings: string[] = [];

  const mentions = {
    jwt: /\bjwt\b|bearer\s*token/.test(p),
    extract:
      /extract|regex|log|ayıkla|parça|bozuk|corrupt|payload|param/.test(p),
    urlDecode: /url\s*decode|url\s*çöz|percent|%3d|query/.test(p) || (/\burl\b/.test(p) && !/encode|kodla/.test(p)),
    urlEncode: /url\s*encode|url\s*kodla/.test(p),
    base64Url: /base64url|b64url/.test(p),
    base64Decode:
      (/base64|b64/.test(p) && !/encode|kodla/.test(p)) ||
      (signals.hasBase64 && !/encode|kodla|jwt/.test(p)),
    base64Encode: /base64.*(encode|kodla)|(encode|kodla).*base64/.test(p),
    hexDecode: (/\bhex\b/.test(p) && !/encode|kodla/.test(p)) || (signals.hasHex && !/encode|kodla/.test(p)),
    hexEncode: /hex.*(encode|kodla)|(encode|kodla).*hex/.test(p),
    gzipDecompress:
      /gzip|gunzip|decompress|aç|sıkıştırılmış/.test(p) || signals.hasGzipInBase64,
    gzipCompress: /gzip.*(compress|sıkıştır)|(compress|sıkıştır).*gzip/.test(p),
    deflate: /deflate|zlib|inflate/.test(p),
    jsonPretty: /json|pretty|beautify|biçim|güzelleştir|format/.test(p),
    jsonMinify: /minify|tek satır|küçült/.test(p),
    unixDate:
      /unix|epoch|timestamp|date|tarih|zaman|saat|readable|okunabilir/.test(p),
    sha256: /sha-?256|hash|özet|digest/.test(p),
    sha512: /sha-?512/.test(p),
    redact: /redact|mask|maskele|gizle|secret|sır|pii|email|e-posta|\bip\b|api.?key/.test(p),
    rot13: /rot13|caesar|sezar/.test(p),
    queryToJson: /query.*json|sorgu.*json|params.*json/.test(p),
    xmlPretty: /\bxml\b|html.*(pretty|format|biçim)/.test(p),
    csvToJson: /\bcsv\b|\btsv\b/.test(p),
    stats: /entropy|entropi|stats|istatistik/.test(p),
    yamlToJson: /yaml.*json/.test(p),
    jsonToYaml: /json.*yaml|\byaml\b/.test(p) && !/yaml.*json/.test(p),
  };

  // JWT short-circuit (already decodes Base64URL and enriches timestamps)
  if (mentions.jwt || (signals.hasJwt && !mentions.redact)) {
    addIfMissing(
      steps,
      "jwt_decode",
      tr
        ? "JWT header ve payload bölümlerini iat/exp tarihleriyle çöz"
        : "Decode JWT header and payload with timestamp annotations"
    );
    return {
      source: "local",
      summary: tr
        ? "Yerel planlayıcı JWT çözme tarifi oluşturdu."
        : "Local planner built a JWT inspection recipe.",
      steps,
      warnings,
    };
  }

  // Secret redaction flow
  if (mentions.redact) {
    addIfMissing(
      steps,
      "secret_redact",
      tr
        ? "Token, API anahtarı, e-posta ve IP adreslerini maskele"
        : "Mask tokens, API keys, emails, and IPv4 addresses"
    );
  }

  // Extraction from noisy logs or query params
  if (signals.hasUrlEncoding && (mentions.urlDecode || mentions.extract) && !signals.hasGzipInBase64) {
    if (mentions.extract) {
      addIfMissing(
        steps,
        "regex_extract",
        tr ? "URL query parametresini ayıkla" : "Extract query parameter value",
        { pattern: "data=([^&]+)", group: 1, allMatches: false }
      );
    }
    addIfMissing(
      steps,
      "url_decode",
      tr ? "Yüzde kodlamasını (%XX) çöz" : "Decode percent-encoded URI sequence"
    );
  } else if (mentions.extract && (signals.hasBase64 || signals.hasGzipInBase64)) {
    addIfMissing(
      steps,
      "regex_extract",
      tr
        ? "Log satırındaki gömülü payload parçasını ayıkla"
        : "Extract embedded payload from noisy log line",
      { pattern: "payload=([A-Za-z0-9+/=_-]+)", group: 1, allMatches: false }
    );
  } else if (mentions.urlDecode) {
    addIfMissing(
      steps,
      "url_decode",
      tr ? "URL kodlamasını çöz" : "Decode URL-encoded characters"
    );
  }

  if (mentions.hexDecode) {
    addIfMissing(
      steps,
      "hex_decode",
      tr ? "Hex baytlarını UTF-8 metne çevir" : "Decode hexadecimal bytes to text"
    );
  }

  if (mentions.base64Url) {
    addIfMissing(
      steps,
      "base64url_decode",
      tr ? "Base64URL verisini çöz" : "Decode URL-safe Base64"
    );
  } else if (mentions.base64Decode) {
    addIfMissing(
      steps,
      "base64_decode",
      tr ? "Base64 verisini çöz" : "Decode Base64 payload"
    );
  }

  if (mentions.gzipDecompress) {
    addIfMissing(
      steps,
      "gzip_decompress",
      tr ? "Gzip sıkıştırmasını aç" : "Decompress gzip stream"
    );
  } else if (mentions.deflate) {
    addIfMissing(
      steps,
      "deflate_decompress",
      tr ? "Deflate/Zlib akışını aç" : "Decompress deflate/zlib stream"
    );
  }

  if (mentions.jsonMinify) {
    addIfMissing(
      steps,
      "json_minify",
      tr ? "JSON boşluklarını temizle" : "Minify valid JSON"
    );
  } else if (mentions.jsonPretty || signals.hasJson) {
    addIfMissing(
      steps,
      "json_pretty",
      tr ? "JSON çıktısını okunabilir biçimlendir" : "Pretty-print JSON output",
      { indent: 2 }
    );
  }

  if (mentions.unixDate || (signals.hasUnixTimestamp && steps.length === 0)) {
    addIfMissing(
      steps,
      "unix_to_date",
      tr
        ? "Unix timestamp değerlerini okunabilir tarihe çevir"
        : "Convert Unix timestamps to readable dates",
      { format: steps.length > 0 ? "iso" : "both" }
    );
  }

  if (mentions.base64Encode) {
    addIfMissing(
      steps,
      "base64_encode",
      tr ? "Metni Base64 olarak kodla" : "Encode output as Base64"
    );
  }
  if (mentions.urlEncode) {
    addIfMissing(
      steps,
      "url_encode",
      tr ? "Metni URL olarak kodla" : "URL-encode output"
    );
  }
  if (mentions.hexEncode) {
    addIfMissing(
      steps,
      "hex_encode",
      tr ? "Hex biçimine kodla" : "Encode output as hex"
    );
  }
  if (mentions.gzipCompress) {
    addIfMissing(
      steps,
      "gzip_compress",
      tr ? "Çıktıyı gzip ile sıkıştır" : "Compress output with gzip"
    );
  }
  if (mentions.sha512) {
    addIfMissing(
      steps,
      "sha512_hash",
      tr ? "SHA-512 özeti hesapla" : "Compute SHA-512 digest"
    );
  } else if (mentions.sha256) {
    addIfMissing(
      steps,
      "sha256_hash",
      tr ? "SHA-256 özeti hesapla" : "Compute SHA-256 digest"
    );
  }
  if (mentions.rot13) {
    addIfMissing(
      steps,
      "rot13_caesar",
      tr ? "ROT13 / Sezar kaydırmasını uygula" : "Apply ROT13 / Caesar shift",
      { shift: 13 }
    );
  }
  if (mentions.queryToJson) {
    addIfMissing(
      steps,
      "url_query_to_json",
      tr ? "URL query parametrelerini JSON'a çevir" : "Parse URL query parameters to JSON"
    );
  }
  if (mentions.xmlPretty) {
    addIfMissing(
      steps,
      "xml_pretty",
      tr ? "XML/HTML verisini biçimlendir" : "Format XML/HTML markup"
    );
  }
  if (mentions.csvToJson) {
    addIfMissing(
      steps,
      "csv_to_json",
      tr ? "CSV satırlarını JSON dizisine çevir" : "Convert CSV rows to JSON array"
    );
  }
  if (mentions.stats) {
    addIfMissing(
      steps,
      "text_stats",
      tr ? "Metin istatistikleri ve Shannon entropisini hesapla" : "Compute text stats and Shannon entropy"
    );
  }
  if (mentions.yamlToJson) {
    addIfMissing(
      steps,
      "yaml_to_json",
      tr ? "YAML verisini JSON'a dönüştür" : "Convert YAML into JSON"
    );
  } else if (mentions.jsonToYaml) {
    addIfMissing(
      steps,
      "json_to_yaml",
      tr ? "JSON verisini YAML'a dönüştür" : "Convert JSON into YAML"
    );
  }

  if (steps.length === 0) {
    warnings.push(
      tr
        ? "Net bir format eşleşmedi; düzenleyebileceğin başlangıç adımı eklendi."
        : "No exact format signal matched; added a starter step you can tweak."
    );
    steps.push({
      opId: "json_pretty",
      params: { indent: 2 },
      reason: tr ? "Başlangıç biçimlendirme adımı" : "Starter formatting step",
    });
  }

  return {
    source: "local",
    summary: tr
      ? `Yerel planlayıcı ${steps.length} adımlı tarif oluşturdu.`
      : `Local planner generated a ${steps.length}-step recipe.`,
    steps,
    warnings,
  };
}
