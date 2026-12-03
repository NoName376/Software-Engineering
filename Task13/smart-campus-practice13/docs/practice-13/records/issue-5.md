# Issue #5 – Remove the unused Supabase dependency and update vulnerable packages

**Labels:** `security`, `dependencies`, `follow-up` · **Owner:** unassigned (backlog) · **Found in:** AI review of PR #3 (finding S4)

`npm ci` reports 25 known vulnerabilities (2 low, 7 moderate, 13 high, 3 critical). Only one is in a production dependency:
`ws` 8.18.3 (high), pulled in by `@supabase/supabase-js`, a Bolt template leftover that no file in `src/` imports.
The rest are development tools (vite, vitest, esbuild, eslint plugins). The same lock file is on `main`; PR #3 does not change dependencies.

**Acceptance criteria:** `@supabase/supabase-js` removed; `npm audit --omit=dev` reports 0; dev tools updated in a separate commit; `npm run check` and the UI tests still pass.
