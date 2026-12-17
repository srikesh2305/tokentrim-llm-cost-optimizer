"use client";
import { useEffect, useMemo, useState } from "react";
import { MODELS, PROVIDERS, TASKS, TASK_LABELS, type QualityReq, type TaskType } from "@/lib/models";
import { analyse, fmtUSD, type WorkloadLine } from "@/lib/engine";

const uid=()=>Math.random().toString(36).slice(2,9);
const DEFAULTS: WorkloadLine[]=[
 {id:"a",label:"Support chatbot",modelId:"claude-fable-5-2",requestsPerMonth:40000,inputTokens:2500,outputTokens:400,taskType:"chat",quality:"good",repeatedPrefixPct:70,batchablePct:0},
 {id:"b",label:"Nightly ticket tagging",modelId:"gpt-6.2-sol",requestsPerMonth:200000,inputTokens:800,outputTokens:60,taskType:"classification",quality:"cheapest",repeatedPrefixPct:40,batchablePct:100},
];
const inputCls="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
const labelCls="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1";

export default function Home(){
 const [lines,setLines]=useState<WorkloadLine[]>(DEFAULTS);
 const [inferred,setInferred]=useState<Record<string,string[]>>({});
 const [assumptions,setAssumptions]=useState<string[]>([]);
 const [intakeText,setIntakeText]=useState("");
 const [intakeMsg,setIntakeMsg]=useState("");
 const [intakeBusy,setIntakeBusy]=useState(false);
 const [lead,setLead]=useState({email:"",company:"",role:"",spendBand:"2k-10k",website:""});
 const [leadMsg,setLeadMsg]=useState("");
 const [shareUrl,setShareUrl]=useState("");
 useEffect(()=>{ try{ const saved=localStorage.getItem("tokentrim-lines");
   if(saved) setLines(JSON.parse(saved)); }catch{} },[]);
 useEffect(()=>{ try{ localStorage.setItem("tokentrim-lines",JSON.stringify(lines)); }catch{} },[lines]);
 const report=useMemo(()=>analyse(lines),[lines]);
 const update=(id:string,patch:Partial<WorkloadLine>)=>setLines(ls=>ls.map(l=>l.id===id?{...l,...patch}:l));
 const num=(v:string)=>Math.max(0,Number(v)||0);

 async function runIntake(){
   setIntakeBusy(true); setIntakeMsg("");
   try{
     const r=await fetch("/api/intake",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:intakeText})});
     const data=await r.json();
     if(!r.ok){ setIntakeMsg(data.error||"AI intake failed — use the manual form below."); return; }
     const inf:Record<string,string[]>={};
     const newLines:WorkloadLine[]=data.lines.map((l:Record<string,unknown>)=>{
       const id=uid(); inf[id]=(l.inferredFields as string[])??[];
       return {id,label:String(l.label),modelId:String(l.modelId),requestsPerMonth:Number(l.requestsPerMonth),
         inputTokens:Number(l.inputTokens),outputTokens:Number(l.outputTokens),
         taskType:l.taskType as TaskType,quality:l.quality as QualityReq,
         repeatedPrefixPct:Number(l.repeatedPrefixPct),batchablePct:Number(l.batchablePct)};
     });
     setLines(newLines); setInferred(inf); setAssumptions(data.assumptions??[]);
     setIntakeMsg("Extracted below — review and edit anything marked “inferred” before trusting the numbers. Nothing was calculated from hidden values.");
   }catch{ setIntakeMsg("Network error — use the manual form below."); }
   finally{ setIntakeBusy(false); }
 }
 async function createShare():Promise<string>{
   const r=await fetch("/api/reports",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({lines})});
   const data=await r.json(); if(!r.ok) throw new Error(data.error||"Could not create report");
   const url=`${window.location.origin}${data.url}`; setShareUrl(url); return data.id as string;
 }
 async function submitLead(intent:string){
   setLeadMsg("");
   try{
     const reportId=await createShare();
     const r=await fetch("/api/leads",{method:"POST",headers:{"Content-Type":"application/json"},
       body:JSON.stringify({...lead,reportId,intent})});
     const data=await r.json();
     setLeadMsg(r.ok?"Saved. Your report link is below — we also emailed it (when email is configured).":(data.error||"Could not save."));
   }catch(e){ setLeadMsg(e instanceof Error?e.message:"Could not save."); }
 }
 const leverRows:[string,number,string][]=[
   ["Model downgrade",report.levers.downgrade,"bg-teal-600"],["Prompt caching",report.levers.caching,"bg-emerald-500"],
   ["Batch pricing",report.levers.batch,"bg-cyan-600"],["Routing easy requests",report.levers.routing,"bg-sky-500"],
   ["Meterline committed capacity (−20%)",report.levers.meterline,"bg-indigo-600"]];
 const maxLever=Math.max(1,...leverRows.map(r=>r[1]));

 return <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
  <header className="mb-10">
    <p className="text-sm font-bold uppercase tracking-widest text-teal-700">TokenTrim · by Meterline</p>
    <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">Cut your LLM bill.</h1>
    <p className="mt-3 max-w-2xl text-lg text-slate-600">Most teams send every request to a frontier model and never revisit it. Describe your workload — get an instant, deterministic breakdown of what cheaper models, caching, batch and routing would save. No login. Email only after you see results.</p>
  </header>

  <section aria-labelledby="intake-h" className="mb-8 rounded-2xl border border-teal-200 bg-teal-50 p-5">
    <h2 id="intake-h" className="text-xl font-bold">Describe it in plain English</h2>
    <label htmlFor="intake" className="mt-1 block text-sm text-slate-600">e.g. “We run a support bot on a GPT-4-class model, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.”</label>
    <textarea id="intake" className={`${inputCls} mt-3`} rows={3} maxLength={2000} value={intakeText}
      onChange={e=>setIntakeText(e.target.value)} placeholder="Your workload in your own words…" />
    <button onClick={runIntake} disabled={intakeBusy||!intakeText.trim()}
      className="mt-3 rounded-xl bg-teal-700 px-5 py-2.5 font-semibold text-white disabled:opacity-50">
      {intakeBusy?"Extracting…":"Extract my workload"}</button>
    {intakeMsg&&<p role="status" className="mt-3 text-sm text-slate-700">{intakeMsg}</p>}
    {assumptions.length>0&&<ul className="mt-2 list-disc pl-5 text-sm text-slate-600">
      {assumptions.map((a,i)=><li key={i}>Assumption: {a}</li>)}</ul>}
  </section>

  <section aria-labelledby="workload-h" className="mb-8">
    <div className="flex items-center justify-between">
      <h2 id="workload-h" className="text-xl font-bold">Your workload</h2>
      <button className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold"
        onClick={()=>setLines(ls=>[...ls,{...DEFAULTS[0],id:uid(),label:"New workload"}])}>+ Add line</button>
    </div>
    <div className="mt-4 space-y-4">
    {lines.map(line=>(
      <fieldset key={line.id} className="rounded-2xl border border-slate-200 bg-white p-5">
        <legend className="px-1 font-semibold">{line.label}
          {inferred[line.id]?.length?` · inferred: ${inferred[line.id].join(", ")}`:""}</legend>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div><label className={labelCls} htmlFor={`${line.id}-label`}>Label</label>
            <input id={`${line.id}-label`} className={inputCls} value={line.label} onChange={e=>update(line.id,{label:e.target.value})} /></div>
          <div><label className={labelCls} htmlFor={`${line.id}-model`}>Current model</label>
            <select id={`${line.id}-model`} className={inputCls} value={line.modelId} onChange={e=>update(line.id,{modelId:e.target.value})}>
              {PROVIDERS.map(p=><optgroup key={p} label={p}>
                {MODELS.filter(m=>m.provider===p).map(m=><option key={m.id} value={m.id}>{m.name} ({m.tier})</option>)}
              </optgroup>)}
            </select></div>
          <div><label className={labelCls} htmlFor={`${line.id}-task`}>Task type</label>
            <select id={`${line.id}-task`} className={inputCls} value={line.taskType} onChange={e=>update(line.id,{taskType:e.target.value as TaskType})}>
              {TASKS.map(t=><option key={t} value={t}>{TASK_LABELS[t]}</option>)}</select></div>
          <div><label className={labelCls} htmlFor={`${line.id}-quality`}>Quality requirement</label>
            <select id={`${line.id}-quality`} className={inputCls} value={line.quality} onChange={e=>update(line.id,{quality:e.target.value as QualityReq})}>
              <option value="frontier">Must stay frontier</option>
              <option value="good">Good enough is fine</option>
              <option value="cheapest">Cheapest that works</option></select></div>
          {([["requestsPerMonth","Requests / month"],["inputTokens","Avg input tokens"],["outputTokens","Avg output tokens"],
             ["repeatedPrefixPct","Repeated prefix %"],["batchablePct","Can wait 24h %"]] as const).map(([field,label])=>(
            <div key={field}><label className={labelCls} htmlFor={`${line.id}-${field}`}>{label}</label>
              <input id={`${line.id}-${field}`} type="number" min={0} className={inputCls} value={line[field]}
                onChange={e=>update(line.id,{[field]:num(e.target.value)})} /></div>))}
          <div className="flex items-end">
            <button className="text-sm font-semibold text-red-700" aria-label={`Remove ${line.label}`}
              onClick={()=>setLines(ls=>ls.length>1?ls.filter(l=>l.id!==line.id):ls)}>Remove line</button></div>
        </div>
      </fieldset>))}
    </div>
  </section>

  <section aria-labelledby="results-h" className="mb-8 rounded-2xl bg-slate-900 p-6 text-white">
    <h2 id="results-h" className="text-xl font-bold">Your savings</h2>
    <div className="mt-4 grid gap-6 sm:grid-cols-3">
      <div><p className="text-sm text-slate-300">Current monthly spend</p>
        <p className="text-4xl font-extrabold">{fmtUSD(report.currentMonthly)}</p></div>
      <div><p className="text-sm text-slate-300">Optimised monthly spend</p>
        <p className="text-4xl font-extrabold text-teal-300">{fmtUSD(report.optimisedMonthly)}</p></div>
      <div><p className="text-sm text-slate-300">Annual savings ({report.savingsPct.toFixed(0)}%)</p>
        <p className="text-4xl font-extrabold text-emerald-300">{fmtUSD(report.annualSavings)}</p></div>
    </div>
    {report.monthlySavings>1000&&<div className="mt-6 rounded-xl bg-teal-700 p-4">
      <p className="font-bold">You could save {fmtUSD(report.monthlySavings)}/month.</p>
      <p className="text-sm text-teal-50">Meterline captures this for you: committed-use capacity at 20% off list plus a routing gateway that sends each request to the cheapest model that can handle it.</p>
      <a href="#lead" className="mt-2 inline-block rounded-lg bg-white px-4 py-2 font-semibold text-teal-800">Book a Meterline call</a></div>}
    {report.monthlySavings<50&&<div className="mt-6 rounded-xl bg-slate-800 p-4">
      <p className="font-bold">Honestly? Your setup is already efficient.</p>
      <p className="text-sm text-slate-300">Potential savings are under $50/month, so we won&apos;t invent a bigger number. Join the price-drop list below and we&apos;ll tell you when prices fall for your stack.</p></div>}
    <h3 className="mt-8 font-bold">Where the savings come from</h3>
    <p className="text-xs text-slate-400">Levers apply in order — downgrade, then caching on the new model, then batch, then routing, then Meterline — so nothing is double-counted.</p>
    <div className="mt-3 space-y-2">
      {leverRows.map(([name,value,cls])=>(
        <div key={name} className="grid grid-cols-[180px_1fr_90px] items-center gap-3 text-sm">
          <span>{name}</span>
          <div className="h-4 rounded bg-slate-700" role="img" aria-label={`${name}: ${fmtUSD(value)} per month`}>
            <div className={`h-4 rounded ${cls}`} style={{width:`${Math.max(0,value/maxLever*100)}%`}} /></div>
          <span className="text-right font-semibold">{fmtUSD(value)}/mo</span>
        </div>))}
    </div>
  </section>

  <section aria-label="Per-line breakdown" className="mb-8 space-y-4">
    {report.lines.map(r=>(
      <article key={r.line.id} className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="font-bold">{r.line.label}: {r.currentModel.name} → {r.recommended.name}</h3>
        <p className="mt-1 text-sm text-slate-600">{fmtUSD(r.currentCost)}/mo → {fmtUSD(r.optimisedCost)}/mo · save {fmtUSD(r.savings)}/mo. {r.reason}
          {r.routingSplitPct>0?` Routing assumes ${r.routingSplitPct}% of requests are easy enough for a small model.`:""}</p>
        <div className="mt-3 overflow-x-auto"><table className="w-full text-left text-sm">
          <thead><tr className="text-slate-500"><th className="py-1 pr-3">Top options</th><th className="pr-3">Tier</th><th className="pr-3">Base cost/mo</th><th>Trade-off</th></tr></thead>
          <tbody>{r.options.map(o=>(
            <tr key={o.model.id} className="border-t border-slate-100">
              <td className="py-2 pr-3 font-semibold">{o.model.name} <span className="font-normal text-slate-500">({o.model.provider})</span></td>
              <td className="pr-3">{o.model.tier} · quality {o.model.quality[r.line.taskType]}/3</td>
              <td className="pr-3">{fmtUSD(o.monthlyCost)}</td><td className="text-slate-600">{o.tradeoff}</td></tr>))}
          </tbody></table></div>
      </article>))}
  </section>

  <section id="lead" aria-labelledby="lead-h" className="mb-8 rounded-2xl border border-slate-200 bg-white p-5">
    <h2 id="lead-h" className="text-xl font-bold">Save &amp; share this report</h2>
    <p className="text-sm text-slate-600">Get a public link (email/company stripped) and an emailed copy. No spam, no login.</p>
    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      <div><label className={labelCls} htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" className={inputCls} value={lead.email}
          onChange={e=>setLead({...lead,email:e.target.value})} /></div>
      <div><label className={labelCls} htmlFor="company">Company (optional)</label>
        <input id="company" autoComplete="organization" className={inputCls} value={lead.company}
          onChange={e=>setLead({...lead,company:e.target.value})} /></div>
      <div><label className={labelCls} htmlFor="role">Role (optional)</label>
        <input id="role" className={inputCls} value={lead.role} onChange={e=>setLead({...lead,role:e.target.value})} /></div>
      <div><label className={labelCls} htmlFor="spend">Monthly LLM spend</label>
        <select id="spend" className={inputCls} value={lead.spendBand} onChange={e=>setLead({...lead,spendBand:e.target.value})}>
          <option value="<500">Under $500</option><option value="500-2k">$500–$2k</option>
          <option value="2k-10k">$2k–$10k</option><option value="10k-50k">$10k–$50k</option><option value="50k+">$50k+</option>
        </select></div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
        className="hidden" value={lead.website} onChange={e=>setLead({...lead,website:e.target.value})} />
    </div>
    <div className="mt-4 flex flex-wrap gap-3">
      <button className="rounded-xl bg-teal-700 px-5 py-2.5 font-semibold text-white"
        onClick={()=>submitLead(report.monthlySavings>1000?"meterline-call":report.monthlySavings<50?"price-drop":"report")}>
        {report.monthlySavings>1000?"Email my report + book a call":report.monthlySavings<50?"Email report + price-drop alerts":"Email my report"}</button>
      <button className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 font-semibold"
        onClick={async()=>{try{await createShare();}catch(e){setLeadMsg(e instanceof Error?e.message:"Failed");}}}>
        Create shareable link</button>
    </div>
    {leadMsg&&<p role="status" className="mt-3 text-sm text-slate-700">{leadMsg}</p>}
    {shareUrl&&<p className="mt-2 break-all text-sm">Share: <a className="font-semibold text-teal-700 underline" href={shareUrl}>{shareUrl}</a></p>}
  </section>

  <footer className="text-sm text-slate-500">
    <p>Prices checked 2026-12-17 against official pricing pages (see PRICING_SOURCES.md in the repo). Meterline discount assumed flat 20% off list. Estimates only — validate any model switch on your own evals. Mocked social proof: “We found $3.1k/mo in 4 minutes.” — fictional beta user, labelled as mocked per brief.</p>
  </footer>
 </main>;
}
