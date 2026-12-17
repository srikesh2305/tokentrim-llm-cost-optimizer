# Prompts

## Intake system prompt (exact, from `src/lib/prompt.ts`)
The prompt instructs the model to output only JSON matching the workload schema, restricts
`modelId` to the 18 known ids, gives token-estimation defaults per task type, maps phrases
like "long system prompt" to repeated-prefix %, "nightly job" to batchable %, marks every
estimated field in `inferredFields`, and lists assumptions in plain English. Full text is in
`src/lib/prompt.ts` (`INTAKE_SYSTEM_PROMPT`) and reproduced in the repo so reviewers can
diff prompt vs code. Temperature 0, `response_format: json_object`, max 1,200 output tokens.

## Output schema
zod schema in `src/lib/schema.ts`: 1–8 lines; enums for model/task/quality; bounded
numbers (requests ≤1e9, tokens ≤2M, percentages 0–100); `inferredFields` + `assumptions`.
Anything failing validation → manual-form fallback, never a guessed calculation.

## Why written this way
The failure mode that matters is a confident wrong number. So the prompt forces the model
to (a) only use known model ids, (b) label inferences, (c) state assumptions, and the UI
shows all three for editing before results are trusted. Estimation defaults are in the
prompt (not hidden in code) so behaviour is auditable.

## What didn't work / to test in coming days
Free-form JSON without the id allowlist risks hallucinated model names (guarded by zod
enum + tests). TODO Day 2+: run 10 real descriptions through a live key, log failures here
with the input that broke it and the prompt fix — do not invent results before running them.
