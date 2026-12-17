import { z } from "zod";
import { MODELS, TASKS } from "./models";
const modelIds = MODELS.map(m=>m.id) as [string,...string[]];
export const workloadLineSchema = z.object({
  label: z.string().min(1).max(80),
  modelId: z.enum(modelIds),
  requestsPerMonth: z.number().int().min(1).max(1_000_000_000),
  inputTokens: z.number().int().min(1).max(2_000_000),
  outputTokens: z.number().int().min(0).max(2_000_000),
  taskType: z.enum(TASKS),
  quality: z.enum(["frontier","good","cheapest"]),
  repeatedPrefixPct: z.number().min(0).max(100),
  batchablePct: z.number().min(0).max(100),
  inferredFields: z.array(z.string().max(40)).max(10).default([]),
});
export const intakeResponseSchema = z.object({
  lines: z.array(workloadLineSchema).min(1).max(8),
  assumptions: z.array(z.string().max(300)).max(10).default([]),
});
export type IntakeResponse = z.infer<typeof intakeResponseSchema>;
export function parseIntake(raw:unknown):IntakeResponse {
  // LLMs sometimes wrap JSON in markdown fences or add prose; extract the object.
  let value = raw;
  if (typeof raw==="string") {
    const start=raw.indexOf("{"), end=raw.lastIndexOf("}");
    if (start<0||end<=start) throw new Error("No JSON object in LLM response");
    value = JSON.parse(raw.slice(start,end+1));
  }
  return intakeResponseSchema.parse(value);
}
export const leadSchema = z.object({
  email: z.string().email().max(254),
  company: z.string().max(120).optional().default(""),
  role: z.string().max(80).optional().default(""),
  spendBand: z.enum(["<500","500-2k","2k-10k","10k-50k","50k+"]).optional(),
  reportId: z.string().max(64).optional(),
  intent: z.enum(["report","meterline-call","price-drop"]).default("report"),
  website: z.string().max(200).optional().default(""), // honeypot
});
export const reportCreateSchema = z.object({
  lines: z.array(workloadLineSchema.omit({inferredFields:true}).extend({
    id:z.string().max(64).optional(), inferredFields:z.array(z.string()).optional(),
  })).min(1).max(12),
});
