export const TASKS = ["chat","classification","summarisation","code","rag","agentic"] as const;
export type TaskType = typeof TASKS[number];
export const TASK_LABELS: Record<TaskType,string> = {
  chat:"Chat", classification:"Classification / extraction", summarisation:"Summarisation",
  code:"Code generation", rag:"RAG / Q&A", agentic:"Agentic / multi-step",
};
export type QualityReq = "frontier" | "good" | "cheapest";
export interface ModelInfo {
  id:string; provider:string; name:string; tier:"flagship"|"mid"|"small";
  inputPerM:number; outputPerM:number; cacheReadPerM:number|null; batchDiscount:number;
  quality:Record<TaskType,1|2|3>; note:string;
}
// Prices USD per 1M tokens, checked 2026-12-17. See PRICING_SOURCES.md.
const q=(a:1|2|3,b:1|2|3,c:1|2|3,d:1|2|3,e:1|2|3,f:1|2|3):Record<TaskType,1|2|3>=>
  ({chat:a,classification:b,summarisation:c,code:d,rag:e,agentic:f});
export const MODELS: ModelInfo[] = [
 // OpenAI
 {id:"gpt-6.2-sol",provider:"OpenAI",name:"GPT-6.2 Sol",tier:"flagship",inputPerM:2,outputPerM:10,cacheReadPerM:0.1,batchDiscount:0.5,quality:q(3,3,3,3,3,3),note:"Frontier reasoning and coding."},
 {id:"gpt-6.1-terra",provider:"OpenAI",name:"GPT-6.1 Terra",tier:"mid",inputPerM:1,outputPerM:5,cacheReadPerM:0.05,batchDiscount:0.5,quality:q(3,3,3,2,3,2),note:"Strong general model at half flagship price."},
 {id:"gpt-6-luna",provider:"OpenAI",name:"GPT-6 Luna",tier:"small",inputPerM:0.1,outputPerM:0.5,cacheReadPerM:0.01,batchDiscount:0.5,quality:q(2,3,2,1,2,1),note:"High-volume simple tasks."},
 // Anthropic
 {id:"claude-fable-5-2",provider:"Anthropic",name:"Claude Fable 5.2",tier:"flagship",inputPerM:8,outputPerM:40,cacheReadPerM:0.2,batchDiscount:0.5,quality:q(3,3,3,3,3,3),note:"Most capable Claude; long-horizon agentic work."},
 {id:"claude-sonnet-5-5",provider:"Anthropic",name:"Claude Sonnet 5.5",tier:"mid",inputPerM:2,outputPerM:10,cacheReadPerM:0.1,batchDiscount:0.5,quality:q(3,3,3,3,3,3),note:"Production default; speed + intelligence."},
 {id:"claude-haiku-5-5",provider:"Anthropic",name:"Claude Haiku 5.5",tier:"small",inputPerM:0.1,outputPerM:0.5,cacheReadPerM:0.01,batchDiscount:0.5,quality:q(2,3,2,2,2,1),note:"≤100K-token prompts; higher rate above that."},
 // Google
 {id:"gemini-3.1-pro",provider:"Google",name:"Gemini 3.1 Pro",tier:"flagship",inputPerM:2,outputPerM:12,cacheReadPerM:0.2,batchDiscount:0.5,quality:q(3,3,3,3,3,3),note:"≤200K prompts; higher rate above."},
 {id:"gemini-3.8-flash",provider:"Google",name:"Gemini 3.8 Flash",tier:"mid",inputPerM:0.75,outputPerM:3.75,cacheReadPerM:0.075,batchDiscount:0.5,quality:q(3,3,3,2,3,2),note:"Introductory rate through Dec 2026."},
 {id:"gemini-3.5-flash-lite",provider:"Google",name:"Gemini 3.5 Flash-Lite",tier:"small",inputPerM:0.3,outputPerM:2.5,cacheReadPerM:0.03,batchDiscount:0.5,quality:q(2,3,2,1,2,1),note:"Cheap high-volume tier."},
 // Mistral
 {id:"mistral-large-4",provider:"Mistral",name:"Mistral Large 4",tier:"flagship",inputPerM:0.7,outputPerM:2.1,cacheReadPerM:0.07,batchDiscount:0.5,quality:q(3,3,3,2,3,2),note:"1M context flagship."},
 {id:"mistral-small-4",provider:"Mistral",name:"Mistral Small 4",tier:"mid",inputPerM:0.15,outputPerM:0.6,cacheReadPerM:0.015,batchDiscount:0.5,quality:q(2,3,2,2,2,1),note:"Open-weight, strong value."},
 {id:"ministral-3-3b",provider:"Mistral",name:"Ministral 3 3B",tier:"small",inputPerM:0.1,outputPerM:0.1,cacheReadPerM:0.01,batchDiscount:0.5,quality:q(1,2,1,1,1,1),note:"Edge / simplest classification."},
 // DeepSeek (peak rates; off-peak is half — see PRICING_SOURCES.md)
 {id:"deepseek-v4-pro",provider:"DeepSeek",name:"DeepSeek V4 Pro (peak)",tier:"flagship",inputPerM:1.32,outputPerM:3.96,cacheReadPerM:0.044,batchDiscount:0,quality:q(3,3,3,3,3,2),note:"Peak rate; off-peak half price."},
 {id:"deepseek-flash",provider:"DeepSeek",name:"DeepSeek Flash (peak)",tier:"mid",inputPerM:0.3,outputPerM:1.2,cacheReadPerM:0.006,batchDiscount:0,quality:q(2,3,3,2,2,2),note:"Automatic prefix caching, very cheap cache hits."},
 {id:"deepseek-flash-offpeak",provider:"DeepSeek",name:"DeepSeek Flash (off-peak)",tier:"small",inputPerM:0.15,outputPerM:0.6,cacheReadPerM:0.003,batchDiscount:0,quality:q(2,3,3,2,2,2),note:"Same model scheduled off-peak (half price). DeepSeek lists two models; this is the scheduling variant."},
 // Llama via Groq (open-weight)
 {id:"llama-3.3-70b-groq",provider:"Groq (Llama)",name:"Llama 3.3 70B Versatile",tier:"flagship",inputPerM:0.59,outputPerM:0.79,cacheReadPerM:0.295,batchDiscount:0.5,quality:q(2,3,3,2,2,1),note:"Open-weight, very fast on Groq."},
 {id:"llama-4-scout-groq",provider:"Groq (Llama)",name:"Llama 4 Scout 17B",tier:"mid",inputPerM:0.11,outputPerM:0.34,cacheReadPerM:0.055,batchDiscount:0.5,quality:q(2,2,2,1,2,1),note:"Open-weight mid tier."},
 {id:"llama-3.1-8b-groq",provider:"Groq (Llama)",name:"Llama 3.1 8B Instant",tier:"small",inputPerM:0.05,outputPerM:0.08,cacheReadPerM:0.025,batchDiscount:0.5,quality:q(1,2,1,1,1,1),note:"Cheapest hosted option; simple tasks only."},
];
export const modelById = (id:string) => MODELS.find(m=>m.id===id) ?? MODELS[0];
export const PROVIDERS = [...new Set(MODELS.map(m=>m.provider))];
