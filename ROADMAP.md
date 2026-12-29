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

## v1.1 (Near-Term)
- [ ] **BYOK Modal:** Optional user-supplied Gemini API key stored strictly in `localStorage`
- [ ] **Export to GCHQ CyberChef:** One-click JSON recipe / shareable URL bridge to official CyberChef
- [ ] **URL Hash Sharing:** Share a recipe (never sensitive payload by default) via client-side `#hash`
- [ ] **Drag-and-Drop Reorder:** Smooth pointer drag handles on recipe cards
- [ ] **Inline Diff View:** Compare step `N-1` vs step `N` side by side

## v2.0 (Ideas & Community Wishlist)
- [ ] Additional operations (`ROT13 / Caesar`, `YAML ↔ JSON`, `XML Pretty`, `URL Query → JSON`, `CSV → JSON`)
- [ ] JWT expiration live countdown badge
- [ ] Additional language packs (`de`, `es`, `fr`)
- [ ] Keyboard command palette (`Cmd+K`)
- [ ] Automated unit test suite (Vitest) for all operations and planner rules
