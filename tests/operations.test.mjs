import test from "node:test";
import assert from "node:assert/strict";
import { rot13Caesar, urlQueryToJson, xmlPretty, csvToJson, textStats } from "../lib/operations/text.ts";
import { yamlToJson, jsonToYaml } from "../lib/operations/yaml.ts";
import { base64Encode, base64Decode, hexEncode, hexDecode, urlEncode, urlDecode } from "../lib/operations/encoding.ts";
import { gzipCompress, gzipDecompress } from "../lib/operations/compression.ts";
import { jsonPretty, jwtDecode, regexExtract } from "../lib/operations/parsing.ts";
import { unixToDate } from "../lib/operations/time.ts";
import { secretRedact } from "../lib/operations/privacy.ts";
import { detectFormats } from "../lib/engine/detectFormats.ts";
import { runPipeline } from "../lib/engine/runPipeline.ts";
import { buildLocalRecipe } from "../lib/ai/localPlanner.ts";
import { encodeRecipeHash, decodeRecipeHash, buildOfficialCyberChefUrl } from "../lib/exportCyberChef.ts";

test("encoding roundtrips: base64, url, hex", () => {
  const sample = "AI CyberChef — zero leak!";
  assert.equal(base64Decode(base64Encode(sample)), sample);
  assert.equal(urlDecode(urlEncode(sample)), sample);
  assert.equal(hexDecode(hexEncode(sample, { delimiter: " " })), sample);
});

test("gzip compress + decompress roundtrip", () => {
  const sample = '{"service":"edge","ok":true}';
  const compressed = gzipCompress(sample);
  assert.match(compressed, /^data:application\/gzip;base64,/);
  assert.equal(gzipDecompress(compressed), sample);
});

test("regex extract + unixToDate preserves valid JSON", () => {
  const log = "[WARN] payload=abc123 ;trace=1";
  assert.equal(
    regexExtract(log, { pattern: "payload=([A-Za-z0-9]+)", group: 1, allMatches: false }),
    "abc123"
  );
  const converted = unixToDate('{\n  "issued_at": 1735484400\n}', { format: "iso" });
  const parsed = JSON.parse(converted);
  assert.equal(parsed.issued_at, "2024-12-29T15:00:00.000Z");
});

test("jwt decode annotates timestamps", () => {
  const token =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3IxIiwiaWF0IjoxNzM1NDg0NDAwfQ.sig";
  const decoded = JSON.parse(jwtDecode(token));
  assert.equal(decoded.header.alg, "HS256");
  assert.equal(decoded.payload._iat_iso, "2024-12-29T15:00:00.000Z");
});

test("secret redact masks email, ip, and bearer token", () => {
  const out = secretRedact("user=a@b.dev ip=10.0.0.1 auth=Bearer secret1234567890", {
    emails: true,
    ips: true,
    tokens: true,
  });
  assert.ok(out.includes("[REDACTED_EMAIL]"));
  assert.ok(out.includes("[REDACTED_IP]"));
  assert.ok(out.includes("[REDACTED_TOKEN]"));
});

test("v2 operations: rot13, urlQueryToJson, xmlPretty, csvToJson, textStats", () => {
  assert.equal(rot13Caesar(rot13Caesar("CyberChef", { shift: 13 }), { shift: 13 }), "CyberChef");
  const queryJson = JSON.parse(urlQueryToJson("https://example.dev?a=1&b=two&a=3"));
  assert.deepEqual(queryJson.a, ["1", "3"]);
  assert.equal(queryJson.b, "two");
  assert.equal(xmlPretty("<root><a>1</a></root>", { indent: 2 }), "<root>\n  <a>1</a>\n</root>");
  const rows = JSON.parse(csvToJson("name,role\nAda,eng\nGrace,adm", { delimiter: "," }));
  assert.equal(rows.length, 2);
  assert.equal(rows[0].name, "Ada");
  const stats = JSON.parse(textStats("aaaa"));
  assert.equal(stats.shannon_entropy, 0);
  assert.equal(stats.bytes, 4);
});

test("pipeline + format detection + local planner + hash sharing", async () => {
  const input = '{"hello":"world"}';
  const signals = detectFormats(input);
  assert.equal(signals.hasJson, true);
  const plan = buildLocalRecipe("pretty print json and compute rot13", signals, "en");
  assert.ok(plan.steps.some((s) => s.opId === "rot13_caesar"));

  const res = await runPipeline(input, [
    { id: "1", opId: "json_pretty", enabled: true, params: { indent: 2 } },
  ]);
  assert.equal(res.hasError, false);
  assert.equal(res.finalOutput, jsonPretty(input, { indent: 2 }));

  const hash = encodeRecipeHash([
    { id: "1", opId: "base64_decode", enabled: true, params: {} },
  ]);
  const decoded = decodeRecipeHash(hash);
  assert.equal(decoded?.[0]?.opId, "base64_decode");

  const exported = buildOfficialCyberChefUrl([
    { id: "1", opId: "base64_decode", enabled: true, params: {} },
    { id: "2", opId: "gzip_decompress", enabled: true, params: {} },
  ]);
  assert.equal(exported.mappedCount, 2);
  assert.ok(exported.url.startsWith("https://gchq.github.io/CyberChef/#recipe="));
});

test("yaml <-> json roundtrip with nested mappings and lists", () => {
  const yaml = [
    "# sample config",
    "service: ai-cyberchef",
    "port: 3000",
    "enabled: true",
    "tags:",
    "  - privacy",
    "  - local",
  ].join("\n");
  const json = yamlToJson(yaml);
  const parsed = JSON.parse(json);
  assert.equal(parsed.service, "ai-cyberchef");
  assert.equal(parsed.port, 3000);
  assert.equal(parsed.enabled, true);
  assert.deepEqual(parsed.tags, ["privacy", "local"]);

  const backToYaml = jsonToYaml(json);
  assert.deepEqual(JSON.parse(yamlToJson(backToYaml)), parsed);
});
