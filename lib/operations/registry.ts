import type { OperationDefinition, OperationId, OperationParams } from "../types";
import {
  base64Decode,
  base64Encode,
  base64UrlDecode,
  hexDecode,
  hexEncode,
  urlDecode,
  urlEncode,
} from "./encoding";
import {
  deflateDecompress,
  gzipCompress,
  gzipDecompress,
} from "./compression";
import { jsonMinify, jsonPretty, jwtDecode, regexExtract } from "./parsing";
import { unixToDate } from "./time";
import { sha256Hash, sha512Hash } from "./crypto";
import { secretRedact } from "./privacy";
import {
  csvToJson,
  rot13Caesar,
  textStats,
  urlQueryToJson,
  xmlPretty,
} from "./text";
import { jsonToYaml, yamlToJson } from "./yaml";

export const OPERATIONS: Record<OperationId, OperationDefinition> = {
  regex_extract: {
    id: "regex_extract",
    category: "parsing",
    params: [
      {
        key: "pattern",
        type: "text",
        defaultValue: "payload=([A-Za-z0-9+/=_-]+)",
        placeholderKey: "param_pattern_placeholder",
      },
      {
        key: "group",
        type: "number",
        defaultValue: 1,
      },
      {
        key: "allMatches",
        type: "boolean",
        defaultValue: false,
      },
    ],
    run: regexExtract,
  },
  base64_decode: {
    id: "base64_decode",
    category: "encoding",
    params: [],
    run: (input) => base64Decode(input),
  },
  base64_encode: {
    id: "base64_encode",
    category: "encoding",
    params: [],
    run: (input) => base64Encode(input),
  },
  base64url_decode: {
    id: "base64url_decode",
    category: "encoding",
    params: [],
    run: (input) => base64UrlDecode(input),
  },
  url_decode: {
    id: "url_decode",
    category: "encoding",
    params: [],
    run: (input) => urlDecode(input),
  },
  url_encode: {
    id: "url_encode",
    category: "encoding",
    params: [],
    run: (input) => urlEncode(input),
  },
  hex_decode: {
    id: "hex_decode",
    category: "encoding",
    params: [],
    run: (input) => hexDecode(input),
  },
  hex_encode: {
    id: "hex_encode",
    category: "encoding",
    params: [
      {
        key: "delimiter",
        type: "select",
        defaultValue: " ",
        options: [
          { value: " ", labelKey: "delimiter_space" },
          { value: "", labelKey: "delimiter_none" },
          { value: ":", labelKey: "delimiter_colon" },
        ],
      },
    ],
    run: hexEncode,
  },
  gzip_decompress: {
    id: "gzip_decompress",
    category: "compression",
    params: [],
    run: (input) => gzipDecompress(input),
  },
  gzip_compress: {
    id: "gzip_compress",
    category: "compression",
    params: [],
    run: (input) => gzipCompress(input),
  },
  deflate_decompress: {
    id: "deflate_decompress",
    category: "compression",
    params: [],
    run: (input) => deflateDecompress(input),
  },
  json_pretty: {
    id: "json_pretty",
    category: "parsing",
    params: [
      {
        key: "indent",
        type: "number",
        defaultValue: 2,
      },
    ],
    run: jsonPretty,
  },
  json_minify: {
    id: "json_minify",
    category: "parsing",
    params: [],
    run: (input) => jsonMinify(input),
  },
  jwt_decode: {
    id: "jwt_decode",
    category: "parsing",
    params: [],
    run: (input) => jwtDecode(input),
  },
  unix_to_date: {
    id: "unix_to_date",
    category: "time",
    params: [
      {
        key: "format",
        type: "select",
        defaultValue: "iso",
        options: [
          { value: "iso", labelKey: "date_iso" },
          { value: "local", labelKey: "date_local" },
          { value: "both", labelKey: "date_both" },
        ],
      },
    ],
    run: unixToDate,
  },
  sha256_hash: {
    id: "sha256_hash",
    category: "crypto",
    params: [],
    run: (input) => sha256Hash(input),
  },
  sha512_hash: {
    id: "sha512_hash",
    category: "crypto",
    params: [],
    run: (input) => sha512Hash(input),
  },
  secret_redact: {
    id: "secret_redact",
    category: "privacy",
    params: [
      { key: "tokens", type: "boolean", defaultValue: true },
      { key: "emails", type: "boolean", defaultValue: true },
      { key: "ips", type: "boolean", defaultValue: true },
    ],
    run: secretRedact,
  },
  rot13_caesar: {
    id: "rot13_caesar",
    category: "crypto",
    params: [{ key: "shift", type: "number", defaultValue: 13 }],
    run: rot13Caesar,
  },
  url_query_to_json: {
    id: "url_query_to_json",
    category: "parsing",
    params: [],
    run: (input) => urlQueryToJson(input),
  },
  xml_pretty: {
    id: "xml_pretty",
    category: "parsing",
    params: [{ key: "indent", type: "number", defaultValue: 2 }],
    run: xmlPretty,
  },
  csv_to_json: {
    id: "csv_to_json",
    category: "parsing",
    params: [
      {
        key: "delimiter",
        type: "select",
        defaultValue: ",",
        options: [
          { value: ",", labelKey: "delimiter_comma" },
          { value: ";", labelKey: "delimiter_semicolon" },
          { value: "\\t", labelKey: "delimiter_tab" },
        ],
      },
    ],
    run: csvToJson,
  },
  text_stats: {
    id: "text_stats",
    category: "parsing",
    params: [],
    run: (input) => textStats(input),
  },
  yaml_to_json: {
    id: "yaml_to_json",
    category: "parsing",
    params: [],
    run: (input) => yamlToJson(input),
  },
  json_to_yaml: {
    id: "json_to_yaml",
    category: "parsing",
    params: [],
    run: (input) => jsonToYaml(input),
  },
};

export const OPERATION_LIST: OperationDefinition[] = Object.values(OPERATIONS);

export const OPERATION_IDS = Object.keys(OPERATIONS) as [OperationId, ...OperationId[]];

export function getDefaultParams(opId: OperationId): OperationParams {
  const def = OPERATIONS[opId];
  const params: OperationParams = {};
  for (const field of def.params) {
    params[field.key] = field.defaultValue;
  }
  return params;
}
