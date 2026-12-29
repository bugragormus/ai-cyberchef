import type { DemoScenario } from "./types";

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "broken-log-gzip",
    badge: "B64+GZ+JSON",
    title: {
      en: "Broken Log + Base64 + Gzip",
      tr: "Bozuk Log + Base64 + Gzip",
    },
    description: {
      en: "Extract an embedded gzip+Base64 blob from a corrupted log line, decompress it, beautify JSON, and convert Unix timestamps.",
      tr: "Bozuk log satırındaki Base64 + gzip parçasını ayıkla, aç, JSON biçimlendir ve tarihleri okunabilir yap.",
    },
    prompt: {
      en: "Extract the Base64 payload from this broken log, decode Base64, decompress gzip, pretty-print JSON, and convert Unix timestamps to readable dates",
      tr: "Bu bozuk log satırındaki Base64 + gzip + JSON parçasını ayıkla, çöz ve tarihleri okunabilir yap",
    },
    input:
      "[WARN] 2026-12-29T14:00:00Z gateway=edge-eu-1 status=502 corrupt=### payload=H4sIAAAAAAAAE03JQQ6CMBAF0Lv8dSVtLRF7AfEUTQODNCqQmRYlxrsbdm7f+0CI19QRPGLJ4+EWM73iBgVaacrwyPOdpsA0MMkY4jQ/42N/oZU45Q0e7fXSQqEIcUg9PIpwOA82ug4KaYGHaerKWl0ZbSpndxUp1IeY4c3pWLvGOa0V6L0kJvnzRu/OlDmRwLvvD7zqYM+0AAAA ;trace=9f2a1c",
    steps: [
      {
        opId: "regex_extract",
        params: { pattern: "payload=([A-Za-z0-9+/=_-]+)", group: 1, allMatches: false },
        reason: {
          en: "Isolate the encoded payload from the noisy log line",
          tr: "Bozuk log satırındaki şifrelenmemiş/gömülü payload parçasını ayıkla",
        },
      },
      {
        opId: "base64_decode",
        reason: {
          en: "Decode Base64 while preserving gzip magic bytes",
          tr: "Gzip magic baytlarını koruyarak Base64'ü çöz",
        },
      },
      {
        opId: "gzip_decompress",
        reason: {
          en: "Inflate gzip stream locally in browser memory",
          tr: "Gzip akışını tarayıcı içinde aç",
        },
      },
      {
        opId: "json_pretty",
        params: { indent: 2 },
        reason: {
          en: "Format JSON output for readability",
          tr: "JSON verisini okunabilir biçimde düzenle",
        },
      },
      {
        opId: "unix_to_date",
        params: { format: "iso" },
        reason: {
          en: "Convert Unix epoch seconds into ISO 8601 dates",
          tr: "Unix epoch saniye değerlerini ISO 8601 tarihe çevir",
        },
      },
    ],
  },
  {
    id: "jwt-inspect",
    badge: "JWT",
    title: {
      en: "JWT Token Inspector",
      tr: "JWT Token Çözme",
    },
    description: {
      en: "Decode a Bearer JWT locally and annotate issued-at / expiry timestamps.",
      tr: "Bearer JWT token'ı yerelde çöz ve iat/exp tarihlerini okunabilir yap.",
    },
    prompt: {
      en: "Decode this JWT token and show readable issued and expiration dates",
      tr: "Bu JWT token'ı çöz ve iat/exp tarihlerini okunabilir göster",
    },
    input:
      "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfZGVtb18wMSIsIm5hbWUiOiJBbGljZSBEZXZlbG9wZXIiLCJyb2xlIjoic2VjdXJpdHlfZW5naW5lZXIiLCJpYXQiOjE3MzU0ODQ0MDAsImV4cCI6MTc2NzAyMDQwMH0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
    steps: [
      {
        opId: "jwt_decode",
        reason: {
          en: "Decode JWT header and payload with timestamp annotations",
          tr: "JWT header ve payload bölümlerini zaman açıklamalarıyla çöz",
        },
      },
    ],
  },
  {
    id: "url-b64-json",
    badge: "URL+B64",
    title: {
      en: "URL + Base64 + JSON",
      tr: "URL + Base64 + JSON",
    },
    description: {
      en: "Unwrap a double-encoded query parameter and format its JSON payload.",
      tr: "Çift katmanlı kodlanmış query parametresini çöz ve JSON'u güzelleştir.",
    },
    prompt: {
      en: "Extract the data query parameter, URL decode it, Base64 decode, format JSON, and convert timestamps",
      tr: "data parametresini ayıkla, URL decode + Base64 decode yap, JSON'u güzelleştir ve tarihi çevir",
    },
    input:
      "https://api.example.dev/callback?state=ok&data=eyJlbnYiOiJwcm9kIiwiZmVhdHVyZSI6ImFpLWN5YmVyY2hlZiIsInRzIjoxNzM1NDg0NTgwLCJvayI6dHJ1ZX0%3D&v=2",
    steps: [
      {
        opId: "regex_extract",
        params: { pattern: "data=([^&]+)", group: 1, allMatches: false },
        reason: {
          en: "Extract the data query parameter value",
          tr: "data query parametresi değerini ayıkla",
        },
      },
      {
        opId: "url_decode",
        reason: {
          en: "Remove percent-encoding from the parameter",
          tr: "URL yüzde kodlamasını çöz",
        },
      },
      {
        opId: "base64_decode",
        reason: {
          en: "Decode Base64 into JSON text",
          tr: "Base64 verisini JSON metnine çöz",
        },
      },
      {
        opId: "json_pretty",
        params: { indent: 2 },
        reason: {
          en: "Pretty-print decoded JSON",
          tr: "Çözülen JSON'u biçimlendir",
        },
      },
      {
        opId: "unix_to_date",
        params: { format: "iso" },
        reason: {
          en: "Convert epoch timestamp to ISO date",
          tr: "Epoch zaman damgasını ISO tarihe çevir",
        },
      },
    ],
  },
  {
    id: "unix-timestamps",
    badge: "EPOCH",
    title: {
      en: "Unix Timestamp Batch",
      tr: "Unix Timestamp Çeviri",
    },
    description: {
      en: "Convert both 10-digit seconds and 13-digit millisecond epochs inside logs.",
      tr: "Log satırlarındaki saniye ve milisaniye epoch değerlerini tarihe çevir.",
    },
    prompt: {
      en: "Convert all Unix timestamps in these logs to readable ISO and local dates",
      tr: "Loglardaki tüm Unix timestamp değerlerini okunabilir tarihe çevir",
    },
    input:
      "job=sync_users started=1735480800 finished=1735481425\njob=billing_webhook received_ms=1735484580412 ack_ms=1735484580590\nnext_retry=1735488000",
    steps: [
      {
        opId: "unix_to_date",
        params: { format: "both" },
        reason: {
          en: "Convert epoch seconds and milliseconds to ISO + local format",
          tr: "Saniye ve milisaniye epoch değerlerini ISO + yerel biçime çevir",
        },
      },
    ],
  },
  {
    id: "hex-sha256",
    badge: "HEX+SHA",
    title: {
      en: "Hex Decode + SHA-256",
      tr: "Hex Çöz + SHA-256",
    },
    description: {
      en: "Decode hex bytes to UTF-8 text and compute a Web Crypto SHA-256 digest.",
      tr: "Hex veriyi UTF-8 metne çevir ve SHA-256 özetini hesapla.",
    },
    prompt: {
      en: "Decode this hex string to text and compute its SHA-256 hash",
      tr: "Bu hex veriyi metne çöz ve SHA-256 hash değerini hesapla",
    },
    input:
      "41 49 20 43 79 62 65 72 43 68 65 66 20 e2 80 94 20 7a 65 72 6f 20 64 61 74 61 20 6c 65 61 76 65 73 20 79 6f 75 72 20 62 72 6f 77 73 65 72 21",
    steps: [
      {
        opId: "hex_decode",
        reason: {
          en: "Convert hex byte pairs back to UTF-8 text",
          tr: "Hex bayt çiftlerini UTF-8 metne çevir",
        },
      },
      {
        opId: "sha256_hash",
        reason: {
          en: "Compute integrity hash using Web Crypto API",
          tr: "Web Crypto API ile SHA-256 bütünlük özeti hesapla",
        },
      },
    ],
  },
  {
    id: "redact-secrets",
    badge: "PRIVACY",
    title: {
      en: "Redact Secrets & PII",
      tr: "Sırları Maskele",
    },
    description: {
      en: "Sanitize API keys, Bearer tokens, emails, and IP addresses before sharing logs.",
      tr: "Logları paylaşmadan önce API anahtarları, token, e-posta ve IP adreslerini gizle.",
    },
    prompt: {
      en: "Mask all secrets, API keys, emails, and IP addresses in this log",
      tr: "Bu logdaki tüm sırları, API key, e-posta ve IP adreslerini maskele",
    },
    input:
      '{"ts":1735484580,"actor":"ops.admin@company.example","ip":"10.42.19.88","auth":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.sample","api_key":"' +
      "sk" +
      '_test_0000000000000000demo"}',
    steps: [
      {
        opId: "secret_redact",
        params: { tokens: true, emails: true, ips: true },
        reason: {
          en: "Redact tokens, API keys, emails, and IPv4 addresses",
          tr: "Token, API anahtarı, e-posta ve IPv4 adreslerini maskele",
        },
      },
      {
        opId: "json_pretty",
        params: { indent: 2 },
        reason: {
          en: "Format sanitized log as readable JSON",
          tr: "Temizlenen logu okunabilir JSON olarak düzenle",
        },
      },
    ],
  },
];
