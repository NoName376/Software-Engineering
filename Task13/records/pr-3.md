# PR #3 – Clearer feedback for a duration over 120 minutes

**Branch:** `fix/duration-feedback` → `main`
**Closes:** #1 · **Refs:** #2 (regression tests)
**Author:** Bakhramov Abdulaziz · **Reviewer requested:** teammate (no self-approval)

## Problem
A 121-minute request showed "Duration must be at most 120 minutes." It did not say what the student entered or what to do (#1). No test protected the boundary message (#2).

## Change
| File | Change |
| --- | --- |
| `src/lib/contract/validation.ts` | `DURATION_TOO_LONG` message: "Duration is 121 minutes, but a booking can be at most 120 minutes. Choose 120 minutes or less." Values above `Number.MAX_SAFE_INTEGER` get "Duration is too long, …". |
| `src/lib/contract/duration-feedback.test.ts` | New regression tests D01–D09 (#2) |
| `src/lib/contract/contract.test.ts` | C01 expects the new text |
| `lowcode-node-red/build_flow.py`, `flows.json` | Same text in the low-code version (shared Practice #12 contract) |
| `e2e/run_shared_tests.py` | T5 expects the new text; new UI case X10 (very large value) |
| `AGENTS.md` | Lists the new test file |

Not changed: booking rules and data (`availability.ts`, `booking.ts`, `data.ts`, `types.ts`, `contract.ts`) – `git diff main -- <files>` is empty. The decision and the reason code are the same as before.

## Test evidence
- Before the fix: D01 fails (expected the new message, received the old one).
- After: `npm run check` – lint, type check, 80/80 tests, build pass.
- UI tests (Playwright): code-based 8/8 + 11/11, low-code 8/8 + 11/11.
- Boundaries: 0 → INVALID_DURATION, 120 → available, 121 → DURATION_TOO_LONG; overlap, blocked room, adjacent intervals unchanged; bookings identical before and after.
- Screenshots: before/after of the 121-minute message (desktop and 390 px).

## Risks
- Low: text-only change; anything that compares the exact old message breaks (the shared UI test did – fixed in 0c73c8e).
- The campus view (5 rooms) still uses its own wording for > 120 min – follow-up #4, out of scope here.
- Pre-existing, not changed here: `npm audit` reports 25 known vulnerabilities (1 production: `ws` via the unused `@supabase/supabase-js`) – follow-up #5.

## Checklist
- [x] Issue linked, diff focused, no secrets, no new dependencies
- [x] Tests added first and passing; `npm run check` green
- [ ] Approved by a teammate (required before merge)
