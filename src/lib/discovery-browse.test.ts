import {describe,it,expect} from 'vitest';
import {validateBrowse,browseMeta,latestAdditions,isNew,matchScore,selectItems,searchText} from './discovery-browse';
import {reviewEntries} from './discovery-review';
const entries=reviewEntries();
const items=entries.map(c=>({id:c.id,audience:c.audience,...browseMeta(c.id),text:searchText(c)}));
const state={q:'',category:'',agent:'',view:'all'};
describe('discovery browsing',()=>{
 it('selects the latest ten by catalogue addition date, with stable ties and no featured repeat',()=>{
  const dated=Array.from({length:13},(_,i)=>({id:String(i),addedAt:`2026-12-${String(i+1).padStart(2,'0')}T00:00:00Z`}));
  expect(latestAdditions(dated,'12').map(c=>c.id)).toEqual(['11','10','9','8','7','6','5','4','3','2']);
  expect(latestAdditions([{id:'first',addedAt:'2026-12-01'},{id:'second',addedAt:'2026-12-01'},{id:'unknown',addedAt:''}]).map(c=>c.id)).toEqual(['first','second']);
 });
 it('requires complete browsing metadata before publishing a new case',()=>{expect(validateBrowse(entries)).toEqual([]);expect(validateBrowse([{...entries[0],id:'missing'}])).toContain('missing: missing discovery browsing metadata');});
 it('finds jobs through synonyms, full article details, word order and a typing error',()=>{
  for(const [query,id] of [['holiday booking','cealicu-munich-london-flight-test'],['tutoring','batchoo-mentoring-sessions'],['support customer','jacobo-repair-shop-customer-requests'],['paperwrk','mira-investment-document-preparation'],['milestones','batchoo-mentoring-sessions']])expect(selectItems(items,{...state,q:query}).map(c=>c.id)).toContain(id);
  expect(matchScore('travel booking','unrelated booking')).toBe(-1);
 });
 it('intersects category, agent and search, without counting models as agent platforms',()=>{
  expect(selectItems(items,{...state,agent:'claude-desktop'}).map(c=>c.id)).toEqual(['batchoo-mentoring-sessions']);
  expect(selectItems(items,{...state,agent:'claude-desktop',category:'small-business'})).toEqual([]);
  const custom=selectItems(items,{...state,agent:'custom'}).map(c=>c.id);
  expect(custom).toEqual(expect.arrayContaining(['mira-investment-document-preparation','jacobo-repair-shop-customer-requests']));
  expect(custom).not.toContain('batchoo-mentoring-sessions');
 });
 it('uses first-added time for newness, excludes future dates and expires at 14 days',()=>{
  const added='2026-12-11T12:18:15Z',now=Date.parse(added);
  expect(isNew(added,now)).toBe(true);expect(isNew(added,now-1)).toBe(false);expect(isNew(added,now+14*86400000)).toBe(false);
  expect(selectItems([{...items[0],addedAt:added}],{...state,view:'new'},{},now+15*86400000)).toEqual([]);
 });
 it('ranks actual vote counts inside the chosen filters and never promotes nonmatches',()=>{
  const id='batchoo-mentoring-sessions';
  expect(selectItems(items,{...state,view:'top'},{[id]:4})[0].id).toBe(id);
  expect(selectItems(items,{...state,view:'top',category:'small-business'},{[id]:99}).some(c=>c.id===id)).toBe(false);
 });
});
