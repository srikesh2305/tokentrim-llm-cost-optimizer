// In-memory per-IP rate limiter + daily intake cap. Good enough for a free tool
// on one instance; ARCHITECTURE.md notes the Redis/Upstash upgrade path.
const hits = new Map<string,number[]>();
export function rateLimit(key:string,limit:number,windowMs:number):boolean {
  const now=Date.now(); const arr=(hits.get(key)??[]).filter(t=>now-t<windowMs);
  if (arr.length>=limit) { hits.set(key,arr); return false; }
  arr.push(now); hits.set(key,arr); return true;
}
let capDay=""; let capCount=0;
export function consumeDailyCap():boolean {
  const cap=Number(process.env.INTAKE_DAILY_CAP??200);
  const today=new Date().toISOString().slice(0,10);
  if (today!==capDay){capDay=today;capCount=0;}
  if (capCount>=cap) return false;
  capCount++; return true;
}
export function clientIp(req:Request):string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
