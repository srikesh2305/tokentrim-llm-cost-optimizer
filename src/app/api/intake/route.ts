import { NextResponse } from "next/server";
import { parseIntake } from "@/lib/schema";
import { INTAKE_SYSTEM_PROMPT } from "@/lib/prompt";
import { rateLimit, consumeDailyCap, clientIp } from "@/lib/ratelimit";
export const runtime = "nodejs";
const MAX_CHARS = 2000;
export async function POST(req:Request) {
  if (!rateLimit(`intake:${clientIp(req)}`,10,60_000))
    return NextResponse.json({error:"Too many requests — wait a minute, or use the manual form below."},{status:429});
  let body:{text?:unknown};
  try { body=await req.json(); } catch { return NextResponse.json({error:"Invalid request."},{status:400}); }
  const text = typeof body.text==="string" ? body.text.trim() : "";
  if (!text) return NextResponse.json({error:"Describe your workload first."},{status:400});
  if (text.length>MAX_CHARS)
    return NextResponse.json({error:`Keep it under ${MAX_CHARS} characters.`},{status:400});
  const apiKey = process.env.OPENAI_API_KEY || process.env.GROQ_API_KEY;
  if (!apiKey)
    return NextResponse.json({error:"AI intake is not configured on this deployment (no LLM key). The manual form below does everything the AI would — it just takes a minute longer.",fallback:true},{status:503});
  if (!consumeDailyCap())
    return NextResponse.json({error:"Today's AI intake budget is used up (we cap it to keep this tool free). Please use the manual form below.",fallback:true},{status:429});
  const baseUrl = (process.env.LLM_BASE_URL || (process.env.GROQ_API_KEY && !process.env.OPENAI_API_KEY
    ? "https://api.groq.com/openai/v1" : "https://api.openai.com/v1")).replace(/\/$/,"");
  const model = process.env.LLM_MODEL || (baseUrl.includes("groq") ? "llama-3.3-70b-versatile" : "gpt-6-luna");
  try {
    const ctrl=new AbortController(); const timer=setTimeout(()=>ctrl.abort(),15_000);
    const r=await fetch(`${baseUrl}/chat/completions`,{method:"POST",signal:ctrl.signal,
      headers:{Authorization:`Bearer ${apiKey}`,"Content-Type":"application/json"},
      body:JSON.stringify({model,temperature:0,max_tokens:1200,
        response_format:{type:"json_object"},
        messages:[{role:"system",content:INTAKE_SYSTEM_PROMPT},{role:"user",content:text}]})});
    clearTimeout(timer);
    if (!r.ok) throw new Error(`LLM ${r.status}`);
    const data=await r.json();
    const content=data?.choices?.[0]?.message?.content;
    const parsed=parseIntake(content); // zod-validated; throws on bad shape
    return NextResponse.json(parsed);
  } catch {
    return NextResponse.json({error:"AI intake failed or returned invalid data. No problem — fill the manual form below; results are identical.",fallback:true},{status:502});
  }
}
