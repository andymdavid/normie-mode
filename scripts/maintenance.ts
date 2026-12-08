// Read-only checks and quarantined review packages; this command never publishes or calls models.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { loadGraph } from '../src/lib/graph';
import { demandByIntent } from '../src/lib/demand';
import { discover, liveModelIds, CATALOGUE_URL } from './model-discovery';
const mode = process.argv[2] ?? 'daily';
if (!['daily','weekly','monthly'].includes(mode)) throw new Error('Choose daily, weekly or monthly');
const directory = resolve(process.env.NORMIE_REPORT_DIR ?? '.maintenance');
mkdirSync(directory, {recursive:true});
const statePath = join(directory,'state.json');
const state: any = existsSync(statePath) ? JSON.parse(readFileSync(statePath,'utf8')) : { candidates:{}, pageHashes:{} };
state.candidates ??= {}; state.pageHashes ??= {};
const report: any = { mode, checkedAt:new Date().toISOString(), health:[], findings:[], candidates:[], checks:[], publicationBlocked:true, coverageComplete:false };
const g = loadGraph();
const age = (date:string) => Math.floor((Date.now()-Date.parse(date))/86400000);
const hash = (value:any) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
function run(args:string[]) {
  const result = execFileSync('npm',args,{encoding:'utf8',timeout:600_000,maxBuffer:20*1024*1024});
  report.checks.push({command:['npm',...args].join(' '),output:result}); return result;
}
async function get(url:string) {
  const res = await fetch(url,{signal:AbortSignal.timeout(30_000)});
  if(!res.ok) throw new Error(`${url}: HTTP ${res.status}`); return res;
}
try {
 if(mode==='daily') {
  for(const path of ['/healthz','/','/best-ai-for/coding','/models','/tests/spreadsheet-questions','/datasets/spreadsheet-questions.json']) {
    try { const r=await get(`https://normiemode.com${path}`); const text=await r.text();
      if(!text.length || (path==='/healthz'&&text.trim()!=='ok') || (path.endsWith('.json')&&!text.trim().startsWith('{'))) throw new Error('Unexpected response body');
      report.health.push({path,ok:true});
    } catch(e) { report.health.push({path,ok:false,error:(e as Error).message}); }
  }
  report.sourceFreshness=[];
  for(const name of ['epoch','modelsdev','lmarena']) {
    const d=JSON.parse(readFileSync(`data/${name}.json`,'utf8'));
    report.sourceFreshness.push({source:name,retrievedAt:d.meta.retrieved_at,asOf:d.meta.as_of??null,fresh:age(d.meta.retrieved_at)<=7&&(!d.meta.as_of||age(d.meta.as_of)<=14)});
    if(age(d.meta.retrieved_at)>7) report.findings.push(`${name} accepted snapshot is ${age(d.meta.retrieved_at)} days old`);
    if(d.meta.as_of&&age(d.meta.as_of)>14) report.findings.push(`${name} underlying data is ${age(d.meta.as_of)} days old`);
  }
  report.evidenceFresh=report.sourceFreshness.every((s:any)=>s.fresh);
  let live:Set<string>|null=null;
  try { live=liveModelIds(await (await get('https://normiemode.com/models')).text()); }
  catch(e) { report.findings.push(`Live catalogue unavailable: ${(e as Error).message}`); }
  const catalogue:any=await (await get(CATALOGUE_URL)).json();
  const extraPath=join(directory,'import-discoveries.json');
  let extra:any[]=[];
  if(existsSync(extraPath)) {
    const imported=JSON.parse(readFileSync(extraPath,'utf8'));
    report.discoverySources=imported.sources.filter((s:any)=>s.source!=='modelsdev');
    if(age(imported.checkedAt)<=1) extra=imported.observations;
    else report.findings.push('Epoch/LMArena discovery observations are stale; run import before daily maintenance');
  } else report.findings.push('Epoch/LMArena discovery observations unavailable; run import before daily maintenance');
  const discovery=discover(catalogue,[...g.models.values()],live,state.candidates,report.checkedAt,extra);
  state.candidates=discovery.state;
  const {state:discoveryState,...visible}=discovery;
  Object.assign(report,visible);
  report.discoverySources ??= [];
  report.discoverySources.push({source:'modelsdev',url:CATALOGUE_URL,checkedAt:report.checkedAt,status:'ok'});
  report.coverageComplete=live!==null && discovery.providerCoverage.every(p=>p.status==='observed') && ['epoch','lmarena'].every(source=>report.discoverySources.some((s:any)=>s.source===source&&s.status==='ok'&&age(s.checkedAt)<=1));
  if(!report.coverageComplete) report.findings.push('Discovery coverage incomplete: inspect live catalogue, provider coverage and source receipts');
  if(discovery.coverage.preparedUnpublished?.length) report.findings.push(`${discovery.coverage.preparedUnpublished.length} prepared models are not visible on the live site`);
  if(discovery.reviewQueue.length) report.findings.push(`${discovery.reviewQueue.length} recent or undated source observations need review; ${discovery.coverage.historicalObservations} older observations retained separately (not distinct model counts)`);
  if(discovery.coverage.overdueCandidates) report.findings.push(`${discovery.coverage.overdueCandidates} discovery candidates unresolved for more than seven days`);

 }
 for(const plan of g.plans.values()) if(age(plan.checked_on)>30) report.findings.push(`${plan.app} plans overdue: ${age(plan.checked_on)} days since verification`);
 if(mode==='weekly') {
  run(['run','build']); run(['test']); run(['run','test:site']); run(['exec','--','tsx','scripts/seo-audit.ts']);
  // Source pages are observations: HTTP success/change does not count as plan verification.
  const urls=new Set<string>();
  for(const plan of g.plans.values()) for(const url of JSON.stringify(plan).match(/https?:[^"\s]+/g)??[]) urls.add(url);
  report.planObservations=[];
  for(const url of urls) {
    try { const html=await (await get(url)).text(); const digest=hash(html);
      report.planObservations.push({url,reachable:true,changed:state.pageHashes[url]!==digest,requiresHumanVerification:true}); state.pageHashes[url]=digest;
    } catch(e) {report.planObservations.push({url,reachable:false,error:(e as Error).message});}
  }
  const referenceUrls = [...new Set([...g.sources.values()].map(s=>s.url).concat([...g.tests.values()].map(t=>t.url)))];
  report.referenceLinks = await Promise.all(referenceUrls.map(async url => {
    try { await get(url.startsWith('/') ? `https://normiemode.com${url}` : url); return {url,reachable:true}; }
    catch(error) { return {url,reachable:false,error:(error as Error).message}; }
  }));
  report.evaluationEstimates=[];
  for(const suite of ['spreadsheet-questions','messy-spreadsheet-questions','unusual-transactions']) report.evaluationEstimates.push({suite,estimate:run(['run','eval','--','--suite',suite,'--dry-run'])});
  report.citationChecks='Use docs/seo/citation-prompts-v1.yaml unchanged. Consumer-product observations require a fresh web-enabled conversation and exact engine/tier/model/date/answer/citations; API substitutes are separate. No automated paid calls.';
 }
 if(mode==='monthly') {
  run(['run','demand']);
  report.gaps=demandByIntent().intents.filter(x=>x.intent.scope==='in'&&x.intent.coverage!=='covered').map(x=>({task:x.intent.id,label:x.intent.label,coverage:x.intent.coverage,interestShare:x.share,score:x.score})).sort((a,b)=>b.score-a.score);
  report.findings.push('Demand is autocomplete interest, not search volume. Review gaps before drafting tests/pages.');
 }
 state[`${mode}LastSuccess`]=report.checkedAt;
} catch(e) { report.error=(e as Error).message; process.exitCode=1; }
const semantic=(value:any):any=>Array.isArray(value)?value.map(semantic):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).filter(([key])=>!['checkedAt','lastSeen','daysUnresolved','retrievedAt'].includes(key)).map(([key,v])=>[key,semantic(v)])):value;
const stable=semantic(report);
report.changed=state[`${mode}ReportHash`]!==hash(stable); state[`${mode}ReportHash`]=hash(stable);
const latest=join(directory,`${mode}-latest.json`);
writeFileSync(latest,JSON.stringify(report,null,2)+'\n'); writeFileSync(statePath,JSON.stringify(state,null,2)+'\n');
console.log(JSON.stringify({mode,changed:report.changed,health:report.health,findings:report.findings,candidates:report.candidates.length,report:latest,error:report.error}));
