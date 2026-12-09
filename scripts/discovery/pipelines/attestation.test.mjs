import {describe,it,expect} from 'vitest';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {assertAgentOutput} from './normie-discovery.v3.mjs';
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
describe('native agent output attestation',()=>{
  it('refuses incomplete or misrouted prior agent output',async()=>{
    await expect(assertAgentOutput('prepare',{candidateFile:'/expected'},{completed:false,outputPath:'/expected'})).rejects.toThrow('completion');
    await expect(assertAgentOutput('stage',{draftFile:'/expected'},{completed:true,outputPath:'/other'})).rejects.toThrow('completion');
  });
  it('requires the reviewer callback to attest exact persisted review, verdict and batch',async()=>{
    const dir=await mkdtemp(join(tmpdir(),'normie-review-'));
    try {
      const file=join(dir,'review.json');const review={batchHash:'batch-one',verdict:'revise',summary:'Unsupported savings',findings:[]};
      await writeFile(file,JSON.stringify(review,null,2));
      const callback={completed:true,outputPath:file,batchHash:review.batchHash,verdict:review.verdict,reviewHash:digest(review)};
      await expect(assertAgentOutput('finish',{reviewFile:file},callback)).resolves.toBeUndefined();
      for(const change of [{reviewHash:'stale'},{batchHash:'other'},{verdict:'accept'},{completed:false}]) {
        await expect(assertAgentOutput('finish',{reviewFile:file},{...callback,...change})).rejects.toThrow();
      }
      await writeFile(file,JSON.stringify({...review,summary:'Changed after callback'}));
      await expect(assertAgentOutput('finish',{reviewFile:file},callback)).rejects.toThrow('exact review');
    }finally{await rm(dir,{recursive:true,force:true});}
  });
});
