# Smart Campus Room Availability Checker

A small React + TypeScript app that checks whether a fictional campus room is free for a time interval.
It shows **Available** or **Unavailable** with the specific reason, and an optional, clearly labelled explanation.
It never creates, saves or deletes a booking. All rooms, bookings and names are fictional sample data.

## Quick start

Requirements: Node 22 (see `.nvmrc`; Node >= 20 works) and npm 10.

```bash
npm ci            # install exactly the versions in package-lock.json
npm run dev       # local development server
```

No environment variables, API keys or accounts are needed.

## Commands

| Command | What it does |
| --- | --- |
| `npm test` | Unit and regression tests (Vitest, Node environment) |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript strict type check |
| `npm run build` | Production build into `dist/` |
| `npm run check` | Lint, type check, tests and build in one step |
| `npm run preview` | Serve the production build locally |

## Two views

- **Single room (Practice #12)** – the default view. One fictional room (Athena 101), a fixed current time of 08:00, a start time, a duration of 1–120 minutes and a "Room status" switch. It returns `available`, a `reasonCode` and a message.
- **Campus view (5 rooms)** – the earlier checker with start and end times. Open it with the tab or with `#campus` in the URL.

## Tests

```bash
npm ci
npm test           # all unit and regression tests (Vitest)
npm run check      # lint + type check + tests + build; must pass before a pull request
```

A failing check blocks the pull request. Test results are printed in the terminal; nothing is uploaded.

## Team workflow (Practice #13)

- `main` holds only reviewed work. Never push to `main` directly.
- One issue per change: problem, steps to reproduce, acceptance criteria, owner, labels.
- One branch per issue (`fix/...`, `test/...`), commits reference the issue (`#1`).
- A pull request links its issues, shows test evidence and needs approval from another person (no self-approval) and a green `npm run check` before merge.
- AI review findings are only accepted after they are reproduced with a test or a command.

## Practice #12: code-based vs low-code

- Shared requirements and tests: `docs/practice-12-contract.md`
- Low-code version (Node-RED + Dashboard 2.0): `lowcode-node-red/` (see its README)
- One UI test script for both: `e2e/run_shared_tests.py` (results in `e2e/results-*.json`)

## How it works

- `src/lib/availability.ts` – pure booking rules (AC1–AC4); the only place that decides availability.
- `src/lib/booking.ts` – entry points used by the UI (`evaluateRequest`, `checkAndSnapshot`).
- `src/lib/data.ts` – five fictional rooms and their bookings.
- `src/lib/contract/` – Practice #12 contract: validation, decision and the shared tests T1–T8.
- `src/lib/explain/` – optional explanation feature: input/output contract, mock LLM adapter, timeout and fallback.
- `src/hooks/` – React state; `src/components/` – UI only.

Times are minutes from 00:00; there are no time zones.

## Rules (acceptance criteria)

1. Start and end are required, start must be before end, and start must be strictly after the current time.
2. A booking can be at most 120 minutes long (exactly 120 is allowed).
3. A blocked room can never be booked.
4. A request may not overlap an existing booking of the same room; touching endpoints are allowed.
5. Sample data is never modified.
6. Every "Unavailable" result names the specific reason.

## Explain availability

After a check, **Explain availability** shows a short explanation of the result.
The explanation only describes the decision; it cannot change it.
In this version the explanation comes from a **mock adapter** (no network, no API key).
The "Demo: mock mode" selector simulates a timeout, an API error, a missing key and invalid model output; in each case a rule-based summary is shown instead.
A real model would need a server-side function with the key in an environment variable; that is not part of this project.

## Limitations

- Fictional data only, no login, no database, no real bookings.
- The UI is checked with screenshots; the automated tests cover the rules and the explanation logic, not React rendering.
- `@supabase/supabase-js` is listed in package.json by the Bolt template but is not used (see the risk register).

## For AI coding agents

Read `AGENTS.md` first: it lists safe commands, forbidden actions and the review gate.
