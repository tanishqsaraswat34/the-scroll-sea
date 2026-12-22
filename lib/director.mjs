import {CATEGORIES,PURPOSES,localPlan,validPlan,PRESETS} from '../public/model.mjs';
const windows=new Map();
const schema={type:'object',properties:{currentPreset:{type:'string',enum:PRESETS},featuredCategory:{type:'string',enum:CATEGORIES},invitation:{type:'string'},captainNote:{type:'string'}},required:['currentPreset','featuredCategory','invitation','captainNote'],additionalProperties:false};
export function validState(s){return s&&Object.keys(s).every(k=>['purpose','choices','buoys','watched','timeRemaining','stage'].includes(k))&&Object.hasOwn(PURPOSES,s.purpose)&&s.choices&&Object.keys(s.choices).length===5&&CATEGORIES.every(k=>Number.isInteger(s.choices[k])&&s.choices[k]>=0&&s.choices[k]<=20)&&Number.isInteger(s.buoys)&&s.buoys>=0&&s.buoys<=3&&Number.isInteger(s.watched)&&s.watched>=0&&s.watched<=20&&Object.values(s.choices).reduce((a,b)=>a+b,0)===s.watched&&Number.isInteger(s.timeRemaining)&&s.timeRemaining>=0&&s.timeRemaining<=120&&['departure','decision','reflection'].includes(s.stage)}
export function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})}
function limited(ip,now){const key=ip||'unknown',minute=Math.floor(now/60000),old=windows.get(key),n=old?.minute===minute?old.count+1:1;windows.set(key,{minute,count:n});if(windows.size>1000)for(const[k,v]of windows)if(v.minute<minute)windows.delete(k);return n>6}
export async function claimBudget(db,limit,now=Date.now()){
 if(!db)return false;const day=new Date(now).toISOString().slice(0,10);
 const result=await db.prepare('INSERT INTO director_budget (day, used) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET used = used + 1 WHERE used < ? RETURNING used').bind(day,limit).first();
 return !!result;
}
export async function handleDirector(request,env={},deps={}){
 if(request.method!=='POST')return json({error:'Use POST.'},405);
 const origin=request.headers.get('origin');if(origin&&origin!==new URL(request.url).origin)return json({error:'Same-origin requests only.'},403);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'Use JSON.'},415);
 if(Number(request.headers.get('content-length'))>2048)return json({error:'Request too large.'},413);
 let raw;try{const reader=request.body?.getReader();if(!reader)return json({error:'Missing body.'},400);let size=0,chunks=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>2048){await reader.cancel();return json({error:'Request too large.'},413)}chunks.push(value)}const bytes=new Uint8Array(size);let pos=0;for(const c of chunks){bytes.set(c,pos);pos+=c.length}raw=JSON.parse(new TextDecoder().decode(bytes))}catch{return json({error:'Invalid JSON.'},400)}
 if(!validState(raw))return json({error:'Invalid game statistics.'},400);
 const fallback=reason=>json({source:'local',reason,plan:localPlan(raw)});
 if(!env.GEMINI_API_KEY)return fallback('not_configured');
 if(limited(request.headers.get('cf-connecting-ip')||deps.ip,deps.now?.()??Date.now()))return fallback('rate_limited');
 const max=Math.min(50,Math.max(1,Number(env.AI_DAILY_LIMIT)||50));
 try{if(!await (deps.claimBudget?deps.claimBudget(max):claimBudget(env.DB,max)))return fallback('daily_limit')}catch{return fallback('budget_unavailable')}
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),deps.timeout??12000);
 let phase='fetch';try{
  const response=await (deps.fetch||fetch)('https://generativelanguage.googleapis.com/v1beta/interactions',{method:'POST',headers:{'x-goog-api-key':env.GEMINI_API_KEY,'Content-Type':'application/json','Api-Revision':'2026-05-20'},signal:abort.signal,body:JSON.stringify({model:env.GEMINI_MODEL||'gemini-helium',store:false,generation_config:{thinking_level:'minimal',max_output_tokens:400},system_instruction:'You are the kind sea director for The Scroll Sea, a fictional sailing game about doomscrolling. Use only supplied game statistics. Adapt a bounded current preset and featured reel category to player choices. One short, playful invitation under 110 characters; one nonjudgmental captain reflection under 240 characters, grounded in the actual statistics. Never shame, diagnose, claim to see browsing history, or invent a completed goal. Do not offer endless rewards. The physical game route must stay achievable. Return the required JSON only.',input:JSON.stringify(raw),response_format:{type:'text',mime_type:'application/json',schema}})});
  if(!response.ok)return fallback('provider_unavailable');phase='read';const data=await response.json();const text=(data.steps||[]).filter(s=>s.type==='model_output').flatMap(s=>s.content||[]).filter(c=>c.type==='text').map(c=>c.text).join('');let plan;try{plan=JSON.parse(text)}catch{return fallback('invalid_response')}
  if(!validPlan(plan)||Object.keys(plan).length!==4)return fallback('invalid_response');return json({source:'ai',provider:'gemini',plan});
 }catch(error){console.warn('Sea director unavailable',phase,error?.name);return fallback('connection_unavailable')}finally{clearTimeout(timer)}
}
