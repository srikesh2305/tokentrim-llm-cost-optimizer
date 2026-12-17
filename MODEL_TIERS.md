# Model Tiers

Quality is scored 1–3 per task type in `src/lib/models.ts` (3=frontier). Requirement maps:
"must stay frontier"→3, "good enough"→2, "cheapest that works"→1. Placements combine
provider positioning/docs with public leaderboards; where judgment was used, it says so.

| Tier | Models | Rationale |
|---|---|---|
| Flagship (3 most tasks) | GPT-6.2 Sol, Claude Fable 5.2, Gemini 3.1 Pro, DeepSeek V4 Pro | Providers' top reasoning/coding/agentic models |
| Mid (2–3) | GPT-6.1 Terra, Claude Sonnet 5.5, Gemini 3.8 Flash, Mistral Large 4, DeepSeek Flash, Llama 3.3 70B | Production defaults; Sonnet scored 3 for code/agentic per Anthropic positioning (judgment) |
| Small (1–3 by task) | GPT-6 Luna, Claude Haiku 5.5, Gemini Flash-Lite, Mistral Small 4, Ministral 3B, Llama 8B/Scout | Classification/extraction often scores 2–3 (small models excel there); agentic/code mostly 1 |

Key judgment calls: small models get classification=3 where providers explicitly market
them for high-volume classification/routing (Haiku, Luna); open-weight Llama 70B is capped
at 2 for chat/code/agentic despite strong benchmarks, because hosted context/tooling varies
(judgment, conservative). DeepSeek Flash summarisation=3 reflects long-context value pricing
(judgment). Mistral Large 4 agentic=2 (newer, less public agentic evidence).

Sources to verify placements (checked 2026-12-17):
- Provider model docs/pricing: OpenAI, Anthropic (claude.com/pricing), Google AI
  (ai.google.dev/gemini-api/docs/pricing), Mistral (docs.mistral.ai/inference/pricing),
  DeepSeek models & pricing page, Groq model catalog.
- Leaderboards: LMArena (lmarena.ai), Artificial Analysis (artificialanalysis.ai),
  SWE-bench (swebench.com) for code, HELM (crfm.stanford.edu/helm) for general capability.
TODO Day 3: pin exact leaderboard snapshots/scores per model before submission; do not
quote scores from memory.
