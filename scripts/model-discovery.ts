// Review observations only. Discovery never creates a canonical mapping or transfers evidence.
import { createHash } from 'node:crypto';
import { identityKey } from './import-guards';
export const CATALOGUE_URL = 'https://models.dev/api.json';
// First-party endpoints; reseller catalogues are inventoried separately, not treated as makers.
export const WATCHED_PROVIDERS = ['anthropic','openai','google','deepseek','moonshotai','xai','mistral','cohere','meta','alibaba','zai','zhipuai','minimax','stepfun','stepfun-ai','perplexity'];
type Model = {id:string; name:string; released_on?:string; source_ids:{modelsdev?:string;epoch?:string[];epoch_index?:string;lmarena?:string[]}};
export type Observation = {id:string; name:string; source:string; releasedOn?:string; [key:string]:any};
export function liveModelIds(html:string): Set<string> {
  // Match model detail links, including the older-version section; never infer deployment from main.
  const ids = new Set([...html.matchAll(/href=["'](?:https:\/\/normiemode\.com)?\/models\/([a-z0-9][a-z0-9-]*)\/?(?:[?#][^"']*)?["']/gi)].map(m=>m[1]));
  if(!/<h1\b[^>]*>\s*The models we track\s*<\/h1>/i.test(html) || !ids.size) throw new Error('Live model catalogue could not be verified');
  return ids;
}
export function discover(catalogue:any, models:Model[], live:Set<string>|null, previous:Record<string,any>, checkedAt:string, extra:Observation[]=[]) {
  if(!catalogue || typeof catalogue!=='object' || Array.isArray(catalogue) || !Object.values<any>(catalogue).some(p=>p?.models && Object.keys(p.models).length)) throw new Error('Empty or invalid models.dev catalogue');
  const mapped = new Map(models.filter(m=>m.source_ids.modelsdev).map(m=>[m.source_ids.modelsdev!,m]));
  const resolved=new Set(models.flatMap(m=>[m.source_ids.modelsdev,...(m.source_ids.epoch??[]).map(id=>`epoch/${id}`),m.source_ids.epoch_index?`epoch/index: ${m.source_ids.epoch_index}`:undefined,...(m.source_ids.lmarena??[]).map(id=>`lmarena/${identityKey(id)}`)].filter((id):id is string=>!!id)));
  const isResolved=(id:string)=>resolved.has(id.startsWith('lmarena/')?`lmarena/${identityKey(id.slice(8))}`:id);
  const observations:Observation[]=[...extra.filter(o=>!isResolved(o.id))];
  const mappingDrift:any[]=[];
  const providerCoverage=WATCHED_PROVIDERS.map(provider=>{
    const p=catalogue[provider];
    const valid=p?.models && typeof p.models==='object' && !Array.isArray(p.models) && Object.keys(p.models).length>0;
    if(valid) for(const [id,m] of Object.entries<any>(p.models)) {
      const key=`${provider}/${id}`;
      const canonical=mapped.get(key);
      if(canonical) {
        if(canonical.released_on && m.release_date && canonical.released_on!==m.release_date) mappingDrift.push({source:key,canonical:canonical.id,recordedRelease:canonical.released_on,sourceRelease:m.release_date,action:'Verify exact identity; do not transfer evidence'});
        continue;
      }
      if(!(m.modalities?.output??[]).includes('text')) continue;
      observations.push({id:key,name:m.name??id,source:CATALOGUE_URL,releasedOn:m.release_date,provider,providerDocumentation:p.doc,sourceStatus:m.status,variant:/preview|exp|highspeed|thinking|reasoning/i.test(id)?'variant-needs-review':'needs-scope-review'});
    }
    return {provider,status:valid?'observed':'missing-or-empty',models:valid?Object.keys(p.models).length:0};
  });
  const state={...previous};
  const seen=new Set<string>();
  for(const observation of observations) {
    seen.add(observation.id);
    const old=state[observation.id];
    const fingerprint=createHash('sha256').update(JSON.stringify({id:observation.id,name:observation.name,releasedOn:observation.releasedOn,sourceStatus:observation.sourceStatus})).digest('hex');
    // A changed identity reopens a dismissal. Older dismissals without a fingerprint need re-review.
    const status=old?.status==='dismissed' && old.fingerprint===fingerprint?'dismissed':'needs-provider-verification';
    state[observation.id]={...old,...observation,fingerprint,firstSeen:old?.firstSeen??checkedAt,lastSeen:checkedAt,status};
  }
  const candidates=Object.values<any>(state).filter(c=>!isResolved(c.id)&&c.status!=='dismissed').map(c=>({...c,observedThisRun:seen.has(c.id),daysUnresolved:Math.max(0,Math.floor((Date.parse(checkedAt)-Date.parse(c.firstSeen))/86400000))})).sort((a,b)=>a.firstSeen.localeCompare(b.firstSeen)||a.id.localeCompare(b.id));
  const recentSince=new Date(Date.parse(checkedAt)-90*86400000).toISOString().slice(0,10);
  for(const candidate of candidates) candidate.reviewBand=!candidate.releasedOn?'date-needs-verification':candidate.releasedOn>=recentSince?'recent-release':'historical-coverage';
  const reviewQueue=candidates.filter(c=>c.reviewBand!=='historical-coverage');
  const prepared=models.filter(m=>live && !live.has(m.id)).map(m=>({id:m.id,name:m.name,source:m.source_ids.modelsdev??null}));
  return {state,candidates,reviewQueue,mappingDrift,providerCoverage,otherCatalogueProviders:Object.entries<any>(catalogue).filter(([id])=>!WATCHED_PROVIDERS.includes(id)).map(([id,p])=>({id,name:p.name,models:Object.keys(p.models??{}).length,action:'Review provider scope; may be a reseller'})),coverage:{liveVerified:live!==null,liveModels:live?[...live].sort():null,preparedUnpublished:live?prepared:null,liveOnly:live?[...live].filter(id=>!models.some(m=>m.id===id)).sort():null,unverifiedObservations:candidates.length,priorityReviewObservations:reviewQueue.length,historicalObservations:candidates.length-reviewQueue.length,overdueCandidates:reviewQueue.filter(c=>c.daysUnresolved>7).length,scope:'Configured first-party models.dev providers plus unmapped Epoch and top-60 overall LMArena observations; not an exhaustive provider-release survey'}};
}
