import { createHash } from 'node:crypto';
import { z } from 'zod';

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const date = z.iso.datetime();
const url = z.url().refine(v => ['https:', 'http:'].includes(new URL(v).protocol), 'HTTP(S) URL required');
export const discoverySchema = z.object({
  route: z.enum(['web-search','directory','community','submission','followed-link','revisit']),
  query: text.nullable(), referrer: url.nullable(),
}).strict();
export const tryYourselfSchema = z.object({
  tool: text, prerequisites: z.array(text).min(1), setup: z.array(text).min(1),
  resources: z.array(z.object({label:text,url}).strict()),
  prompts: z.array(z.object({label:text,text}).strict()).min(1),
  expectedOutput: text, reviewBefore: z.array(text).min(1),
  basis: z.enum(['source-instructions','editorial-adaptation']), sourceIds: z.array(slug).min(1),
  verification: z.discriminatedUnion('status',[
    z.object({status:z.literal('not-tested')}).strict(),
    z.object({status:z.literal('tested'),testedAt:date,environment:text,evidenceUrl:url,result:text}).strict(),
  ]),
}).strict();
export const sourceSchema = z.object({
  id: slug, url, title: text, author: text, publishedAt: z.string().nullable(),
  retrievedAt: date, text: text, transport: z.enum(['http', 'browser', 'web-reader']),
  origin: text, // One original account can be repeated at several URLs.
  kind: z.enum(['first-person', 'template', 'report', 'discussion']),
  discovery: discoverySchema.optional(),
}).strict();
export const caseSchema = z.object({
  id: slug, revision: z.number().int().positive(), useCase: slug, intent: text,
  audience: z.enum(['everyday-life', 'small-business']), title: text, summary: text,
  context: text, mechanism: text, result: text,
  tools: z.array(text).min(1), requirements: z.array(text).min(1),
  limitations: z.array(text), steps: z.array(text),
  evidence: z.array(z.object({sourceId: slug, anchor: text, supports: text}).strict()).min(1),
  aiRole: z.enum(['built-with-ai', 'runs-with-ai', 'unclear']).default('unclear'),
  outcome: z.enum(['success-reported', 'mixed', 'failure-reported', 'not-run']),
  effort: z.enum(['chat', 'connected-app', 'technical-setup', 'unknown']),
  cost: text.nullable(), setupMinutes: z.number().positive().nullable(),
  artifact: z.object({ url, label: text, permission: z.enum(['link-only', 'reuse-cleared']) }).strict().nullable(),
  tryYourself: tryYourselfSchema.optional(),
  review: z.object({ assessor: text, assessedAt: date, sourceFit: z.enum(['adequate', 'weak', 'conflicting']),
    note: text, suggestedTreatment: z.enum(['discovery', 'case', 'investigate', 'exclude']) }).strict(),
}).strict();
export const batchSchema = z.object({ id: slug, observedAt: date, sources: z.array(sourceSchema), cases: z.array(caseSchema) }).strict();
export type Source = z.infer<typeof sourceSchema>;
export type Case = z.infer<typeof caseSchema>;
export type Batch = z.infer<typeof batchSchema>;
export type Entry = { record: Case; sourceVersions: Record<string, string>; observedAt: string; digest: string };
export type State = { version: 1; batches: Record<string,string>; sources: Record<string, Source[]>; cases: Record<string,Entry[]> };
export const emptyState = (): State => ({version:1,batches:{},sources:{},cases:{}});
export const hash = (v: unknown) => createHash('sha256').update(JSON.stringify(v)).digest('hex');
export const normalize = (v: string) => v.normalize('NFKC').replace(/\s+/g,' ').trim().toLowerCase();
export function canonicalUrl(value: string) {
  const u = new URL(value); u.hash='';
  for(const key of [...u.searchParams.keys()]) if(/^(utm_|fbclid$|gclid$)/.test(key))u.searchParams.delete(key);
  u.searchParams.sort(); u.pathname=u.pathname.replace(/\/$/,'')||'/'; return u.href;
}
export function latest(state:State) { return Object.values(state.cases).map(v=>v[v.length-1]!); }
export function applyBatch(input: unknown, original: State) {
  const batch=batchSchema.parse(input); const state:State=structuredClone(original);
  const digest=hash(batch); const counts={added:0,updated:0,unchanged:0,sourceUpdates:0};
  if(state.batches[batch.id]) {
    if(state.batches[batch.id]!==digest)throw Error(`Batch ${batch.id} changed: use a new batch ID`);
    return {state,counts,replayed:true};
  }
  const sourceIds=new Set<string>(); const caseIds=new Set<string>();
  for(const s of batch.sources) {
    if(sourceIds.has(s.id))throw Error(`Repeated source ID ${s.id}`); sourceIds.add(s.id);
    if(Date.parse(s.retrievedAt)>Date.parse(batch.observedAt))throw Error('Source retrieval is after batch observation');
    const versions=state.sources[s.id]??=[]; const prior=versions.at(-1);
    if(prior && (canonicalUrl(prior.url)!==canonicalUrl(s.url)||prior.origin!==s.origin))throw Error(`Source identity changed: ${s.id}`);
    if(!prior||hash(prior)!==hash(s)){versions.push(s);counts.sourceUpdates++;}
  }
  const urls=new Map<string,string>();
  for(const [id,versions] of Object.entries(state.sources)) {
    const key=canonicalUrl(versions.at(-1)!.url);const existing=urls.get(key);
    if(existing&&existing!==id)throw Error(`Duplicate source URL: ${existing}, ${id}`); urls.set(key,id);
  }
  for(const c of batch.cases) {
    if(caseIds.has(c.id))throw Error(`Repeated case ID ${c.id}`);caseIds.add(c.id);
    if(Date.parse(c.review.assessedAt)>Date.parse(batch.observedAt))throw Error('Review is after batch observation');
    const sourceVersions:Record<string,string>={};
    for(const evidence of c.evidence) {
      const s=state.sources[evidence.sourceId]?.at(-1); if(!s)throw Error(`Missing source ${evidence.sourceId}`);
      if(!normalize(s.text).includes(normalize(evidence.anchor)))throw Error(`Anchor missing from ${s.id}: ${c.id}`);
      sourceVersions[s.id]=hash(s);
    }
    const versions=state.cases[c.id]??=[];const prior=versions.at(-1);
    if(c.tryYourself) {
      for(const id of c.tryYourself.sourceIds) if(!sourceVersions[id])throw Error(`Try it yourself source is not cited by case: ${id}`);
      if(c.tryYourself.verification.status==='tested'&&Date.parse(c.tryYourself.verification.testedAt)>Date.parse(batch.observedAt))throw Error('Guidance test is after batch observation');
    }
    if(prior&&(prior.record.useCase!==c.useCase||prior.record.intent!==c.intent))throw Error(`Intent identity changed: ${c.id}; split explicitly`);
    // Pin the entire evidence version: a changed source requires reassessment.
    const recordDigest=hash({record:c,sourceVersions});
    if(prior?.digest===recordDigest){counts.unchanged++;continue;}
    if(prior&&c.revision<=prior.record.revision)throw Error(`Changed case ${c.id} requires a higher revision`);
    if(!prior&&c.revision!==1)throw Error(`New case ${c.id} must start at revision 1`);
    versions.push({record:c,sourceVersions,observedAt:batch.observedAt,digest:recordDigest});
    counts[prior?'updated':'added']++;
  }
  // One stable intent key per use case, distinct permissions/actions require distinct keys.
  const intents=new Map<string,string>();
  for(const {record:c} of latest(state)) {
    const existing=intents.get(c.useCase);if(existing&&existing!==c.intent)throw Error(`Conflicting intent for ${c.useCase}`);intents.set(c.useCase,c.intent);
  }
  state.batches[batch.id]=digest;return {state,counts,replayed:false};
}
export function proposal(entry:Entry,state:State,asOf:string) {
  const c=entry.record;const reasons:string[]=[];
  const sources=c.evidence.map(e=>state.sources[e.sourceId]!.find(s=>hash(s)===entry.sourceVersions[e.sourceId])!);
  let treatment=c.review.suggestedTreatment;
  if(c.review.sourceFit!=='adequate'){treatment='investigate';reasons.push(`Evidence is ${c.review.sourceFit}`);}
  if(sources.some(s=>hash(state.sources[s.id]!.at(-1))!==entry.sourceVersions[s.id])) {treatment='investigate';reasons.push('Source changed since this assessment');}
  if(sources.some(s=>Date.parse(asOf)-Date.parse(s.retrievedAt)>30*86400000)){treatment='investigate';reasons.push('Evidence retrieval is over 30 days old; recheck before release');}
  if(c.outcome==='not-run'&&treatment==='case'){treatment='discovery';reasons.push('Available approach; no attempt recorded');}
  if(c.review.suggestedTreatment==='exclude'){treatment='exclude';reasons.push('Explicit editorial exclusion retained');}
  reasons.push('Editorial draft: human publication review required');
  if(c.cost===null)reasons.push('Cost unknown');if(c.setupMinutes===null)reasons.push('Setup time unknown');
  if(!c.artifact||c.artifact.permission==='link-only')reasons.push('No cleared visual artifact');
  return {treatment,reasons,sourceLabel:sources.every(s=>s.kind==='template')?'Published template':c.outcome==='not-run'?'Approach described':'Source-reported attempt',publication:'draft' as const};
}
export function catalogue(state:State,asOf:string) {
  return latest(state).map(e=>({...e.record,proposal:proposal(e,state,asOf),sourceRecords:[...new Map(e.record.evidence.map(ev=>{const source=state.sources[ev.sourceId]!.find(s=>hash(s)===e.sourceVersions[ev.sourceId])!;return [source.id,source] as const;})).values()],historyCount:state.cases[e.record.id]!.length}));
}
export function useCases(state:State,asOf:string) {
  const groups=new Map<string,ReturnType<typeof catalogue>>();
  for(const c of catalogue(state,asOf)){const group=groups.get(c.useCase)??[];group.push(c);groups.set(c.useCase,group);}
  return [...groups].map(([id,examples])=>({id,intent:examples[0]!.intent,examples:examples.map(e=>e.id),
    originalAccounts:new Set(examples.flatMap(e=>e.sourceRecords.map(s=>s.origin))).size,
    approaches:[...new Set(examples.flatMap(e=>e.tools))],
    nextAction:examples.some(e=>e.proposal.treatment==='investigate')?'Resolve evidence questions':'Review proposed content',
  }));
}
