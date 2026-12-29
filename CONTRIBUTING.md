# Contributing to AI CyberChef

Thank you for helping make AI CyberChef better! This repository is designed so adding a new transformation takes **under 10 minutes**.

## Quick Start
```bash
git clone https://github.com/<your-username>/ai-cyberchef.git
cd ai-cyberchef
npm install
npm run dev
```
No API key is required to run locally — the built-in offline planner works out of the box.

## Adding a New Operation (10-Minute Guide)
1. Open the relevant file under `lib/operations/` (or create a new one if introducing a new category).
2. Export a pure function implementing `OperationDefinition`:
   - Must run **100% in the browser** (no Node-only modules like `fs` or `zlib`).
   - Throw a clear, concise `Error` message on invalid input so the UI shows the exact failing step.
3. Add it to `OPERATIONS` inside `lib/operations/registry.ts`.
4. Add EN and TR labels & descriptions in `lib/i18n/en.ts` and `lib/i18n/tr.ts`.
5. Optionally add natural-language keyword triggers in `lib/ai/localPlanner.ts`.
6. Run checks before opening a PR:
   ```bash
   npm run typecheck && npm run lint && npm run build
   ```

## Good First Issues
- `ROT13 / Caesar Cipher` operation
- `YAML ↔ JSON` converter
- `URL Query String → JSON` parser
- `JWT Expiration Countdown` UI helper
- New locale packs (`de`, `es`, `fr`)

## Ground Rules
- Never send raw user input to any backend or third-party service.
- Never use `eval` or `new Function` to run dynamic code.
- Keep PRs focused and small.
