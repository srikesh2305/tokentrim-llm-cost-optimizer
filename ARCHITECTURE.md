# Architecture

## Stack choice
Next.js (App Router) + TypeScript + Tailwind CSS. One deployable unit gives SSR share
pages, serverless API routes (secrets stay server-side), `next/og` dynamic images, and
file-based routing for `/r/[id]` — exactly the surfaces this product needs, with no
separate backend to operate. TypeScript because the cost engine's correctness depends on
typed model/workload shapes; Tailwind for fast, accessible, responsive UI without a
component-library payload (Lighthouse).

## System diagram
```mermaid
flowchart LR
  U[Visitor] --> P[Next.js page /]
  P -->|plain English| I[/api/intake/]
  I -->|OpenAI-compatible, zod-validated| LLM[(LLM API)]
  P --> E[Deterministic cost engine<br/>src/lib/engine.ts]
  P -->|save/share| R[/api/reports/]
  P -->|email after results| L[/api/leads/]
  R --> S[(Supabase or local JSON)]
  L --> S
  L --> M[Resend email or log]
  S --> V[/r/id public report + OG image/]
```

## Data flow
Plain-English text → `/api/intake` (rate limit, 2,000-char cap, daily cap, 15s timeout) →
LLM JSON → zod schema validation → user reviews/edits inferred fields → deterministic
engine computes current vs optimised cost → results → optional lead capture → report
persisted → public `/r/[id]` (email/company stripped, recomputed server-side).

## Keeping LLM cost/latency bounded
Small model by default, `max_tokens=1200`, temperature 0, 10 req/min/IP, hard daily cap
(`INTAKE_DAILY_CAP`, default 200 calls ≈ well under $5/day at small-model prices).
Cap hit / failure / invalid JSON → manual form with a clear message. The tool fully works
with AI off; cost math never touches the LLM.

## Storage
Supabase via PostgREST when `SUPABASE_URL`+`SUPABASE_SERVICE_ROLE_KEY` are set:
```sql
create table reports (id text primary key, created_at timestamptz default now(), lines jsonb, summary jsonb);
create table leads (id text primary key, created_at timestamptz default now(), email text,
  company text, role text, spend_band text, report_id text, intent text);
```
Fallback: local JSON file (`.data/store.json`, `/tmp` on read-only filesystems) — fine for
local dev/demo, ephemeral on serverless; documented honestly rather than hidden.

## Decisions (5 trade-offs)
1. **Deterministic engine, LLM only for parsing.** Trust requires reproducible math;
   parsing is where LLMs help. Cost: users must review inferred fields — mitigated by marking them.
2. **Sequential lever accounting.** Downgrade→caching→batch→routing→Meterline prevents
   double-counting but slightly understates combined effects vs a full optimiser. Honest > maximal.
3. **Quality tiers as 1–3 scores per task** instead of raw benchmark numbers in code.
   Explainable and testable; loses granularity (see MODEL_TIERS.md for sources/judgment calls).
4. **Storage abstraction with file fallback** over mandating Supabase. Zero-key demo works;
   production durability needs the env vars — a deliberate onboarding trade-off.
5. **In-memory rate limiting** over Redis. Correct for one instance and free; at scale it
   must move to Upstash/Redis (below). Abuse ceiling is still bounded by the daily cap.

## At 10,000 reports/day
Move rate-limit/cap counters to Redis; reports to Postgres with an index + CDN-cache
`/r/[id]` and OG images (immutable once created); queue lead emails; add price-table
versioning so old reports keep the prices they were computed with; per-IP + Turnstile on
intake; structured logging/alerts on cap hits and LLM error rate.
