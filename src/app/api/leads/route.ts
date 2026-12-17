import { NextResponse } from "next/server";
import { leadSchema } from "@/lib/schema";
import { saveLead } from "@/lib/storage";
import { rateLimit, clientIp } from "@/lib/ratelimit";
export const runtime = "nodejs";
export async function POST(req:Request) {
  if (!rateLimit(`leads:${clientIp(req)}`,5,60_000))
    return NextResponse.json({error:"Too many submissions — try again in a minute."},{status:429});
  let body:unknown; try { body=await req.json(); } catch { return NextResponse.json({error:"Invalid request."},{status:400}); }
  const parsed=leadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({error:"Check the email address and try again."},{status:400});
  const lead=parsed.data;
  if (lead.website) return NextResponse.json({ok:true}); // honeypot: silently accept bots
  const saved=await saveLead({email:lead.email,company:lead.company,role:lead.role,
    spendBand:lead.spendBand,reportId:lead.reportId,intent:lead.intent});
  const site=process.env.NEXT_PUBLIC_SITE_URL||"http://localhost:3000";
  const reportUrl=lead.reportId?`${site}/r/${lead.reportId}`:site;
  if (process.env.RESEND_API_KEY) {
    try { await fetch("https://api.resend.com/emails",{method:"POST",
      headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,"Content-Type":"application/json"},
      body:JSON.stringify({from:process.env.LEAD_FROM_EMAIL||"TokenTrim <reports@example.com>",
        to:lead.email,subject:"Your TokenTrim LLM cost report",
        text:`Here is your report: ${reportUrl}\n\nTokenTrim is a free tool by Meterline. Prices checked 2026-12-17; validate recommendations on your own evals before switching models.`})});
    } catch { /* lead is saved; email failure must not lose it */ }
  } else {
    console.log(`[lead] ${saved.id} ${lead.intent} report=${reportUrl} (RESEND_API_KEY not set, email logged only)`);
  }
  return NextResponse.json({ok:true,id:saved.id});
}
