import { MODELS, modelById, type ModelInfo, type QualityReq, type TaskType } from "./models";

export interface WorkloadLine {
  id:string; label:string; modelId:string; requestsPerMonth:number;
  inputTokens:number; outputTokens:number; taskType:TaskType;
  quality:QualityReq; repeatedPrefixPct:number; batchablePct:number;
}
export interface LeverSavings { downgrade:number; caching:number; batch:number; routing:number; meterline:number; }
export interface ModelOption { model:ModelInfo; monthlyCost:number; tradeoff:string; }
export interface LineResult {
  line:WorkloadLine; currentModel:ModelInfo; recommended:ModelInfo;
  currentCost:number; optimisedCost:number; savings:number;
  levers:LeverSavings; options:ModelOption[]; reason:string; routingSplitPct:number;
}
export interface Report {
  lines:LineResult[]; currentMonthly:number; optimisedMonthly:number;
  monthlySavings:number; annualSavings:number; savingsPct:number; levers:LeverSavings;
}
export const METERLINE_DISCOUNT = 0.2;
const minQuality = (q:QualityReq) => q==="frontier"?3:q==="good"?2:1;
// Assumed share of requests that are "easy" enough to route to a small model.
// Classification/summarisation traffic is mostly routine; code/agentic rarely is.
export const EASY_SHARE: Record<TaskType,number> = {
  chat:0.4, classification:0.6, summarisation:0.5, code:0.2, rag:0.4, agentic:0.1,
};
export function baseCost(model:ModelInfo, line:WorkloadLine):number {
  return line.requestsPerMonth * (line.inputTokens*model.inputPerM + line.outputTokens*model.outputPerM) / 1e6;
}
function cachedCost(model:ModelInfo, line:WorkloadLine):number {
  if (model.cacheReadPerM===null) return baseCost(model,line);
  const prefix = Math.min(100,Math.max(0,line.repeatedPrefixPct))/100;
  const input = line.inputTokens*((1-prefix)*model.inputPerM + prefix*model.cacheReadPerM);
  return line.requestsPerMonth * (input + line.outputTokens*model.outputPerM) / 1e6;
}
export function eligibleModels(line:WorkloadLine):ModelInfo[] {
  const min = minQuality(line.quality);
  return MODELS.filter(m=>m.quality[line.taskType]>=min)
    .sort((a,b)=>baseCost(a,line)-baseCost(b,line));
}
export function analyseLine(line:WorkloadLine):LineResult {
  const currentModel = modelById(line.modelId);
  const currentCost = baseCost(currentModel,line);
  const eligible = eligibleModels(line);
  // 1) Downgrade first: cheapest model meeting the quality bar, never worse than staying.
  const cheapest = eligible[0] ?? currentModel;
  const recommended = baseCost(cheapest,line) < currentCost ? cheapest : currentModel;
  const afterDowngrade = baseCost(recommended,line);
  // 2) Caching on the *recommended* model only (no double-count vs downgrade).
  const afterCache = cachedCost(recommended,line);
  // 3) Batch on what remains after caching.
  const batchShare = Math.min(100,Math.max(0,line.batchablePct))/100;
  const afterBatch = afterCache * (1 - batchShare*recommended.batchDiscount);
  // 4) Routing: easy share of remaining traffic to cheapest small model that still
  //    meets a floor of quality 1 for that task; skip if already cheapest.
  const easy = line.quality==="frontier" ? 0 : EASY_SHARE[line.taskType];
  const small = MODELS.filter(m=>m.tier==="small" && m.quality[line.taskType]>=1)
    .sort((a,b)=>cachedCost(a,line)-cachedCost(b,line))[0];
  let afterRouting = afterBatch;
  if (small && easy>0 && afterCache>0) {
    const ratio = cachedCost(small,line)/afterCache;
    if (ratio<1) afterRouting = afterBatch*((1-easy)+easy*ratio);
  }
  // 5) Meterline committed-capacity discount on the final remainder.
  const optimisedCost = afterRouting*(1-METERLINE_DISCOUNT);
  const levers:LeverSavings = {
    downgrade: currentCost-afterDowngrade,
    caching: afterDowngrade-afterCache,
    batch: afterCache-afterBatch,
    routing: afterBatch-afterRouting,
    meterline: afterRouting-optimisedCost,
  };
  const options = eligible.slice(0,3).map((m,i)=>({
    model:m, monthlyCost:baseCost(m,line),
    tradeoff: i===0 ? "Cheapest that meets your quality bar; validate on your own evals."
      : m.provider===currentModel.provider ? "Same provider — lowest migration effort."
      : `${m.tier} tier from ${m.provider}; check latency, limits and data policy.`,
  }));
  const reason = recommended.id===currentModel.id
    ? `Stay on ${currentModel.name} — it is already the cheapest model meeting your quality bar; savings come from pricing levers.`
    : `Move ${line.taskType} traffic to ${recommended.name} (${recommended.provider}): quality tier ${recommended.quality[line.taskType]}/3 for this task at a fraction of the price.`;
  return { line, currentModel, recommended, currentCost, optimisedCost,
    savings: currentCost-optimisedCost, levers, options, reason,
    routingSplitPct: Math.round(easy*100) };
}
export function analyse(lines:WorkloadLine[]):Report {
  const results = lines.map(analyseLine);
  const sum=(f:(r:LineResult)=>number)=>results.reduce((a,r)=>a+f(r),0);
  const currentMonthly=sum(r=>r.currentCost), optimisedMonthly=sum(r=>r.optimisedCost);
  const monthlySavings=currentMonthly-optimisedMonthly;
  return { lines:results, currentMonthly, optimisedMonthly, monthlySavings,
    annualSavings: monthlySavings*12,
    savingsPct: currentMonthly>0 ? monthlySavings/currentMonthly*100 : 0,
    levers:{ downgrade:sum(r=>r.levers.downgrade), caching:sum(r=>r.levers.caching),
      batch:sum(r=>r.levers.batch), routing:sum(r=>r.levers.routing), meterline:sum(r=>r.levers.meterline) } };
}
export const fmtUSD=(n:number)=> n.toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:n<100?2:0});
