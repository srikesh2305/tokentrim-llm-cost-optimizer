# Retro (draft — finalise before submission; 150–400 words per answer)

## 1. Decision reversed
TODO with real example from the week. Day-1 candidate: initially considered modelling
Anthropic cache-write premiums and long-context surcharges; reversed to steady-state
cache-read pricing with explicit notes, because workload inputs can't support that
precision and false precision destroys trust. Confirm/expand after deployment feedback.

## 2. Hardest bug
TODO — record the real one when it happens (suspected / tried / worked). Do not invent.

## 3. Intake prompt evolution
TODO after live-key testing: include one input that broke an early version and the fix.
Day-1 design already guards hallucinated model ids via allowlist + zod enum (tested).

## 4. AI coding tools
Built with Muse (AI assistant) for scaffolding, engine, tests and docs drafting;
human direction on product decisions, pricing verification and submission. Not trusted
blindly for: prices (checked against sources), model quality claims (documented as
judgment), customer conversations (template only — must be real), and final numbers
(tests + build run locally). TODO: add one concrete time it was wrong and caught.

## 5. Self-rating (1–10, one sentence each)
Discipline: TODO. Code quality: TODO. Design sense: TODO. Problem-solving: TODO.
Product judgment: TODO. Fill honestly at submission with reasoning.
