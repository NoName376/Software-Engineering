# Practice #12 – Shared requirement and acceptance-criteria sheet

Applies to both solutions: code-based (`src/lib/contract/`, "Single room" view) and low-code (`lowcode-node-red/flows.json`).

## User story
As a student, I want to check whether the campus room Athena 101 is free for a start time and a duration, so that I can choose a valid booking time.

## Fixed scenario (fictional)
- One room: **Athena 101** (North Wing, 30 seats).
- Fixed current time: **08:00** (simulated in both solutions).
- Existing bookings (read-only): **09:00–10:30** (Lecture), **14:00–15:00** (Seminar).
- No login, payment, personal data or production database.

## Inputs
| Input | Type | Rule |
| --- | --- | --- |
| start time | text "HH:MM" | required, 00:00–23:59 |
| duration | whole minutes | 1–120 |
| blocked flag | boolean | room status switch |
| bookings | list of { start, end } in minutes | fixed fictional data, never changed |

## Outputs
| Output | Values |
| --- | --- |
| available | true / false |
| reasonCode | OK, OVERLAP, ROOM_BLOCKED, MISSING_START, INVALID_DURATION, DURATION_TOO_LONG, START_IN_PAST, ENDS_AFTER_MIDNIGHT |
| message | the visible text below (identical in both solutions) |

## Acceptance criteria
- **AC1** Start time must be in the future (strictly after 08:00) → `START_IN_PAST`, "Start time must be in the future (after 08:00)."
- **AC2** Duration must be greater than zero and at most 120 minutes → `INVALID_DURATION` / `DURATION_TOO_LONG`.
- **AC3** Overlapping bookings are unavailable; touching endpoints are allowed → `OVERLAP`, "Unavailable: S–E overlaps the booking BS–BE."
- **AC4** A blocked room is unavailable (checked before overlap) → `ROOM_BLOCKED`, "Unavailable: Athena 101 is blocked."
- **AC5** Display a clear decision without changing existing bookings → "Available: Athena 101 is free S–E." and bookings unchanged.
- **AC6** Invalid input receives understandable feedback → `MISSING_START`, "Please enter a start time (HH:MM)."; `INVALID_DURATION`, "Duration must be a whole number of minutes greater than 0."; `ENDS_AFTER_MIDNIGHT`, "The booking must end by 24:00."

Order of checks: start format → duration format and range → start in the future → ends by 24:00 → blocked → overlap.

## Common test set (prepared before implementation)
| ID | Start | Duration | Blocked | Expected |
| --- | --- | --- | --- | --- |
| T1 | 11:00 | 60 | no | Available, OK |
| T2 | 09:30 | 60 | no | Unavailable, OVERLAP |
| T3 | 11:00 | 60 | yes | Unavailable, ROOM_BLOCKED |
| T4 | 11:00 | 0 | no | validation error, INVALID_DURATION |
| T5 | 11:00 | 121 | no | validation error, DURATION_TOO_LONG |
| T6 | 07:30 | 30 | no | validation error, START_IN_PAST |
| T7 | 10:30 | 30 | no | Available, OK (touches 09:00–10:30) |
| T8 | – | – | – | bookings identical before and after T1–T7 |

Extra edge cases X1–X9: empty start, empty duration, 1.5, −10, exactly 120, start = 08:00, 23:30 + 60, blocked + overlap, 13:00 + 60 (touches 14:00).

The same script, `e2e/run_shared_tests.py`, runs T1–T8 and X1–X9 through the UI of both solutions.
