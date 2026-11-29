# Feature contract – Student Event Organizer: "Register for an event"

Applies to both implementations: code-based (`src/`) and low-code (`lowcode-node-red/flows.json`).
Data: `shared/events.json` (fictional). Test cases: `shared/test-cases.json` (fixed before either implementation was built).

## User, problem, feature, scope
- **User:** a student at a fictional university who wants to join a club or career event.
- **Problem:** popular events fill up, registrations arrive twice, and students try to join events that are closed or cancelled, so organisers fix lists by hand.
- **Feature:** a registration form (student ID, name, event). It either registers the student and shows the seats left, or rejects the request with one clear reason.
- **Scope:** 4 fictional events; the current time is simulated as 2026-12-01 12:00. Registrations are kept in memory and can be reset. No login, payment, e-mail, real student records or production database.

## Inputs
| Input | Rule |
| --- | --- |
| studentId | trimmed; `S` followed by exactly 4 digits (`^S\d{4}$`, upper-case S) |
| name | trimmed; 2–40 characters; first character a letter; then letters, spaces, `-` or `'` only |
| eventId | one of E1–E4 from the list |

## Outputs
| Output | Values |
| --- | --- |
| status | `REGISTERED` or `REJECTED` |
| reasonCode | REGISTERED, INVALID_STUDENT_ID, INVALID_NAME, UNKNOWN_EVENT, EVENT_CANCELLED, REGISTRATION_CLOSED, DUPLICATE, EVENT_FULL |
| message | exact text below, identical in both implementations |
| seatsLeft | capacity − registered for the chosen event (empty when the event is unknown) |

## Order of checks and messages
1. INVALID_STUDENT_ID – "Student ID must be S followed by 4 digits, e.g. S1234."
2. INVALID_NAME – "Name must be 2–40 letters (spaces, - and ' allowed)."
3. UNKNOWN_EVENT – "Please choose an event from the list."
4. EVENT_CANCELLED – "Registration failed: {title} is cancelled."
5. REGISTRATION_CLOSED (now >= deadline) – "Registration failed: the deadline for {title} has passed."
6. DUPLICATE (same studentId already registered for this event) – "{studentId} is already registered for {title}."
7. EVENT_FULL – "Registration failed: {title} is full."
8. REGISTERED – "Registered: {name} ({studentId}) for {title}. Seats left: {seatsLeft}."

## Acceptance criteria
- **AC1 Valid input only:** an invalid student ID or name is rejected with INVALID_STUDENT_ID / INVALID_NAME; nothing is stored.
- **AC2 No duplicates:** repeating the same registration returns DUPLICATE; the seat count does not change.
- **AC3 Capacity:** registrations never exceed capacity; the last seat can be taken (seats left 0); the next request returns EVENT_FULL.
- **AC4 Closed events:** a cancelled event or a passed deadline is rejected with EVENT_CANCELLED / REGISTRATION_CLOSED.
- **AC5 Failure handling:** a missing or unknown event returns UNKNOWN_EVENT; any rejected request leaves all registrations unchanged; "Reset demo data" restores the starting data. (Added after the review: if the event data are broken, the page shows an error and disables registration instead of crashing.)
- **AC6 Safe, clear output:** every result shows status, reason code, message and seats left; user text is shown as plain text, never executed as HTML.

## Example data (shared/events.json, now = 2026-12-01 12:00)
| ID | Title | Capacity | Deadline | Status | Registered at start |
| --- | --- | --- | --- | --- | --- |
| E1 | Intro to Git Workshop | 3 | 2026-12-05 18:00 | open | 0 |
| E2 | Robotics Club Demo | 2 | 2026-12-03 12:00 | open | 1 (S2001) |
| E3 | Career Talk | 50 | 2026-12-10 17:00 | cancelled | 0 |
| E4 | Hackathon Info Session | 30 | 2026-11-30 18:00 | open (deadline passed) | 0 |

## Test cases (run in order; Reset demo data before T01 and T14)
See `shared/test-cases.json`. T01–T14 cover normal behaviour, boundary values (last seat, capacity + 1, 40/41-character names), invalid input, repeated operations (T02 duplicate, T14 after reset) and error feedback (T10–T12).
