# Roadmap

## v1.0 (Current)
- [x] High-contrast dark workbench (3-column desktop, tabbed mobile)
- [x] 100% client-side transformation engine with step-by-step intermediate outputs & timing
- [x] 18 core operations (encoding, compression, parsing, time, crypto, privacy)
- [x] Visual recipe builder (add, delete, toggle, reorder, live param editing)
- [x] Local format detection badges (JWT, Base64, URL, Hex, Gzip-in-Base64, JSON, Unix TS)
- [x] Privacy-first hybrid AI planner (Gemini structured output + offline TR/EN fallback)
- [x] EN (primary) / TR (secondary) instant language switch
- [x] 6 bilingual one-click demo scenarios
- [x] Client-side `.txt` / `.log` drag-and-drop input
- [x] Copy, download, JSON/Raw view, and "Send Output to Input"
- [x] Multi-agent docs (`AGENTS.md`, `ARCHITECTURE.md`, `CONTRIBUTING.md`, `SECURITY.md`)

## v1.1 (Completed)
- [x] **BYOK Modal:** Optional user-supplied Gemini API key stored strictly in `localStorage`
- [x] **Export to GCHQ CyberChef:** One-click URL bridge to official CyberChef (never sends raw data)
- [x] **URL Hash Sharing:** Share a recipe (never sensitive payload) via client-side `#recipe=` hash
- [x] **Drag-and-Drop Reorder:** Smooth drag handles on recipe cards
- [x] **Inline Diff View:** Compare step `N-1` vs step `N` inline with byte delta

## v2.0 (Completed & Next Ideas)
- [x] Additional operations (`ROT13 / Caesar`, `URL Query → JSON`, `XML Pretty`, `CSV → JSON`, `Stats & Entropy`)
- [x] Keyboard command palette (`Cmd+K` / `Ctrl+K`)
- [x] Automated unit test suite (`npm test` via Node 22 built-in test runner)
- [ ] `YAML ↔ JSON` converter
- [ ] JWT expiration live countdown badge
- [ ] Additional language packs (`de`, `es`, `fr`)
