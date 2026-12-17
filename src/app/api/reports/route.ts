import { NextResponse } from "next/server";
import { reportCreateSchema } from "@/lib/schema";
import { analyse, type WorkloadLine } from "@/lib/engine";
import { saveReport } from "@/lib/storage";
import { rateLimit, clientIp } from "@/lib/ratelimit";
export const runtime = "nodejs";
export async function POST(req:Request) {
  if (!rateLimit(`reports:${clientIp(req)}`,20,60_000))
    return NextResponse.json({error:"Too many reports — wait a minute."},{status:429});
  let body:unknown; try { body=await req.json(); } catch { return NextResponse.json({error:"Invalid request."},{status:400}); }
  const parsed=reportCreateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({error:"Invalid workload lines."},{status:400});
  const lines=parsed.data.lines.map((l,i)=>({...l,id:l.id??`line-${i}`})) as WorkloadLine[];
  const report=analyse(lines); // recomputed server-side; client numbers never trusted
  const saved=await saveReport(lines,{currentMonthly:report.currentMonthly,
    optimisedMonthly:report.optimisedMonthly,monthlySavings:report.monthlySavings,
    annualSavings:report.annualSavings,savingsPct:report.savingsPct});
  return NextResponse.json({id:saved.id,url:`/r/${saved.id}`});
}
