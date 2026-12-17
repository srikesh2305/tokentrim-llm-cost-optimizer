# Pricing Sources

All prices USD per 1M tokens, checked **2026-12-17** against official pricing pages
(via search-indexed copies of those pages where direct fetch was unavailable; re-verify
on the official URL before submission). Batch = 50% off where listed. Cache = cache-read
price; Anthropic cache-write premiums and long-context surcharges are noted, not modelled
(steady-state assumption, stated in UI/docs).

## OpenAI — https://openai.com/api/pricing/ — checked 2026-12-17
- GPT-6.2 Sol: input $2 / output $10 / cache read $0.10
- GPT-6.1 Terra: input $1 / output $5 / cache read $0.05
- GPT-6 Luna: input $0.10 / output $0.50 / cache read $0.01
(GPT-5 family retired 2026-12-11 per OpenAI deprecations; replacements above.)

## Anthropic — https://claude.com/pricing — checked 2026-12-17
- Claude Fable 5.2: input $8 / output $40 / cache read $0.20
- Claude Sonnet 5.5: input $2 / output $10 / cache read $0.10
- Claude Haiku 5.5: input $0.10 / output $0.50 / cache read $0.01 (prompts ≤100K; $0.50/$2.50 above)

## Google — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Gemini 3.1 Pro: input $2 / output $12 / cache read $0.20 (≤200K prompts)
- Gemini 3.8 Flash: input $0.75 / output $3.75 / cache read $0.075 (intro rate thru Dec 2026)
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50 / cache read $0.03

## Mistral — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Mistral Large 4: input $0.70 / output $2.10 / cache read $0.07
- Mistral Small 4: input $0.15 / output $0.60 / cache read $0.015
- Ministral 3 3B: input $0.10 / output $0.10 / cache read $0.01

## DeepSeek — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
- DeepSeek V4 Pro (peak): input $1.32 / output $3.96 / cache hit $0.044
- DeepSeek Flash (peak): input $0.30 / output $1.20 / cache hit $0.006
- DeepSeek Flash (off-peak): input $0.15 / output $0.60 / cache hit $0.003
DeepSeek lists two models with peak/off-peak clocks; no batch API modelled (discount 0).

## Groq (Llama, open-weight) — https://groq.com/pricing — checked 2026-12-17
- Llama 3.3 70B Versatile: input $0.59 / output $0.79 / cache read $0.295
- Llama 4 Scout 17B: input $0.11 / output $0.34 / cache read $0.055
- Llama 3.1 8B Instant: input $0.05 / output $0.08 / cache read $0.025
Note: reports in late 2026 say Groq Llama moved toward enterprise pricing; re-verify
self-serve availability before submission and note any change here.
