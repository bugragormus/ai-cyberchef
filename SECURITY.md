# Security & Privacy Policy

## Privacy Model
AI CyberChef is built around a strict **zero-raw-payload-exfiltration** design:
- **Transformations are 100% client-side:** Your logs, tokens, JWTs, Base64 blobs, compressed payloads, and hashes are processed strictly inside your browser using Web APIs and `fflate`.
- **What leaves the browser when you click "Build Recipe"?**
  1. The natural language prompt you typed (e.g. `"decode base64 gzip json and format timestamps"`).
  2. Your selected UI language (`en` or `tr`).
  3. Anonymous structural format booleans produced locally (e.g. `hasJwt: true`, `hasBase64: true`, `length: 412`).
- **What does NOT leave the browser?** Your raw input text, uploaded `.log`/`.txt` files, intermediate outputs, and final outputs.

## Threat Model Mitigations
- **No Arbitrary Code Execution:** AI responses are strictly parsed with `zod` and restricted to registered `opId`s from `lib/operations/registry.ts`. No `eval` or dynamic code execution exists anywhere in the codebase.
- **API Abuse Protection:** `/api/recipe` enforces prompt length caps, per-IP rate limiting, and short output token limits.
- **Secret Hygiene:** `.env*` files are excluded from Git. API keys remain server-side only.

## Reporting a Vulnerability
Please report security issues privately via GitHub Security Advisories or by opening a minimal issue without disclosing exploit details publicly.
