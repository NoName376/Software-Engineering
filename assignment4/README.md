# Smart Campus – Room Availability Checker (Assignment #04)

Author: Bakhramov Abdulaziz (24B031692) · AI assistant: Claude Opus 5.5

A small Vite + vanilla JavaScript app. Version `initial/` is the Practice #09 result
(one room, B-204). Version `final/` adds a fictional catalog of five rooms, filtering by
capacity and equipment, room switching, and a refactored module structure.
No login, payments, live APIs or database. All data is fictional; the current time is fixed
to **Tue 10 Nov 2026, 09:00** (local time).

## Repository layout

```
initial/                 Practice #09 version (baseline)
  src/main.js            UI: page template, messages, event handlers
  src/domain/availability.js
  src/data/fixtures.js   NOW, ROOM, BOOKINGS
  tests/                 availability.test.js, ui.test.js (20 tests)
final/                   Assignment #04 version
  AGENTS.md              repository map + constraints given to the AI assistant
  src/main.js            controller (UI state, events, F5 refresh)
  src/data/rooms.js      NOW, EQUIPMENT, ROOMS (5 rooms, each with its own bookings)
  src/domain/availability.js   checkAvailability (unchanged) + checkRoomAvailability
  src/domain/filters.js  filterRooms, parseAttendees (F1, F2)
  src/ui/format.js       the only date formatting
  src/ui/messages.js     user-visible texts
  src/ui/view.js         HTML builders
  src/style.css
  tests/                 availability, room-availability, filters, ui (42 tests)
evidence/                actual test output, mutation checks, screenshots
diagrams/                before/after module diagrams (Graphviz sources + PNG)
Report_Assignment_04.docx  analysis, refactoring and quality report with AI evidence appendix
```

## Requirements

- Node.js 18 or newer (tested with Node 22.23)
- npm

## Setup, run and test

Each version is a separate npm project.

```bash
cd final            # or: cd initial
npm install
npm run dev         # open the printed http://localhost:5173 URL
npm test            # Vitest 2.1.8, jsdom environment
npm test -- --reporter=verbose   # one line per test
npm run build       # production build into dist/
```

## Results (actual runs)

| Version | Command | Result |
|---|---|---|
| initial | `npm test` | 2 files, **20 passed / 20** |
| final | `npm test` | 4 files, **42 passed / 42** |
| initial, final | `npm run build` | success, no warnings |

Full outputs: `evidence/initial_test_output.txt`, `evidence/final_test_output.txt`.
Mutation checks that show the new tests detect real faults: `evidence/mutation_checks.txt`.

## Fictional room catalog

| ID | Name | Capacity | Equipment | Blocked |
|---|---|---|---|---|
| B-204 | Study Room B-204 | 6 | Whiteboard, Display screen | no |
| A-101 | Seminar Room A-101 | 24 | Projector, Whiteboard, Video conferencing | no |
| C-310 | Computer Lab C-310 | 30 | Projector, Whiteboard, Computers | **yes** |
| D-015 | Quiet Pod D-015 | 2 | – | no |
| E-402 | Meeting Room E-402 | 10 | Whiteboard, Display screen, Video conferencing | no |

## Rules

- AC1 start must be before end and not in the past · AC2 at most 120 minutes ·
  AC3 blocked room is rejected · AC4 overlaps rejected, touching endpoints allowed ·
  AC5 data is never mutated · AC6 clear, responsive feedback (texts unchanged).
- F1 capacity >= attendees · F2 room has ALL selected equipment · F3 blocked room is never
  available · F4 clear empty state · F5 changing the room refreshes the result.

## Try it

1. Default view: all 5 rooms, B-204 selected. Check 10:30–11:30 → overlap with 10:00–11:00.
2. Click *Seminar Room A-101* → the result is re-checked: available (F5).
3. Attendees `7` + *Projector* → only A-101 and C-310 (F1, F2).
4. Select *Computer Lab C-310* → any slot: "Not available: this room is blocked." (F3).
5. Tick *Computers* + *Video conferencing* → empty state, check button disabled (F4).
