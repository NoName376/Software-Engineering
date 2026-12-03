# AI review log – PR #3 (simulated multi-agent review)

**Tool:** Claude (model Claude Opus 5.5), the same assistant that drafted the change, acting in three reviewer roles.
**Input:** only the PR diff (`pr-3.diff`, `git diff main...0c73c8e`, 6 files) plus read access to the repository.
**Mode:** read-only. Allowed: `git diff`, `git show`, `grep`, running tests in a scratch copy. No edits, no pushes, no network.
**Rule:** no finding is accepted without independent verification (test, command or code line).

Classification: **Confirmed** = reproduced; **Unverified** = plausible, could not be checked here; **Unsupported** = checked and not reproduced.

| ID | Role | Finding (file:line at 0c73c8e) | Severity | Verification | Result | Action |
| --- | --- | --- | --- | --- | --- | --- |
| S1 | Security | The entered duration is inserted into the message (validation.ts:33) – injection / XSS risk | High (claimed) | INT_RE (validation.ts:9) allows only digits; probe `<b>500</b>` → INVALID_DURATION; React renders `{result.message}` as text (ContractChecker.tsx:100) | Unsupported | None |
| S2 | Security | Diff adds no secrets, credentials, permissions or dependencies | Info | grep of the diff for key/token/password; package.json and lock file not in the diff | Confirmed (no issue) | None |
| S3 | Security / robustness | Digit strings have no length limit; very large values are shown wrongly (validation.ts:28–33) | Low | Probe: 99999999999999999999 → "Duration is 100000000000000000000 minutes"; 25 ones → "1.1111111111111111e+24 minutes" | Confirmed | Fixed in df7f55f + test D09 (failed before the fix) + UI case X10 |
| S4 | Security | Not in the diff: `npm ci` reports 25 known vulnerabilities; the only production one is `ws` (high) from `@supabase/supabase-js`, which no file in src/ imports | Medium (pre-existing) | `npm audit --omit=dev` → 1 high (ws 8.18.3); `npm ls ws`; `grep -r supabase src` → nothing; the same lock file is on main | Confirmed (pre-existing) | Out of scope for PR #3 → Issue #5 |
| P1 | Performance | The template string adds work to every validation call | Low (claimed) | 200 000 calls, median of 5, two sessions: main 61.0 / 85.3 ms, branch 58.9 / 71.0 ms – the branch is not slower; the noise is larger than any difference | Unsupported | None |
| P2 | Performance | The low-code change must not add nodes or extra evaluations | Info | build_flow.py prints 35 nodes before and after; only one JSONata text changed | Confirmed (no regression) | None |
| T1 | Tests | The new low-code text has no unit test; only the UI test checks it (build_flow.py:110) | Low | No test file for flows.json; e2e T5 needs a running Node-RED | Confirmed | Accepted risk: UI tests T5/X10 run on both versions |
| T2 | Tests | No test for very large or leading-zero values | Medium | Same probe as S3; "0121" shows 121 (correct) | Confirmed | Fixed with D09 / X10 |
| T3 | Tests | D04–D06 repeat shared tests T2, T3, T7 | Low | contract.test.ts T2/T3/T7 cover the same inputs | Confirmed | Kept on purpose: Issue #2 AC-2.3 asks for these retests next to the boundary tests |
| T4 | Tests / docs | AGENTS.md "Structure" does not list the new test file; tests/agents-md.test.ts only checks listed files | Low | grep AGENTS.md: no duration-feedback.test.ts | Confirmed | Fixed in df7f55f |
| M1 | Maintainability | Campus view uses different wording for > 120 min (availability.ts:46) | Low | Code line; feedback.test.ts:18 expects "Booking exceeds the 120-minute maximum (121 min)." | Confirmed | Out of scope (AC-1.3 forbids changing the rule engine) → Issue #4 |
| M2 | Maintainability | Low-code hard-codes 120 in the switch (build_flow.py:92) and in the message (:110); code uses MAX_DURATION | Low | Code lines | Confirmed | Accepted, noted in PR; no shared constant in the flow |
| A1 | Tests / accessibility | Screen readers may not announce the longer message | Low | `aria-live="polite"` exists (ContractChecker.tsx:84); no screen reader available to test | Unverified | Ask the human reviewer to check with a screen reader |

**Totals:** 13 findings – 10 confirmed (3 fixed, 2 follow-up issues, 3 accepted or kept on purpose, 2 checks with no problem), 1 unverified, 2 unsupported.
**Main limitation:** the reviewer is the same AI that wrote the change, so it can share the author's blind spots. The independent gate is the human review.
