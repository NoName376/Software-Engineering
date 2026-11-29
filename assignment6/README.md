# Student Event Organizer – "Register for an event"

Assignment #06: one feature built twice. This README covers the code-based version (TypeScript + Vite). The low-code version (Node-RED) is in `lowcode-node-red/`.

The feature: a student enters a student ID and a name and chooses an event. The app either registers the student and shows the seats left, or rejects the request with one clear reason.
Data are fictional (`shared/events.json`) and the current time is simulated (2026-12-01 12:00). Registrations stay in memory; **Reset demo data** restores the start.
The full contract and the shared test cases are in `docs/feature-contract.md` and `shared/test-cases.json`.

## Build and run

Requirements: Node 22 (`.nvmrc`; Node >= 20 works) and npm 10.

```bash
npm ci
npm run dev        # http://localhost:5173
npm run check      # lint (incl. security rules) + tests + type check + build
npm run build      # static files in dist/ (base './', so they work from any folder or GitHub Pages)
npm run preview    # serve dist/ at http://localhost:4173
```

## Structure

| Layer | File | Responsibility |
| --- | --- | --- |
| Data check on load | `src/data.ts` | `parseEventData()` rejects broken data (formats, capacity, unknown fields); the page then shows an error and disables the form (AC5) |
| Input validation | `src/validation.ts` | student ID and name rules (AC1); reads no event data |
| Core logic | `src/registry.ts` | duplicate, capacity, deadline, cancelled, unknown event (AC2–AC5); pure functions that return a new state |
| User-facing output | `src/view.ts` | renders results and the events table with `textContent` only (AC6) |
| Wiring | `src/main.ts`, `index.html`, `src/style.css` | form events, Reset demo data, layout |
| Tests | `tests/*.test.ts` | shared cases T01–T14 + unit tests (`registry`), data checks D01–D05 (`data`), DOM tests with happy-dom (`ui`) – 27 tests |
| UI tests (both versions) | `e2e/run_shared_tests.py` | the same 14 cases through the browser (Playwright) |

## Security notes

- User input is checked by `validation.ts` and written to the page only with `textContent`. ESLint (with `eslint-plugin-security`) forbids innerHTML-type sinks, `eval` and inline event handlers.
- The production build adds a strict Content-Security-Policy `<meta>` tag (`vite.config.ts`).
- There is no backend, no storage and there are no secrets. `npm audit --omit=dev` finds 0 issues, because the shipped page has no runtime dependencies.
