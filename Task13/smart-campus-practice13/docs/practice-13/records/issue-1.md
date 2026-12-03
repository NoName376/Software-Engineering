# Issue #1 – Improve feedback for a duration over 120 minutes

**Labels:** `enhancement`, `ux`, `validation`, `priority: medium`
**Owner (assignee):** Bakhramov Abdulaziz (author)
**Reviewer:** teammate (pull request review)
**Status:** In progress → linked pull request #3
**Linked:** #2 (regression test)

## Problem
In the single-room view, a request of 121 minutes shows "Invalid input – Duration must be at most 120 minutes."
The message does not say what the student entered or what to do next.

## Steps to reproduce
1. `npm ci && npm run dev`, open the "Single room" view.
2. Start time 11:00, duration 121, room open.
3. Press **Check availability**.

**Current behaviour:** `available = false`, reason `DURATION_TOO_LONG`, message "Duration must be at most 120 minutes."
**Expected behaviour:** same decision and reason code; the message names the entered duration, the limit and the fix:
"Duration is 121 minutes, but a booking can be at most 120 minutes. Choose 120 minutes or less."

## Acceptance criteria
- [ ] AC-1.1 121 minutes → `available = false`, `DURATION_TOO_LONG`, message as above (the entered number and the 120-minute limit).
- [ ] AC-1.2 Decisions do not change: 120 minutes is still available; 0 is still `INVALID_DURATION`; overlap, blocked room and adjacent intervals give the same results as before.
- [ ] AC-1.3 Booking rules and fictional data are unchanged (`availability.ts`, `booking.ts`, `data.ts`, `types.ts`, `contract.ts` have no diff).
- [ ] AC-1.4 `npm run check` passes; the shared test T5 expects the new message.

## Out of scope
Booking rules, the 120-minute limit itself, the campus view (5 rooms) and new features.
