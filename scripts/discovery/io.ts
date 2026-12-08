import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { canonicalUrl } from './core';
export const sha = (v:string) => createHash('sha256').update(v).digest('hex');
export function plain(html:string) {
  return html.replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,' ')
    .replace(/<[^>]+>/g,' ').replace(/&(?:nbsp|#160);/g,' ').replace(/&amp;/g,'&')
    .replace(/&quot;/g,'"').replace(/&#(?:39|x27);/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>')
    .replace(/\s+/g,' ').trim();
}
export async function fetchPage(url:string) {
  if(!['http:','https:'].includes(new URL(url).protocol))throw Error('HTTP(S) source required');
  const response=await fetch(url,{signal:AbortSignal.timeout(20000),headers:{'user-agent':'NormieMode-Research/0.1 (local editorial experiment)'}});
  const reader=response.body?.getReader();let size=0;const chunks:Uint8Array[]=[];
  if(reader)while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>4_000_000){await reader.cancel();throw Error('Source exceeds 4MB');}chunks.push(value);}
  const body=Buffer.concat(chunks).toString('utf8');
  return {url:canonicalUrl(url),finalUrl:response.url,status:response.status,ok:response.ok,retrievedAt:new Date().toISOString(),contentType:response.headers.get('content-type'),sha256:sha(body),body};
}
export async function capture(url:string,root:string) {
  const page=await fetchPage(url);const id=sha(page.url).slice(0,20);await mkdir(join(root,'captures'),{recursive:true});
  const stem=`${id}-${page.retrievedAt.replace(/[^0-9]/g,'')}-${page.sha256.slice(0,12)}`;
  await writeFile(join(root,'captures',`${stem}.html`),page.body,{flag:'wx'}).catch((e:NodeJS.ErrnoException)=>{if(e.code!=='EEXIST')throw e;});
  const {body,...receipt}=page;
  await writeFile(join(root,'captures',`${stem}.json`),JSON.stringify(receipt,null,2));
  return {...receipt,snapshot:`captures/${stem}.html`,text:plain(body)};
}
// Discovery only: these links are candidates, never claims about successful use.
export function linksFrom(body:string,base:string) {
  const result=new Map<string,{url:string;title:string}>();
  for(const match of body.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    try{const u=canonicalUrl(new URL(match[1]!,base).href);if(!/^https?:/.test(u))continue;const title=plain(match[2]!);if(title)result.set(u,{url:u,title});}catch{}
  }
  // RSS/Atom: preserve entry title/link; no dependence on the site-specific card markup.
  for(const item of body.matchAll(/<(?:item|entry)\b[^>]*>([\s\S]*?)<\/(?:item|entry)>/gi)) {
    const title=plain(item[1]!.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]??'');
    const link=item[1]!.match(/<link[^>]*href=["']([^"']+)/i)?.[1]??item[1]!.match(/<link[^>]*>([^<]+)<\/link>/i)?.[1];
    if(title&&link)try{const u=canonicalUrl(new URL(link,base).href);if(/^https?:/.test(u))result.set(u,{url:u,title});}catch{}
  }
  return [...result.values()];
}
export async function jsonFile(path:string){return JSON.parse(await readFile(path,'utf8'));}
