# Issue #2 – Add a regression test for a 121-minute request

**Labels:** `test`, `regression`, `priority: medium`
**Owner (assignee):** Bakhramov Abdulaziz (author)
**Reviewer:** teammate (pull request review)
**Status:** In progress → linked pull request #3
**Linked:** #1 (the message change this test protects)

## Problem
No test checks the exact message for a duration just over the limit. A wording change or a broken boundary (`>` vs `>=`) would not be noticed.

## Acceptance criteria
- [ ] AC-2.1 A unit test for 121 minutes checks `available = false`, `DURATION_TOO_LONG` and the full message from #1.
- [ ] AC-2.2 Boundary tests: 0 → `INVALID_DURATION`; 120 → available; 121 → `DURATION_TOO_LONG`.
- [ ] AC-2.3 Retests: overlap (09:30 + 60), blocked room (11:00 + 60, blocked), adjacent intervals (10:30 + 30 and 13:00 + 60) keep their results.
- [ ] AC-2.4 The fictional bookings are identical before and after all checks.
- [ ] AC-2.5 The test fails on `main` before the fix and passes after it (shown in the pull request).

## Out of scope
UI end-to-end tooling changes beyond updating the expected message.
