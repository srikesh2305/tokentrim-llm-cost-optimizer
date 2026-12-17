import { describe,it,expect } from "vitest";
import { parseIntake, leadSchema } from "@/lib/schema";
const good={lines:[{label:"Support bot",modelId:"gpt-6.2-sol",requestsPerMonth:40000,inputTokens:1200,
  outputTokens:350,taskType:"chat",quality:"good",repeatedPrefixPct:70,batchablePct:0,
  inferredFields:["inputTokens"]}],assumptions:["Estimated token counts"]};
describe("intake validation",()=>{
 it("accepts a valid structured response",()=>{ expect(parseIntake(good).lines[0].requestsPerMonth).toBe(40000); });
 it("extracts JSON wrapped in markdown fences/prose",()=>{
   expect(parseIntake("Here you go:\n```json\n"+JSON.stringify(good)+"\n```").lines).toHaveLength(1); });
 it("rejects unknown model ids",()=>{
   const bad=structuredClone(good); bad.lines[0].modelId="gpt-99-ultra";
   expect(()=>parseIntake(bad)).toThrow(); });
 it("rejects out-of-range percentages and negative volumes",()=>{
   const bad=structuredClone(good); bad.lines[0].repeatedPrefixPct=140;
   expect(()=>parseIntake(bad)).toThrow();
   const bad2=structuredClone(good); bad2.lines[0].requestsPerMonth=-5;
   expect(()=>parseIntake(bad2)).toThrow(); });
 it("rejects non-JSON garbage",()=>{ expect(()=>parseIntake("no json here")).toThrow(); });
 it("lead schema requires a real email and defaults intent",()=>{
   expect(leadSchema.parse({email:"a@b.com"}).intent).toBe("report");
   expect(leadSchema.safeParse({email:"not-an-email"}).success).toBe(false); });
});
