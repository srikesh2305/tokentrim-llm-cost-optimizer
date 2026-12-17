import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
// Storage abstraction: Supabase (PostgREST) when env is set, else a local JSON
// file (.data/store.json, /tmp fallback on read-only serverless filesystems).
export interface StoredReport { id:string; createdAt:string; lines:unknown[]; summary:Record<string,number>; }
export interface StoredLead { id:string; createdAt:string; email:string; company:string; role:string; spendBand?:string; reportId?:string; intent:string; }
interface Store { reports:StoredReport[]; leads:StoredLead[]; }
const supabase = () => process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  ? { url:process.env.SUPABASE_URL.replace(/\/$/,""), key:process.env.SUPABASE_SERVICE_ROLE_KEY } : null;
async function sbInsert(table:string,row:Record<string,unknown>) {
  const s=supabase()!; const r=await fetch(`${s.url}/rest/v1/${table}`,{method:"POST",
    headers:{apikey:s.key,Authorization:`Bearer ${s.key}`,"Content-Type":"application/json",Prefer:"return=minimal"},
    body:JSON.stringify(row)});
  if(!r.ok) throw new Error(`Supabase insert ${table} failed: ${r.status}`);
}
async function sbGet(table:string,id:string) {
  const s=supabase()!; const r=await fetch(`${s.url}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}&select=*`,
    {headers:{apikey:s.key,Authorization:`Bearer ${s.key}`}});
  if(!r.ok) return null; const rows=await r.json(); return rows[0]??null;
}
async function readFileStore():Promise<Store> {
  for (const dir of [path.join(process.cwd(),".data"),"/tmp/tokentrim"]) {
    try { return JSON.parse(await fs.readFile(path.join(dir,"store.json"),"utf8")); } catch {}
  }
  return {reports:[],leads:[]};
}
async function writeFileStore(store:Store) {
  for (const dir of [path.join(process.cwd(),".data"),"/tmp/tokentrim"]) {
    try { await fs.mkdir(dir,{recursive:true});
      await fs.writeFile(path.join(dir,"store.json"),JSON.stringify(store,null,2)); return; } catch {}
  }
}
export const newId=()=>crypto.randomBytes(6).toString("base64url");
export async function saveReport(lines:unknown[],summary:Record<string,number>):Promise<StoredReport> {
  const report:StoredReport={id:newId(),createdAt:new Date().toISOString(),lines,summary};
  if (supabase()) await sbInsert("reports",{id:report.id,lines,summary});
  else { const s=await readFileStore(); s.reports.push(report); await writeFileStore(s); }
  return report;
}
export async function getReport(id:string):Promise<StoredReport|null> {
  if (!/^[A-Za-z0-9_-]{4,64}$/.test(id)) return null;
  if (supabase()) { const r=await sbGet("reports",id);
    return r?{id:r.id,createdAt:r.created_at??"",lines:r.lines,summary:r.summary}:null; }
  const s=await readFileStore(); return s.reports.find(r=>r.id===id)??null;
}
export async function saveLead(lead:Omit<StoredLead,"id"|"createdAt">):Promise<StoredLead> {
  const row:StoredLead={...lead,id:newId(),createdAt:new Date().toISOString()};
  if (supabase()) await sbInsert("leads",{id:row.id,email:row.email,company:row.company,role:row.role,
    spend_band:row.spendBand??null,report_id:row.reportId??null,intent:row.intent});
  else { const s=await readFileStore(); s.leads.push(row); await writeFileStore(s); }
  return row;
}
