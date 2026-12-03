# AGENTS.md – Smart Campus Room Availability Checker

## Purpose
React + TypeScript app (Vite, Tailwind, Bolt.new template) that decides whether a fictional campus room is free for a time interval.
User story: As a student, I want to check a room's availability so I can choose a valid booking time.
The app only shows "Available / Unavailable" with reasons and an optional explanation. It never creates, saves or deletes a booking.
All data is fictional sample data. Times are minutes from 00:00 (0–1440); there are no Date objects or time zones.
Known scope gap: the app shows 5 sample rooms and an editable "current time", while the course scope is one room with a fixed current time. Do not add rooms or features; reducing the scope needs human approval.

## Architecture
Dependencies point in one direction only: `components` -> `hooks` -> `lib/booking` -> `lib/availability` -> `lib/types`.
- `src/lib/**` is pure TypeScript: no React, no DOM, no network, no `Date.now()`. All rules live here and are unit-tested.
- `src/hooks/**` holds React state and calls `src/lib`; it never re-implements a rule.
- `src/components/**` only renders props and calls handlers.
- The rule engine is the only source of the availability decision. The explanation feature (`src/lib/explain/**`) receives a finished result and may only describe it.

## Structure
- `README.md` – human overview, setup and commands.
- `index.html` – page shell.
- `src/main.tsx` – React entry point.
- `src/Root.tsx` – switches between the single-room view (Practice #12) and the campus view; no router.
- `src/App.tsx` – page layout only.
- `src/components/ContractChecker.tsx` – Practice #12 single-room checker (start time, duration, blocked flag).
- `src/hooks/useContractChecker.ts` – state of the single-room checker; clears the result on any edit.
- `src/components/FormControls.tsx` – room cards and time fields.
- `src/components/ResultPanel.tsx` – available / unavailable feedback with the list of reasons.
- `src/components/Timeline.tsx` – schedule bar for the selected room.
- `src/components/ExplanationPanel.tsx` – "Explain availability" button and labelled explanation.
- `src/hooks/useAvailabilityForm.ts` – form state; calls `checkAndSnapshot`; hides a result when inputs changed (`isSameRequest`).
- `src/hooks/useExplanation.ts` – explanation state; ignores outdated responses.
- `src/lib/availability.ts` – pure rules: `checkAvailability`, `checkAvailabilityDetailed`, `validateInterval`, `validateDuration`, `intervalsOverlap`, time helpers.
- `src/lib/booking.ts` – `canBook`, `evaluateRequest`, `evaluateRequestDetailed`, `checkAndSnapshot`, `isSameRequest`.
- `src/lib/contract/contract.ts` – Practice #12 contract: room, fixed time 08:00, frozen bookings, input/output types.
- `src/lib/contract/validation.ts` – input validation (AC1, AC2, AC6); reads no booking data.
- `src/lib/contract/decide.ts` – validation -> existing rule engine -> message (AC3–AC5).
- `src/lib/contract/contract.test.ts` – shared tests T1–T8 and C01–C04.
- `src/lib/contract/duration-feedback.test.ts` – Practice #13 regression tests D01–D10 for the duration limit (Issues #1, #2).
- `src/lib/data.ts` – fictional `SAMPLE_ROOMS` and `SAMPLE_BOOKINGS`.
- `src/lib/types.ts` – shared types, including `ReasonCode`.
- `src/lib/explain/reasons.ts` – single catalog of reason codes: student summary and model meaning.
- `src/lib/explain/contract.ts` – explanation input/output contract, validation and deterministic fallback.
- `src/lib/explain/prompt.ts` – system prompt for a future server-side LLM adapter.
- `src/lib/explain/mockAdapter.ts` – mock LLM adapter (no network, no key) with demo failure modes.
- `src/lib/explain/explainService.ts` – validate -> adapter with timeout -> validate output -> fallback.
- `src/lib/booking.test.ts` – unit tests T01–T17 for the rules.
- `src/lib/feedback.test.ts` – regression tests F01–F07 for the feedback reasons.
- `src/lib/explain/explain.test.ts` – feature tests E01–E11.
- `src/lib/explain/reasons.test.ts` – consistency tests M01–M03 for the reason catalog.
- `src/lib/explain/review-validator.test.ts` – regression tests R01–R03.
- `src/lib/explain/review-state.test.ts` – regression tests R04–R05.
- `src/lib/current-time.test.ts` – regression tests X01–X03 (risk AI-6, empty current time).
- `src/lib/stale-result.test.ts` – regression tests Y01–Y03 (risk H-1, stale result).
- `docs/practice-12-contract.md` – shared requirement sheet for both Practice #12 solutions.
- `lowcode-node-red/flows.json` – low-code solution (Node-RED); edit only through the Node-RED editor or `build_flow.py`.
- `e2e/run_shared_tests.py` – the same UI tests T1–T8 for both solutions (Playwright, Python).
- `tests/agents-md.test.ts` – checks that this file matches the repository.

## Setup
- Node 22 (see `.nvmrc`; `engines` in package.json requires Node >= 20). npm 10.
- Install: `npm ci` (uses package-lock.json; never `npm install <pkg>` without approval).
- No environment variables or API keys are needed. Do not create `.env` files.

## Safe commands (allowed without asking)
- Install: `npm ci`
- Tests: `npm test` (Vitest, Node environment, about 2 s)
- Lint: `npm run lint`
- Type check: `npm run typecheck`
- Build: `npm run build` (writes only `dist/`, which is git-ignored)
- All gates in one step: `npm run check` (lint, type check, tests, build)
- Read-only dependency report: `npm audit --omit=dev`, `npm ls <package>`
- Local preview only: `npm run dev`, `npm run preview`
- Read-only git: `git status`, `git diff`, `git log`

## Coding conventions
- TypeScript strict mode; no `any`, no `@ts-ignore`, no `eslint-disable` without a written reason.
- Named exports; import from `src` through the `@/` alias.
- Rules are pure functions that return new objects and never mutate their arguments.
- User-visible texts in English; keep existing texts unless the task names them.
- Tailwind utility classes only; no new CSS files or UI libraries.
- Keep changes small: one named problem per change, no drive-by refactors.

## Test expectations
- Every behaviour change needs a test in the module's `*.test.ts` file, with an ID (T, F, E, R or M prefix) in the test name.
- For a bug: write the failing regression test first, show it fail, then fix.
- The number of tests must not go down, and existing assertions must not be weakened or skipped.
- Tests must be deterministic: no network, no real timers longer than 100 ms, no dependence on the current date.

## Acceptance criteria (must be preserved)
- AC1: reject missing times, start >= end, and a start that is not strictly after the current time.
- AC2: reject durations longer than 120 minutes; exactly 120 is allowed.
- AC3: reject any request for a blocked room.
- AC4: reject overlaps with the room's bookings; intervals that only touch at an endpoint are allowed.
- AC5: never mutate `SAMPLE_ROOMS`, `SAMPLE_BOOKINGS` or the `bookings` argument.
- AC6: show clear feedback with the specific reason, at desktop width and at about 390 px.

## Explain availability (LLM feature)
- The rule engine decides availability. The LLM only explains a finished result and must never decide, change or override it.
- The adapter receives only `{ roomLabel, start, end, isAvailable, reasonCode }`; never booking names or other personal data.
- Validate input before and output after every model call; on any failure show the deterministic fallback.
- Only the mock adapter runs in the browser. A real adapter needs a server-side function with the key in an environment variable, which requires human approval (see Forbidden actions).

## Ask first (needs human approval)
- Adding, removing or upgrading any dependency, or changing package-lock.json.
- Changing AGENTS.md, README.md acceptance criteria, sample data, user-visible texts or the layout.
- Changing a test's expected value.

## Forbidden actions
- No backend, database, login, routing or booking creation. Do not import `@supabase/supabase-js`.
- No secrets, API keys, `.env` files with real values or real personal data, in code, tests, logs or prompts.
- No deployment, publishing, Bolt "Publish" or calls to external services. No `git push`, merge or tag on `main`.
- No destructive commands: `rm -rf` outside `dist/`, `git reset --hard`, `git clean -fdx`, `git push --force`, history rewrites.
- No unreviewed dependency changes: `npm install <pkg>`, `npm update`, `npm audit fix` or `npm audit fix --force`.
- Do not delete, skip or weaken existing tests.
- `.bolt/prompt` asks for "fully featured" production designs. For this project AGENTS.md takes precedence: make the smallest change that solves a named problem, and do not change texts, layout or sample data unless asked.

## Review gate
- Work in a separate branch, git worktree or Bolt checkpoint; never on `main`.
- Before proposing acceptance, run `npm run check` (or `npm test`, `npm run lint`, `npm run typecheck` and `npm run build`) and `npm audit --omit=dev`.
- Report the exact commands and their real output, the changed files with a reason for each, and updates to the risk register.
- Never claim that a command ran or a test passed unless its output is shown.
- Wait for human approval before changing AGENTS.md, merging or publishing.
