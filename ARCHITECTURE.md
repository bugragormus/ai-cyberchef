# Architecture

AI CyberChef separates **recipe planning** (AI or local heuristics) from **data transformation** (100% client-side execution).

```text
┌──────────────────────────────────────────────────────────────────────┐
│                         Browser (Zero-Knowledge)                     │
│                                                                      │
│  Raw Input ──► detectFormats.ts ──► FormatSignals (booleans/length)  │
│      │                                      │                        │
│      │                              (prompt + locale + signals)      │
│      ▼                                      ▼                        │
│  runPipeline.ts ◄── RecipeStep[] ◄── localPlanner.ts / /api/recipe   │
│      │                                                               │
│      ▼                                                               │
│  Step-by-step intermediate outputs + timing (ms) + final output      │
└──────────────────────────────────────────────────────────────────────┘
```

## 1. Transformation Engine (`lib/engine/runPipeline.ts`)
- Accepts `rawInput: string` and `steps: RecipeStep[]`.
- Runs sequentially; disabled steps pass data through unchanged while remaining visible in the chain.
- Records for every step:
  - `stepId`, `opId`, `status` (`ok` | `error` | `skipped`)
  - `output` (intermediate string)
  - `durationMs` (high-resolution `performance.now()`)
  - `error` (localized/human-readable error message when a step fails; downstream steps stop cleanly so the user sees the exact breaking point)
  - `byteLength` delta metadata

## 2. Operation Registry (`lib/operations/registry.ts`)
Every operation implements a single contract:
- `id` — unique string (e.g. `base64_decode`, `gzip_decompress`)
- `category` — `encoding` | `compression` | `parsing` | `time` | `crypto` | `privacy`
- `params` — typed UI parameter schema (text, select, boolean, number)
- `run(input, params)` — synchronous or async pure function returning `string`

Because `registry.ts` is the single source of truth, registering a new operation automatically updates:
- The `+ Add Step` searchable picker
- Pipeline execution
- AI system prompt catalog (`lib/ai/promptBuilder.ts`)
- Zod validation schema (`lib/ai/schema.ts`)

## 3. Three-Tier Hybrid AI Layer
1. **Tier 1 — Managed Server AI (`app/api/recipe/route.ts`):**
   - Uses Vercel AI SDK (`generateObject`) with Google Gemini (`gemini-2.5-flash` by default).
   - Receives only `{ prompt, locale, signals }` — never raw data.
   - Enforces IP rate limiting (`AI_RATE_LIMIT_MAX` per `AI_RATE_LIMIT_WINDOW_MS`), prompt length cap, and short output token budget.
   - Validates returned `opId` values against `registry.ts`.
2. **Tier 2 — Offline Heuristic Planner (`lib/ai/localPlanner.ts`):**
   - Runs entirely in the browser with zero latency and zero API key requirement.
   - Combines EN/TR keyword matching with local `FormatSignals` (e.g. gzip magic bytes inside Base64, JWT 3-part dot pattern, URL `%XX` encoding, Unix epoch digits).
   - Automatically used when `GEMINI_API_KEY` is unset, rate-limited, or network is offline.
3. **Tier 3 — BYOK (Planned v1.1):**
   - Optional user-supplied API key stored solely in browser `localStorage`.

## 4. Internationalization (`lib/i18n/`)
- English (`en`) is the default primary language; Turkish (`tr`) is the secondary language.
- Lightweight React context with `localStorage` persistence allows instant switching without reloading or losing the current input/recipe.

## 5. Deployment Topology
- **Primary Target:** Cloudflare Workers + custom subdomain (zero cold start, global edge, low cost).
- **Fallback Target:** Vercel (zero-config Next.js) or Google Cloud Run (`BUILD_STANDALONE=true` + optional `Dockerfile`).
