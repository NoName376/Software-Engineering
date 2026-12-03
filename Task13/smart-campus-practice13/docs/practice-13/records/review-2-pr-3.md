# Review 2 of PR #3 – reviewer role (no teammate available)

**Reviewer:** Claude (model Claude Opus 5.5) in the reviewer role, as allowed by the instructor when a student has no teammate.
It is a second, separate pass after the three-role AI review (ai-review.md). The author does not approve their own PR.
**Reviewed:** `git diff main...df7f55f` (7 files) against Issues #1, #2 and the review checklist in human-review-checklist.md.
**Mode:** read-only; claims checked with scratch tests and Node-RED's own JSONata engine (`tools/jsonata_probe.js`).

## Round 1 – head df7f55f – decision: REQUEST CHANGES

| ID | File:line | Comment | Evidence | Type |
| --- | --- | --- | --- | --- |
| R1 | validation.ts:29–35, build_flow.py:110 | "Duration is too long, but a booking can be at most 120 minutes." – "but" does not fit after "too long"; the sentence contradicts itself for a student. Use "Duration is too long: a booking can be …". | Probe output for 99999999999999999999 in both versions | Must fix (readability, AC6) |
| R2 | duration-feedback.test.ts, e2e/run_shared_tests.py | The switch between "N minutes" and "too long" is at Number.MAX_SAFE_INTEGER, but no test checks that boundary. The low-code uses a literal 9007199254740991, so the two versions could drift apart unnoticed. | grep finds no test with 9007199254740991; probes show both versions agree today | Must fix (tests) |
| R3 | duration-feedback.test.ts:5–8, :50 | The header lists D01–D08 only, and D09 is placed before D08. | sed / grep of the file | Nit |
| Q1 | build_flow.py, flows.json | Question: why is the low-code change in this PR? | – | Question |
| Q2 | validation.ts | Question: can the message ever say "1 minutes"? | – | Question |

## Author responses (commit 51d29aa)
- R1: fixed in both versions: "Duration is too long: a booking can be at most 120 minutes. Choose 120 minutes or less."
- R2: added unit test D10 (9007199254740991 shown exactly, 9007199254740992 → "too long") and UI case X11 for both versions. D09 and D10 failed with the old code and pass now.
- R3: D09 moved after D08; header and AGENTS.md list D01–D10.
- Q1: the Practice #12 contract requires the same message in both versions; without it the shared UI test T5 fails (Task 4). No other low-code node changed (35 nodes).
- Q2: no – this branch runs only for durations above 120, so the number is always ≥ 121.

## Round 2 – head 51d29aa – decision: APPROVE
- Unit tests 81/81, lint, type check and build pass (`npm run check`).
- UI tests: code-based 8/8 + 12/12, low-code 8/8 + 12/12 (T5, X10, X11 included).
- JSONata probe: the low-code text equals the code-based text for 121, 9007199254740991 and 9007199254740992.
- Rule and data files unchanged; no secrets or dependency changes.
Approved for merge into main with a merge commit.
