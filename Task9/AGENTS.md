# AGENTS.md – Smart Campus room availability checker

## Project
Smart Campus room availability checker for one study room (B-204) with fictional data.
User story: As a student, I want to check a room's availability so I can choose a valid booking time.
The app only decides "available / not available". It never creates or saves a booking.

## Structure
- `index.html` – page shell.
- `src/main.js` – UI only: reads the form, calls the rule function, shows the message.
- `src/domain/availability.js` – pure booking rules `checkAvailability(request, room, bookings, now)`.
- `src/data/fixtures.js` – fixed current time `NOW`, `ROOM`, `BOOKINGS` (deep-frozen).
- `src/style.css` – responsive styles (one column below 680 px).
- `tests/availability.test.js` – unit and regression tests for AC1–AC5.
- `tests/ui.test.js` – DOM tests (jsdom) for feedback texts and the blocked-room demo.

## Commands
- Install: `npm install`
- Run dev server / preview: `npm run dev`
- Run all tests: `npm test` (Vitest, jsdom environment)
- Production build: `npm run build`

## Constraints (acceptance criteria – must be preserved)
- AC1: reject start >= end and requests that start before `NOW`.
- AC2: reject durations longer than 120 minutes (exactly 120 is allowed).
- AC3: reject any request when the room is blocked.
- AC4: reject overlaps; bookings that only touch at an endpoint are allowed.
- AC5: never mutate booking or room fixtures.
- AC6: keep the existing, clear feedback on desktop and mobile widths.
- No backend, database, login, routing or booking creation.

## Engineering rules
- Prefer pure functions and the smallest change that solves a named problem.
- Use at most two design patterns, and only with a written justification.
- Do not add Singleton, Factory, Strategy or class hierarchies without a concrete need.
- Keep booking rules independent of the DOM and of the data format.
- Do not change user-visible texts, layout or fixture values unless asked.
- Do not add new dependencies.

## Verification
- Run `npm test` before and after every change; all tests must pass.
- Add focused regression tests for every rule you touch; never weaken or delete existing assertions.
- Check the page at desktop width and at a narrow mobile width (about 390 px).
- Report: changed files, rationale for each change, exact test command and its result.
