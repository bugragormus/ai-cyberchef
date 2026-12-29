## Summary
What does this PR change?

## Checklist
- [ ] All transformations run 100% client-side (zero raw payload sent to any server)
- [ ] No `eval` / `new Function` / arbitrary code execution
- [ ] EN and TR strings updated (`lib/i18n/en.ts` and `lib/i18n/tr.ts`) if UI/ops changed
- [ ] `npm run typecheck && npm run lint && npm run build` pass
