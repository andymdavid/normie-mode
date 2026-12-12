import {createHash} from 'node:crypto';
import type {Database} from 'bun:sqlite';
import {openVoteStore} from './discovery-votes';

type Item={id:string;title:string};
type Config={apiKey:string;from:string};
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const hash=(text:string)=>createHash('sha256').update(text).digest('hex');
export function savedListEmailHandler(db:Database,items:Item[],config:Config,transport:typeof fetch=fetch){
 db.exec(`CREATE TABLE IF NOT EXISTS list_email_requests (id TEXT PRIMARY KEY,fingerprint TEXT NOT NULL,recipient TEXT NOT NULL,network TEXT NOT NULL,created INTEGER NOT NULL,status TEXT NOT NULL,attempted INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS email_recipient ON list_email_requests(recipient,created);
 CREATE INDEX IF NOT EXISTS email_network ON list_email_requests(network,created);`);
 const byId=new Map(items.map(item=>[item.id,item]));
 const salt=db.query('SELECT value FROM meta WHERE key=?').get('salt').value;
 return async(request:Request)=>{
  if(request.method==='GET')return json({available:true});
  if(request.method!=='POST')return json({error:'Method not allowed.'},405);
  const url=new URL(request.url),origin=request.headers.get('origin');
  if(origin!==url.origin&&!(origin==='https://normiemode.com'&&['normiemode.com','www.normiemode.com'].includes((request.headers.get('x-forwarded-host')||url.hostname).split(':')[0])))return json({error:'Request origin is not allowed.'},403);
  if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'Expected JSON.'},415);
  const text=await request.text();if(text.length>10000)return json({error:'Request too large.'},413);
  let body;try{body=JSON.parse(text);}catch{return json({error:'Invalid request.'},400);}
  if(!body||typeof body.email!=='string'||body.email.length>254||!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(body.email)||!Array.isArray(body.ids)||!body.ids.length||body.ids.length>50||body.ids.some((id:unknown)=>typeof id!=='string'||!byId.has(id))||typeof body.requestId!=='string'||!/^([a-f0-9]{8}-)([a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(body.requestId))return json({error:'Enter a valid email address and save at least one example.'},400);
  const ids:string[]=[...new Set<string>(body.ids)].sort(),email=body.email.trim(),now=Date.now();
  const recipient=hash(salt+'email:'+email.toLowerCase()),network=hash(salt+'mail-network:'+(request.headers.get('x-forwarded-for')?.split(',')[0].trim()||'local'));
  const fingerprint=hash(JSON.stringify({email,ids})),key=hash(body.requestId);
  const claim=db.transaction(()=>{
   db.query('DELETE FROM list_email_requests WHERE created<?').run(now-7*86400000);
   const prior=db.query('SELECT * FROM list_email_requests WHERE id=?').get(key);
   if(prior){if(prior.fingerprint!==fingerprint)return 'conflict';if(now-prior.created>=86400000)return 'expired';if(prior.status==='accepted')return 'accepted';if(now-prior.attempted<30000)return 'busy';db.query('UPDATE list_email_requests SET attempted=? WHERE id=?').run(now,key);return 'retry';}
   const count=(column:string,value:string)=>db.query(`SELECT COUNT(*) AS n FROM list_email_requests WHERE ${column}=? AND created>?`).get(value,now-3600000).n;
   if(count('recipient',recipient)>=3||count('network',network)>=10||db.query('SELECT COUNT(*) AS n FROM list_email_requests WHERE created>?').get(now-3600000).n>=100)return 'limited';
   db.query('INSERT INTO list_email_requests VALUES (?,?,?,?,?,?,?)').run(key,fingerprint,recipient,network,now,'pending',now);return 'new';
  })();
  if(claim==='conflict')return json({error:'This request changed. Please submit your list again.'},409);
  if(claim==='expired')return json({error:'This request expired. Please refresh and try again.'},410);
  if(claim==='busy')return json({error:'Your email request is still processing. Please wait 30 seconds before trying again.'},429);
  if(claim==='limited')return json({error:'Too many email requests. Please try again later.'},429);
  if(claim==='accepted')return json({queued:true});
  const lines=ids.map(id=>`${byId.get(id)!.title}\nhttps://normiemode.com/preview/discover/${encodeURIComponent(id)}`);
  try{
   const response=await transport('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${config.apiKey}`,'Content-Type':'application/json','Idempotency-Key':`normie-saved-list/${key}`},body:JSON.stringify({from:config.from,to:[email],subject:'Your saved AI agent use cases',text:`Your saved examples from Normie Mode:\n\n${lines.join('\n\n')}\n\nYou requested this list on normiemode.com.`}),signal:AbortSignal.timeout(10000)});
   if(!response.ok)throw Error('Email provider rejected request');
   const result=await response.json();if(typeof result.id!=='string')throw Error('Email provider returned no message ID');
   db.query('UPDATE list_email_requests SET status=? WHERE id=?').run('accepted',key);
   return json({queued:true});
  }catch{return json({error:'Your list could not be emailed right now. Please try again or copy the links.'},502);}
 };
}
let handlerPromise:Promise<ReturnType<typeof savedListEmailHandler>>|undefined;
export async function discoveryEmail(request:Request){
 const path=process.env.VOTES_DATABASE_PATH,apiKey=process.env.RESEND_API_KEY,from=process.env.SAVED_LIST_FROM;
 if(!path||!apiKey||!from)return request.method==='GET'?json({available:false}):json({error:'Email delivery is not available yet. You can copy your saved links.'},503);
 try{
  handlerPromise??=(async()=>{const {readFileSync}=await import('node:fs');const items=JSON.parse(readFileSync(new URL('../data/discovery-review.json',import.meta.url),'utf8')).items as Item[];return savedListEmailHandler(await openVoteStore(path),items,{apiKey,from});})();
  return await(await handlerPromise)(request);
 }catch{handlerPromise=undefined;return request.method==='GET'?json({available:false}):json({error:'Email delivery is temporarily unavailable.'},503);}
}
