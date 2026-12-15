import metadata from '../../data/discovery-browse.json';
import type { ReviewEntry } from './discovery-review';
import { tokens } from './search';

export const AGENTS: Record<string, string> = {
  'chatgpt': 'ChatGPT', 'claude-desktop': 'Claude Desktop', 'openclaw': 'OpenClaw',
  'hermes': 'Hermes', 'gemini': 'Gemini', 'grok-bot': 'Grok Bot',
  'microsoft-365-copilot': 'Microsoft 365 Copilot', 'contextgate': 'ContextGate', 'agent-s': 'Agent-S',
  'custom': 'Custom agent', 'unspecified': 'Platform unspecified',
};
export const CATEGORIES: Record<string, string> = {'everyday-life':'Everyday life','small-business':'Small business'};
export type BrowseMeta = {addedAt:string;agents:string[];agentName:string;icon:string;terms:string[]};
export const browseMeta = (id: string): BrowseMeta => (metadata.items as Record<string, BrowseMeta>)[id] ?? {addedAt:'',agents:['unspecified'],agentName:AGENTS.unspecified,icon:'documents',terms:[]};
export const browseHref = (params: Record<string, string>) => `/preview/discover?${new URLSearchParams(params)}`;
export const isNew = (addedAt: string, now = Date.now()) => {const age=now-Date.parse(addedAt);return Number.isFinite(age)&&age>=0&&age<metadata.newForDays*86400000;};
export function searchText(c:ReviewEntry) {
  const meta=browseMeta(c.id);
  return [c.title,c.summary,c.context,c.mechanism,c.result,...c.requirements,...c.tools,...meta.terms,meta.agentName,...meta.agents.map(id=>AGENTS[id]),CATEGORIES[c.audience],...c.sourceRecords.map(s=>s.author)].join(' ');
}
function oneEdit(a:string,b:string):boolean {
  if(Math.abs(a.length-b.length)>1)return false;
  let i=0,j=0,edits=0;
  while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++edits>1)return false;if(a.length>=b.length)i++;if(b.length>=a.length)j++;}
  return edits+(a.length-i)+(b.length-j)<=1;
}
export function matchScore(text:string,query:string):number {
  const words=tokens(text), q=tokens(query);
  let score=0;
  for(const word of q){
    if(words.includes(word))score+=3;
    else if(word.length>=3&&words.some(term=>term.startsWith(word)))score+=2;
    else if(word.length>=5&&words.some(term=>oneEdit(word,term)))score+=1;
    else return -1;
  }
  return score;
}
export type BrowseItem = {id:string;audience:string;addedAt:string;agents:string[];text:string};
export type BrowseState = {q:string;category:string;agent:string;view:string};
export function selectItems(items:BrowseItem[],state:BrowseState,counts:Record<string,number>={},now=Date.now()):BrowseItem[]{
  const selected=items.filter(c=>(!state.category||c.audience===state.category)&&(!state.agent||c.agents.includes(state.agent))&&(state.view!=='new'||isNew(c.addedAt,now))&&matchScore(c.text,state.q)>=0);
  return selected.sort((a,b)=>state.view==='top'?(counts[b.id]||0)-(counts[a.id]||0)||b.addedAt.localeCompare(a.addedAt):state.view==='new'?b.addedAt.localeCompare(a.addedAt):matchScore(b.text,state.q)-matchScore(a.text,state.q));
}

export function validateBrowse(entries:ReviewEntry[]):string[] {
 const errors:string[]=[];
 for(const c of entries){
  const meta=(metadata.items as Record<string,BrowseMeta>)[c.id];
  if(!meta){errors.push(`${c.id}: missing discovery browsing metadata`);continue;}
  if(!Number.isFinite(Date.parse(meta.addedAt)))errors.push(`${c.id}: invalid addedAt`);
  if(!meta.agents.length||meta.agents.some(id=>!AGENTS[id]))errors.push(`${c.id}: invalid agent classification`);
  if(!['documents','messages','screen','learning','travel'].includes(meta.icon))errors.push(`${c.id}: unknown job icon`);
  if(!meta.terms.length)errors.push(`${c.id}: missing job search terms`);
 }
 return errors;
}

/** Latest means first added to this catalogue, independently of source publication dates. */
export function latestAdditions<T extends {id:string;addedAt:string}>(items:readonly T[],featuredId?:string,limit=10):T[]{
 return items.filter(c=>c.id!==featuredId&&Number.isFinite(Date.parse(c.addedAt)))
  .sort((a,b)=>Date.parse(b.addedAt)-Date.parse(a.addedAt)).slice(0,limit);
}
