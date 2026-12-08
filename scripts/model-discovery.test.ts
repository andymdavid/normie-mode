import {describe,it,expect} from 'vitest';
import {discover,liveModelIds,WATCHED_PROVIDERS} from './model-discovery';
const at='2026-12-08T00:00:00Z';
const text=(name:string,release_date?:string)=>({name,release_date,modalities:{output:['text']}});
const catalogue=():Record<string,{models:Record<string,ReturnType<typeof text>>}>=>Object.fromEntries(WATCHED_PROVIDERS.map(p=>[p,{models:{old:text('Older','2020-01-01')}}]));
const model={id:'prepared',name:'Prepared',released_on:'2026-11-01',source_ids:{modelsdev:'openai/prepared'}};
describe('review-only model discovery',()=>{
 it('reports unpublished prepared models even when the draft mapping already exists',()=>{
  const c=catalogue();c.openai.models={prepared:text('Prepared','2026-11-01')};
  const r=discover(c,[model],new Set(['old-live']),{},at);
  expect(r.coverage.preparedUnpublished).toEqual([{id:'prepared',name:'Prepared',source:'openai/prepared'}]);
  expect(r.coverage.liveOnly).toEqual(['old-live']);
  expect(r.candidates.some(c=>c.id==='openai/prepared')).toBe(false);
  expect(discover(c,[model],null,{},at).coverage.preparedUnpublished).toBeNull();
 });
 it('finds additional makers, undated and older models without collapsing variants or resellers',()=>{
  const c:any=catalogue();c.xai.models={grok:text('Grok'), 'grok-reasoning':text('Grok reasoning')};c.reseller={models:{grok:text('Resold Grok')}};
  const r=discover(c,[],new Set(),{},at);
  expect(r.candidates.filter(c=>c.provider==='xai').map(c=>c.id)).toEqual(['xai/grok','xai/grok-reasoning']);
  expect(r.candidates.some(c=>c.id==='mistral/old')).toBe(true);
  expect(r.reviewQueue.some(c=>c.id==='mistral/old')).toBe(false);
  expect(r.reviewQueue.some(c=>c.id==='xai/grok')).toBe(true);
  expect(r.candidates.some(c=>c.id==='reseller/grok')).toBe(false);
  expect(r.otherCatalogueProviders[0].id).toBe('reseller');
 });
 it('retains unresolved discoveries when missing from later source responses; changed identities reopen dismissal',()=>{
  const c=catalogue();const first=discover(c,[],null,{},'2026-11-01T00:00:00Z');
  const prev=first.state;prev['openai/old'].status='dismissed';
  expect(discover(c,[],null,prev,at).candidates.some(c=>c.id==='openai/old')).toBe(false);
  c.openai.models.old=text('Changed','2026-12-01');
  const next=discover(c,[],null,prev,at);
  expect(next.candidates.find(c=>c.id==='openai/old')?.status).toBe('needs-provider-verification');
  delete c.xai;
  const missing=discover(c,[],null,next.state,at);
  expect(missing.candidates.find(c=>c.id==='xai/old')).toMatchObject({observedThisRun:false,daysUnresolved:37});
  expect(missing.providerCoverage.find(c=>c.provider==='xai')?.status).toBe('missing-or-empty');
 });
 it('keeps exact-version drift separate and preserves distinct evidence-source observations',()=>{
  const c=catalogue();c.openai.models={prepared:text('Successor','2026-12-01')};
  const r=discover(c,[model],new Set(['prepared']),{},at,[{id:'epoch/new_max',name:'new_max',source:'https://epoch.ai/benchmarks'},{id:'lmarena/New (High)',name:'New (High)',source:'https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset'}]);
  expect(r.mappingDrift[0]).toMatchObject({canonical:'prepared',sourceRelease:'2026-12-01'});
  expect(r.candidates.filter(c=>c.id.startsWith('epoch/')||c.id.startsWith('lmarena/'))).toHaveLength(2);
 });
 it('fails visibly for empty catalogues and unrecognised live-page responses',()=>{
  expect(()=>discover({},[],null,{},at)).toThrow('Empty');
  expect(()=>liveModelIds('<h1>Access denied</h1>')).toThrow('could not be verified');
  expect([...liveModelIds('<h1>The models we track</h1><a href="/models/current">A</a><a href="/models/older/">B</a>')]).toEqual(['current','older']);
 });
});
