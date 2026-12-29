# AGENTS.md — AI Agent Constitution & Working Rules

Read this file first before modifying **AI CyberChef**. It is the single source of truth for any AI coding agent or new chat session continuing this project.

## 1. Project Identity
- **Name:** AI CyberChef
- **Purpose:** Privacy-first, AI-assisted data transformation workbench inspired by GCHQ CyberChef's recipe-chain model.
- **Core Rule:** *AI builds the recipe; the browser transforms the data.*
- **Languages:** English (`en`, primary) and Turkish (`tr`, secondary). Instant client-side toggle via `lib/i18n`.
- **Attribution:** Independent MIT open-source project inspired by GCHQ CyberChef. Never claim affiliation with GCHQ.

## 2. Hard Invariants (NEVER Violate)
1. **Zero Raw Payload Exfiltration:** By default, raw user input **must never** be sent to `/api/recipe` or any external server. Only the user's natural language prompt, active locale (`en` | `tr`), and anonymous structural format signals (`FormatSignals` booleans + length) may leave the browser.
2. **Zero Arbitrary Code Execution:** Never `eval`, `new Function`, or execute AI-generated JavaScript. AI may only emit structured recipe steps referencing registered `opId`s validated by `zod` against `lib/operations/registry.ts`.
3. **100% Client-Side Transformation Engine:** All encoding, decoding, compression, hashing, parsing, redaction, and timestamp conversions must execute in the browser using Web APIs + `fflate`.
4. **Always Works Without API Key:** Every change to AI planning must preserve the deterministic offline fallback (`lib/ai/localPlanner.ts`). A visitor cloning the repo with no `.env` must get a working demo.
5. **No Secrets in Git:** Never commit `.env`, `.env.local`, `.dev.vars`, or API keys. Only `.env.example` belongs in Git.
6. **Bilingual Parity:** Any new UI string, operation label/description, or demo scenario must be added to **both** `lib/i18n/en.ts` and `lib/i18n/tr.ts`.

## 3. Tech Stack & Conventions
- **Framework:** Next.js 15 (App Router) + TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 — high-contrast dark terminal theme (`#09090b` ground, `#111113` surfaces, `#27272a` borders, emerald `#10b981` privacy/success, cyan `#06b6d4` AI/active, amber `#f59e0b` warning/compression)
- **Motion:** Framer Motion (subtle, crisp, screen-recording friendly)
- **Icons:** Lucide React
- **Compression:** `fflate` (no Node-only `zlib` in client modules)
- **AI Layer:** Vercel AI SDK (`ai` + `@ai-sdk/google`) + `zod` in `app/api/recipe/route.ts`
- **State:** React `useReducer` + local storage for locale only (no database, no user accounts)

## 4. Key Directories
- `app/api/recipe/route.ts` — Rate-limited AI recipe planner endpoint (returns structured recipe JSON or triggers fallback signal).
- `lib/operations/` — Pure, self-contained transformation modules registered in `registry.ts`.
- `lib/engine/runPipeline.ts` — Step-by-step executor returning intermediate output, timing (`ms`), and exact failing step error.
- `lib/engine/detectFormats.ts` — Local structural scanner producing safe `FormatSignals` (no payload leak).
- `lib/ai/schema.ts` — Zod schemas shared between server route and client planner.
- `lib/ai/localPlanner.ts` — Offline TR/EN heuristic planner used when no API key is configured or rate-limited.
- `lib/i18n/` — `en.ts`, `tr.ts`, and `context.tsx`.
- `lib/scenarios.ts` — 6 bilingual one-click demo scenarios.

## 5. How to Add a New Operation
1. Implement the pure function in the matching `lib/operations/*.ts` module (must run in browser without Node APIs).
2. Define its metadata, category, param definitions, and `run(input, params)` handler.
3. Register it in `lib/operations/registry.ts` (this automatically exposes it to the UI picker, pipeline engine, Zod schema, and AI prompt builder).
4. Add EN/TR labels & descriptions in `lib/i18n/en.ts` and `lib/i18n/tr.ts`.
5. Optionally add keyword rules in `lib/ai/localPlanner.ts`.

## 6. Verification Commands
Always run before committing or finishing a task:
```bash
npm run typecheck
npm run lint
npm run build
```

## 7. Scope Guardrails (v1)
- Keep v1 lean: no database, no auth, no 300+ obscure formats, no user-supplied JS execution.
- See `ROADMAP.md` for what belongs in v1 vs v1.1+.
