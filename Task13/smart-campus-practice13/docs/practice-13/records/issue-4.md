# Issue #4 – Campus view uses different wording for a duration over 120 minutes

**Labels:** `ux`, `follow-up` · **Owner:** unassigned (backlog) · **Found in:** AI review of PR #3 (finding M1)

The single-room view now says "Duration is 121 minutes, but a booking can be at most 120 minutes. Choose 120 minutes or less."
The campus view (5 rooms) says "Booking exceeds the 120-minute maximum (121 min)." (`src/lib/availability.ts`, line 46).
Changing it touches the rule engine, which PR #3 must not change (AC-1.3), so it is a separate issue.

**Acceptance criteria:** both views use the same wording; `availability.ts` decisions unchanged; tests F01–F07 updated.
