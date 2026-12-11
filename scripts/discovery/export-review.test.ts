import {it,expect} from 'vitest';
import {mkdtemp,readFile,writeFile,rm,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {batchSchema,hash} from './core';
import {exportReview} from './export-review';
it('exports only accepted browseable fields and refuses changed review evidence',async()=>{
 await mkdir('.research',{recursive:true});const root=await mkdtemp(resolve('.research/export-test-'));
 try {
  const batch=batchSchema.parse(JSON.parse(await readFile('scripts/discovery/example-batch.json','utf8')));const now=new Date().toISOString();batch.observedAt=now;batch.sources.forEach(s=>s.retrievedAt=now);batch.cases.forEach(c=>c.review.assessedAt=now);
  batch.cases.push({...batch.cases[0]!,id:'held-example',review:{...batch.cases[0]!.review,sourceFit:'weak'}});
  const batchHash=hash(batch),review={batchHash,verdict:'accept',summary:'Synthetic review',findings:[]},reviewHash=hash(review);
  const save=(file:string,value:unknown)=>writeFile(join(root,file),JSON.stringify(value));
  await save('staged-batch.json',batch);await save('review.json',review);await save('report.json',{status:'accepted',batchHash,reviewHash});await save('review-manifest.json',{sources:[{runDir:root,batchHash,reviewHash}]});
  const file=join(root,'snapshot.json');await exportReview(root,file);const snapshot=JSON.parse(await readFile(file,'utf8'));expect(snapshot.items.some((c:{id:string})=>c.id==='held-example')).toBe(false);expect(snapshot.items.length).toBeGreaterThan(0);expect(snapshot.items[0].sourceRecords[0]).not.toHaveProperty('text');expect(snapshot.items[0]).not.toHaveProperty('evidence');expect(JSON.stringify(snapshot)).not.toContain(root);
  await save('review.json',{...review,summary:'Changed after review'});await expect(exportReview(root,file)).rejects.toThrow('changed review');
 }finally{await rm(root,{recursive:true,force:true});}
});
