import { describe,it,expect } from "vitest";
import { analyse, analyseLine, baseCost, type WorkloadLine } from "@/lib/engine";
import { modelById } from "@/lib/models";
const line=(p:Partial<WorkloadLine>={}):WorkloadLine=>({id:"x",label:"Test",modelId:"claude-fable-5-2",
  requestsPerMonth:10000,inputTokens:2000,outputTokens:500,taskType:"chat",quality:"good",
  repeatedPrefixPct:50,batchablePct:20,...p});
describe("cost engine",()=>{
 it("computes current cost from list prices",()=>{
   const l=line(); expect(baseCost(modelById(l.modelId),l)).toBeCloseTo(10000*(2000*8+500*40)/1e6,6); });
 it("downgrades a frontier model for a good-enough chat workload",()=>{
   const r=analyseLine(line()); expect(r.recommended.id).not.toBe("claude-fable-5-2");
   expect(r.levers.downgrade).toBeGreaterThan(0); });
 it("never downgrades below the frontier bar when required",()=>{
   const r=analyseLine(line({quality:"frontier",taskType:"agentic"}));
   expect(r.recommended.quality.agentic).toBe(3); });
 it("does not double-count levers: savings sum to total",()=>{
   const r=analyseLine(line({batchablePct:80,repeatedPrefixPct:90}));
   const sum=Object.values(r.levers).reduce((a,b)=>a+b,0);
   expect(sum).toBeCloseTo(r.currentCost-r.optimisedCost,6);
   expect(r.optimisedCost).toBeGreaterThanOrEqual(0); });
 it("caching saving is zero with no repeated prefix and grows with prefix",()=>{
   expect(analyseLine(line({repeatedPrefixPct:0})).levers.caching).toBeCloseTo(0,6);
   expect(analyseLine(line({repeatedPrefixPct:90})).levers.caching)
     .toBeGreaterThan(analyseLine(line({repeatedPrefixPct:10})).levers.caching); });
 it("batch saving only applies to the batchable share",()=>{
   expect(analyseLine(line({batchablePct:0})).levers.batch).toBeCloseTo(0,6);
   expect(analyseLine(line({batchablePct:100})).levers.batch).toBeGreaterThan(0); });
 it("Meterline lever is exactly 20% of the pre-Meterline remainder",()=>{
   const r=analyseLine(line());
   expect(r.levers.meterline).toBeCloseTo(r.optimisedCost/0.8*0.2,6); });
 it("report totals aggregate lines and annualise",()=>{
   const rep=analyse([line(),line({id:"y",label:"B"})]);
   expect(rep.annualSavings).toBeCloseTo(rep.monthlySavings*12,6);
   expect(rep.lines).toHaveLength(2); });
 it("returns top-3 options sorted by cost",()=>{
   const r=analyseLine(line()); expect(r.options.length).toBe(3);
   expect(r.options[0].monthlyCost).toBeLessThanOrEqual(r.options[1].monthlyCost); });
});
