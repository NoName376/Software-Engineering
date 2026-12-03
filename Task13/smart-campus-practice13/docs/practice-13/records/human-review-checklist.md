> Used as the checklist for review 2 (review-2-pr-3.md): no teammate was available, so the instructor allowed an AI reviewer.

# Human code review – PR #3 (for the teammate)

Reviewer: ______________________ (ID ____________)   Date: __________
Read the diff (Files changed) and Issues #1 and #2 before answering. Write every comment in the PR on GitHub.

| Area | Question | Comment / answer |
| --- | --- | --- |
| Correctness | Does 121 minutes give `DURATION_TOO_LONG` with the text from Issue #1? Do 0 and 120 behave as before? | |
| Tests | Do D01–D09 fail without the fix and pass with it? Is any case from Issue #2 missing? | |
| Security | Can user text reach the message? (Only whole numbers pass `INT_RE`.) Any secrets or new dependencies? | |
| Readability | Is "Duration is too long, …" for huge values clear to a student? Is the comment in validation.ts enough? | |
| Scope | Is the low-code / e2e change justified by the shared contract, or should it be a separate PR? | |
| Accessibility (A1) | With a screen reader, is the new message announced after "Check availability"? | |

At least **two substantive comments** are required. Suggested questions:
1. "Why does the low-code change belong in this PR and not in a separate issue?"
2. "Would 'Choose 120 minutes or less' be clearer as 'Choose a duration from 1 to 120 minutes'?"

Decision (tick one, with a reason): ☐ Approve ☐ Request changes ☐ Reject
Reason: ______________________________________________
