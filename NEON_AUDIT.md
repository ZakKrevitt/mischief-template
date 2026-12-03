# Neon audit fixes, 2 December 2026

These fixes preserve the committed demo media and existing saved outputs. No paid provider calls were made during verification.

| Finding | Frequency (1–10) | Impact (1–10) | Score | Finding addressed |
| --- | --- | --- | --- | --- |
| 96 | 3 | 7 | 21 | Failed probe cases serialize the full VideoJob (including signed URLs) to media/probe/results.json. |
| 97 | 7 | 4 | 28 | probe.ts submits all 13 test cases (7 paid clips) concurrently via Promise.all instead of capping concurrency at 3. |

Verification: 32 offline tests passed; TypeScript typecheck passed. Tests use local fixtures or mocked provider responses. Existing demo artifacts are unchanged.
