# AI CyberChef

> **Privacy-first, AI-assisted data transformation workbench inspired by GCHQ CyberChef.**  
> Describe what you want in plain English or Turkish — AI builds the recipe chain, and your browser transforms the data **100% locally**.

## Why AI CyberChef?
GCHQ's CyberChef is the Swiss Army knife of data decoding, but finding and chaining the right operations takes time. **AI CyberChef** puts a clean, natural-language AI planner in front of a visual recipe pipeline:

- **AI builds the recipe, never sees your data:** Only your prompt and anonymous format flags (e.g. `hasJwt`, `hasBase64`, `hasGzip`) reach `/api/recipe`. Raw logs, tokens, and secrets stay in your browser.
- **Step-by-step visual pipeline:** Inspect every intermediate output, execution time (`ms`), and exact failing step. Reorder, toggle, edit params, or add/remove steps live.
- **One-click demo scenarios:** Try broken log + Base64 + Gzip + JSON, JWT decoding, URL + Base64 + JSON, Unix timestamps, Hex + SHA-256, and secret redaction instantly.
- **Works with or without an API key:** Uses Google Gemini (structured JSON output via Vercel AI SDK) when `GEMINI_API_KEY` is configured, and gracefully falls back to a built-in deterministic EN/TR offline planner otherwise.
- **Bilingual (`EN` / `TR`):** Instant toggle in the header for international portfolios and demos.

## Quick Start
```bash
npm install
cp .env.example .env.local   # optional: add GEMINI_API_KEY
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

## Documentation
- [`AGENTS.md`](./AGENTS.md) — Rules, privacy invariants, and commands for AI agents & contributors
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Engine, operation registry, hybrid AI layer, and deploy topology
- [`CONTRIBUTING.md`](./CONTRIBUTING.md) — Add a new operation in 10 minutes
- [`ROADMAP.md`](./ROADMAP.md) — v1 scope and upcoming milestones
- [`SECURITY.md`](./SECURITY.md) — Privacy model and threat mitigations

## Deployment
- **Cloudflare Workers (Recommended):** Deploy on your custom subdomain for zero cold starts and global edge speed.
- **Vercel / Google Cloud Run:** Set `BUILD_STANDALONE=true` when building a standalone container image.

## Attribution
Inspired by [GCHQ CyberChef](https://github.com/gchq/CyberChef). AI CyberChef is an independent, MIT-licensed project and is not affiliated with or endorsed by GCHQ.
