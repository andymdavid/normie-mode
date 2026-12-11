import {readFile,mkdir,writeFile,realpath} from 'node:fs/promises';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {batchSchema,applyBatch,emptyState,catalogue,hash} from './core';

// Deliberate, owner-authorised snapshots only. Raw captures and run paths never enter the export.
export async function exportReview(root:string,output:string) {
  const research=await realpath(resolve('.research'));
  const manifest=JSON.parse(await readFile(join(root,'review-manifest.json'),'utf8'));
  let state=emptyState();
  for(const entry of manifest.sources) {
    const run=await realpath(resolve(entry.runDir));
    if(!run.startsWith(research+'/'))throw Error('Review run must be beneath .research');
    const read=async(name:string)=>JSON.parse(await readFile(join(run,name),'utf8'));
    const batch=batchSchema.parse(await read('staged-batch.json')),review=await read('review.json'),report=await read('report.json');
    if(report.status!=='accepted'||review.verdict!=='accept'||review.findings.some((f:{severity:string})=>f.severity==='blocking')||hash(batch)!==entry.batchHash||hash(review)!==entry.reviewHash||report.batchHash!==entry.batchHash||report.reviewHash!==entry.reviewHash||review.batchHash!==entry.batchHash)throw Error('Unaccepted or changed review snapshot');
    state=applyBatch(batch,state).state;
  }
  const asOf=new Date().toISOString();
  const items=catalogue(state,asOf).filter(c=>!['exclude','investigate'].includes(c.proposal.treatment)).map(c=>({
    id:c.id,revision:c.revision,title:c.title,summary:c.summary,audience:c.audience,tools:c.tools,
    context:c.context,steps:c.steps,mechanism:c.mechanism,result:c.result,requirements:c.requirements,limitations:c.limitations,
    ...(c.tryYourself?{tryYourself:c.tryYourself}:{}),
    proposal:{treatment:c.proposal.treatment,sourceLabel:c.proposal.sourceLabel,publication:'draft'},
    sourceRecords:c.sourceRecords.map(s=>({title:s.title,url:s.url,author:s.author,kind:s.kind,publishedAt:s.publishedAt})),
  }));
  const snapshot={asOf,status:'Drafts for live editorial review; not independently reproduced.',reviews:manifest.sources.map((s:{batchHash:string;reviewHash:string})=>({batchHash:s.batchHash,reviewHash:s.reviewHash})),items};
  await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(snapshot,null,2)+'\n');return {output,count:items.length};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  if(!process.argv[2]||!process.argv[3])throw Error('Usage: export-review.ts RESEARCH_ROOT OUTPUT.json');
  console.log(JSON.stringify(await exportReview(resolve(process.argv[2]),resolve(process.argv[3]))));
}
