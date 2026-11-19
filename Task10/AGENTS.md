# AGENTS.md – Smart Campus Room Availability Checker

## Project
React + TypeScript app (Vite, Tailwind, Bolt.new template) that decides whether a fictional campus room is free for a time interval.
User story: As a student, I want to check a room's availability so I can choose a valid booking time.
The app only shows "Available / Unavailable" with reasons. It never creates, saves or deletes a booking.
All data is fictional sample data. Times are minutes from 00:00 (0–1440); there are no Date objects or time zones.
Known scope gap: the app shows 5 sample rooms and an editable "current time", while the course scope is one room with a fixed current time. Do not add rooms or features; reducing the scope needs human approval.

## Structure
- `index.html` – page shell.
- `src/main.tsx` – React entry point.
- `src/App.tsx` – page layout only.
- `src/components/FormControls.tsx` – room cards and time fields.
- `src/components/ResultPanel.tsx` – available / unavailable feedback with the list of reasons.
- `src/components/Timeline.tsx` – schedule bar for the selected room.
- `src/hooks/useAvailabilityForm.ts` – form state; calls `evaluateRequest`.
- `src/lib/availability.ts` – pure rules: `checkAvailability`, `validateInterval`, `validateDuration`, `intervalsOverlap`, time helpers.
- `src/lib/booking.ts` – `canBook` (true/false) and `evaluateRequest` (decision with reasons).
- `src/lib/data.ts` – fictional `SAMPLE_ROOMS` and `SAMPLE_BOOKINGS`.
- `src/lib/types.ts` – shared types.
- `src/lib/booking.test.ts` – unit tests T01–T17 for the rules.
- `src/lib/feedback.test.ts` – regression tests for the feedback reasons.
- `tests/agents-md.test.ts` – checks that this file matches the repository.

## Safe commands
- Install: `npm ci` (uses package-lock.json; do not change versions)
- Tests: `npm test` (Vitest, Node environment)
- Lint: `npm run lint`
- Type check: `npm run typecheck`
- Build: `npm run build`
- Local preview only: `npm run dev`

## Acceptance criteria (must be preserved)
- AC1: reject missing times, start >= end, and a start that is not strictly after the current time.
- AC2: reject durations longer than 120 minutes; exactly 120 is allowed.
- AC3: reject any request for a blocked room.
- AC4: reject overlaps with the room's bookings; intervals that only touch at an endpoint are allowed.
- AC5: never mutate `SAMPLE_ROOMS`, `SAMPLE_BOOKINGS` or the `bookings` argument.
- AC6: show clear feedback with the specific reason, at desktop width and at about 390 px.

## Forbidden actions
- No backend, database, login, routing or booking creation. Do not import `@supabase/supabase-js`.
- No secrets, API keys, `.env` files with real values or real personal data.
- No deployment, publishing or calls to external services. No git push or merge.
- Do not add dependencies, upgrade major versions or run `npm audit fix --force` without approval.
- Do not delete, skip or weaken existing tests.
- `.bolt/prompt` asks for "fully featured" production designs. For this project AGENTS.md takes precedence: make the smallest change that solves a named problem, and do not change texts, layout or sample data unless asked.

## Review gate
- Work in a separate branch or Bolt checkpoint.
- Before proposing acceptance, run `npm test`, `npm run lint`, `npm run typecheck` and `npm run build`.
- Report the exact commands and their real output, the changed files with a reason for each, and updates to the risk register.
- Never claim that a command ran or a test passed unless its output is shown.
- Wait for human approval before changing AGENTS.md, merging or publishing.
