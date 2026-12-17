# TokenTrim — cut your LLM bill

A free LLM cost optimizer by **Meterline** (fictional, built for the Credex Round 1 assignment).
Describe your LLM workload in plain English or fill the form; TokenTrim shows current spend,
cheaper models that meet your quality bar, and savings from prompt caching, batch pricing,
routing easy requests to small models, and Meterline committed capacity (flat 20% off list).
Results get a shareable public URL with a dynamic OG image. No login; email is asked only
after results. Target user: engineers/founders whose LLM bill grew faster than their usage.

**Live URL:** _TODO after deployment (Day 2)_ · **Repo:** _TODO after GitHub push_

## Quick start
```bash
npm install
cp .env.example .env.local   # all keys optional; app works with none
npm run dev                  # http://localhost:3000
npm test && npm run typecheck && npm run lint && npm run build
```
## Deploy (Vercel)
Import the repo in Vercel, framework preset Next.js, add env vars below, deploy.
Create Supabase tables (SQL in ARCHITECTURE.md) if you want durable leads/reports;
otherwise the local-JSON fallback works locally but is ephemeral on serverless.

## Environment variables
| Var | Purpose | Required? |
|---|---|---|
| `OPENAI_API_KEY` or `GROQ_API_KEY` | Plain-English intake LLM | Optional (manual form fallback) |
| `LLM_BASE_URL`, `LLM_MODEL` | OpenAI-compatible endpoint/model override | Optional |
| `INTAKE_DAILY_CAP` | Hard daily intake calls (default 200, ≪$5/day) | Optional |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Durable leads/reports storage | Optional (file fallback) |
| `RESEND_API_KEY`, `LEAD_FROM_EMAIL` | Report email | Optional (log fallback) |
| `NEXT_PUBLIC_SITE_URL` | Absolute links in email/OG | Recommended in prod |

## How it works
Deterministic cost engine (`src/lib/engine.ts`) — the LLM is used only to parse the
plain-English description into a zod-validated schema. Levers apply in order
downgrade → caching → batch → routing → Meterline so savings are never double-counted.
Prices: PRICING_SOURCES.md · Tiers: MODEL_TIERS.md · Prompt: PROMPTS.md · Tests: TESTS.md.
