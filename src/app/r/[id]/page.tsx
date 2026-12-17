import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getReport } from "@/lib/storage";
import { analyse, fmtUSD, type WorkloadLine } from "@/lib/engine";
export const runtime="nodejs"; export const dynamic="force-dynamic";
async function load(id:string){
  const stored=await getReport(id); if(!stored) return null;
  const lines=stored.lines as WorkloadLine[]; return {stored,report:analyse(lines)};
}
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{
  const {id}=await params; const data=await load(id);
  const title=data?`TokenTrim report: save ${fmtUSD(data.report.monthlySavings)}/month on LLM APIs`:"TokenTrim report";
  const description=data?`Current ${fmtUSD(data.report.currentMonthly)}/mo → optimised ${fmtUSD(data.report.optimisedMonthly)}/mo (${fmtUSD(data.report.annualSavings)}/year) with cheaper models, caching, batch and routing.`:"LLM cost optimizer report";
  return {title,description,
    openGraph:{title,description,type:"website"},
    twitter:{card:"summary_large_image",title,description}};
}
export default async function ReportPage({params}:{params:Promise<{id:string}>}){
  const {id}=await params; const data=await load(id); if(!data) notFound();
  const {report}=data;
  return <main className="mx-auto max-w-4xl px-4 py-10">
    <p className="text-sm font-bold uppercase tracking-widest text-teal-700">TokenTrim · by Meterline</p>
    <h1 className="mt-2 text-4xl font-extrabold">Save {fmtUSD(report.monthlySavings)}/month on LLM APIs</h1>
    <p className="mt-2 text-slate-600">{fmtUSD(report.currentMonthly)}/mo → {fmtUSD(report.optimisedMonthly)}/mo · {fmtUSD(report.annualSavings)}/year ({report.savingsPct.toFixed(0)}%). Public report — email and company are never shown here.</p>
    <div className="mt-6 space-y-4">
      {report.lines.map(r=>(
        <article key={r.line.id} className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold">{r.line.label}: {r.currentModel.name} → {r.recommended.name}</h2>
          <p className="mt-1 text-sm text-slate-600">{r.line.requestsPerMonth.toLocaleString()} req/mo · {fmtUSD(r.currentCost)}/mo → {fmtUSD(r.optimisedCost)}/mo. {r.reason}</p>
        </article>))}
    </div>
    <Link href="/" className="mt-8 inline-block rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white">
      Run your own workload — free</Link>
  </main>;
}
