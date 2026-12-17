import { ImageResponse } from "next/og";
import { getReport } from "@/lib/storage";
import { analyse, fmtUSD, type WorkloadLine } from "@/lib/engine";
export const runtime="nodejs"; export const alt="TokenTrim savings report";
export const size={width:1200,height:630}; export const contentType="image/png";
export default async function Image({params}:{params:Promise<{id:string}>}){
  const {id}=await params; const stored=await getReport(id);
  const report=stored?analyse(stored.lines as WorkloadLine[]):null;
  const headline=report?`Save ${fmtUSD(report.monthlySavings)}/month`:"Cut your LLM bill";
  const sub=report?`${fmtUSD(report.currentMonthly)}/mo → ${fmtUSD(report.optimisedMonthly)}/mo · ${fmtUSD(report.annualSavings)}/year`:"Free LLM cost optimizer by Meterline";
  return new ImageResponse(
    <div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",justifyContent:"center",
      padding:80,background:"#0f172a",color:"white",fontFamily:"sans-serif"}}>
      <div style={{fontSize:34,color:"#5eead4",fontWeight:700}}>TOKENTRIM · BY METERLINE</div>
      <div style={{fontSize:88,fontWeight:800,marginTop:24}}>{headline}</div>
      <div style={{fontSize:40,color:"#cbd5e1",marginTop:20}}>{sub}</div>
      <div style={{fontSize:30,color:"#94a3b8",marginTop:36}}>Cheaper models · caching · batch · routing</div>
    </div>,{...size});
}
