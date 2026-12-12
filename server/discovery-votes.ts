import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { isAbsolute } from 'node:path';
import type { Database } from 'bun:sqlite';

// A configured absolute path on a persistent volume is required. Never silently
// create a database in the deployment's disposable application directory.
export async function openVoteStore(path:string) {
 if(!isAbsolute(path))throw Error('VOTES_DATABASE_PATH must be absolute and on a persistent volume');
 const {Database}=await import('bun:sqlite');
 const db=new Database(path,{create:true});
 db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS meta(key TEXT PRIMARY KEY,value TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS voters(id TEXT PRIMARY KEY,network TEXT NOT NULL,created INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS voters_network ON voters(network,created);
 CREATE TABLE IF NOT EXISTS votes(case_id TEXT NOT NULL,voter TEXT NOT NULL,PRIMARY KEY(case_id,voter));
 CREATE TABLE IF NOT EXISTS vote_events(voter TEXT NOT NULL,created INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS events_voter ON vote_events(voter,created);`);
 db.query('INSERT OR IGNORE INTO meta VALUES (?,?)').run('salt',randomBytes(32).toString('hex'));
 return db;
}
const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
const headers={'Cache-Control':'private, no-store','Vary':'Cookie','Content-Type':'application/json'};
const json=(data:unknown,status=200,extra:Record<string,string>={})=>new Response(JSON.stringify(data),{status,headers:{...headers,...extra}});
export function voteHandler(db:Database,ids:Set<string>) {
 const salt=db.query('SELECT value FROM meta WHERE key=?').get('salt').value;
 return async(request:Request)=>{
  const url=new URL(request.url);
  if(!['GET','POST'].includes(request.method))return json({error:'Method not allowed'},405,{'Allow':'GET, POST'});
  if(request.method==='POST'){
   const origin=request.headers.get('origin');
   if(origin!==url.origin&&!(origin==='https://normiemode.com'&&['normiemode.com','www.normiemode.com'].includes((request.headers.get('x-forwarded-host')||url.hostname).split(':')[0])))return json({error:'Request origin is not allowed'},403);
   if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'Expected JSON'},415);
  }
  const now=Date.now();
  const cookie=request.headers.get('cookie')?.match(/(?:^|;\s*)normie_voter=([a-f0-9-]{36})(?:;|$)/)?.[1];
  let voter=cookie&&db.query('SELECT id FROM voters WHERE id=?').get(digest(cookie))?cookie:undefined;
  let setCookie:Record<string,string>={};
  if(!voter){
   if(request.method==='POST')return json({error:'Refresh the page before voting'},401);
   const network=digest(salt+(request.headers.get('x-forwarded-for')?.split(',')[0].trim()||'local'));
   if(db.query('SELECT COUNT(*) AS n FROM voters WHERE network=? AND created>?').get(network,now-3600000).n>=30)return json({error:'Too many voting sessions. Try again later.'},429);
   voter=randomUUID();db.query('INSERT INTO voters VALUES (?,?,?)').run(digest(voter),network,now);
   const secure=url.protocol==='https:'||request.headers.get('x-forwarded-proto')==='https';
   setCookie={'Set-Cookie':`normie_voter=${voter}; Path=/api/discovery/votes; HttpOnly; SameSite=Lax; Max-Age=31536000${secure?'; Secure':''}`};
  }
  if(request.method==='POST'){
   const text=await request.text();if(text.length>1024)return json({error:'Request too large'},413);
   let body;try{body=JSON.parse(text);}catch{return json({error:'Invalid JSON'},400);}
   if(!body||!ids.has(body.id)||typeof body.voted!=='boolean')return json({error:'Invalid vote'},400);
   const key=digest(voter);
   const result=db.transaction(()=>{
    db.query('DELETE FROM vote_events WHERE created<?').run(now-60000);
    if(db.query('SELECT COUNT(*) AS n FROM vote_events WHERE voter=?').get(key).n>=20)return false;
    db.query('INSERT INTO vote_events VALUES (?,?)').run(key,now);
    if(body.voted)db.query('INSERT OR IGNORE INTO votes VALUES (?,?)').run(body.id,key);
    else db.query('DELETE FROM votes WHERE case_id=? AND voter=?').run(body.id,key);
    return true;
   })();
   if(!result)return json({error:'Too many votes. Try again in a minute.'},429);
  }
  const counts=Object.fromEntries([...ids].map(id=>[id,0]));
  for(const row of db.query('SELECT case_id, COUNT(*) AS n FROM votes GROUP BY case_id').all())if(ids.has(row.case_id))counts[row.case_id]=row.n;
  const voted=db.query('SELECT case_id FROM votes WHERE voter=?').all(digest(voter)).map(r=>r.case_id).filter(id=>ids.has(id));
  return json({counts,voted},200,setCookie);
 };
}
let handler:ReturnType<typeof voteHandler>|undefined;
export async function discoveryVotes(request:Request) {
 const path=process.env.VOTES_DATABASE_PATH;
 if(!path)return json({error:'Voting is not available yet.'},503);
 try{
  if(!handler){
   const {readFileSync}=await import('node:fs');
   const catalogue=JSON.parse(readFileSync(new URL('../data/discovery-browse.json',import.meta.url),'utf8'));
   const ids=new Set<string>(Object.keys(catalogue.items));
   handler=voteHandler(await openVoteStore(path),ids);
  }
  return await handler(request);
 }catch(error){console.error('Discovery vote storage unavailable:',error instanceof Error?error.message:'unknown');return json({error:'Voting is temporarily unavailable.'},503);}
}
