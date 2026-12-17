# Tests

Run: `npm test` (vitest). CI: `.github/workflows/ci.yml` runs lint + typecheck + tests
on every push/PR to main.

| File | Covers |
|---|---|
| `tests/engine.test.ts` (9 tests) | Current-cost math; downgrade; frontier floor respected; **no double-counting (lever savings sum to total)**; caching zero/growth with prefix; batch only on batchable share; Meterline exactly 20% of remainder; report aggregation/annualising; top-3 options sorted |
| `tests/intake.test.ts` (6 tests) | Valid intake accepted; JSON extracted from fences/prose; unknown model id rejected; out-of-range % and negative volumes rejected; non-JSON rejected; lead email validation |

Total: 15 tests (brief minimum 8: ≥5 engine incl. no-double-count, ≥2 intake validation).
TODO before submission: add API route tests (rate limit, no-key fallback) if time allows.
