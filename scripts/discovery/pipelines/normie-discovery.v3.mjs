import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readFile,mkdir,mkdtemp,writeFile,rm,realpath} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
export const name='normieDiscovery.cycleV3';
export const version=3;
export const description='Bounded branch-only discovery cycle: preserve evidence, stage drafts, require exact-batch critique before applying.';
const exec=promisify(execFile);
export async function assertAgentOutput(action,options,attestation) {
  const output=action==='prepare'?options.candidateFile:action==='stage'?options.draftFile:options.reviewFile;
  if(attestation?.completed!==true || resolve(String(attestation.outputPath??''))!==resolve(output))throw Error('Prior agent did not attest completion of the expected output');
  if(action==='finish') {
    const review=JSON.parse(await readFile(output,'utf8'));
    const reviewHash=createHash('sha256').update(JSON.stringify(review)).digest('hex');
    if(attestation.reviewHash!==reviewHash || attestation.batchHash!==review.batchHash || attestation.verdict!==review.verdict)throw Error('Reviewer callback does not attest the exact review and staged batch');
  }
}
export default async function cycle(input={}) {
  const workdir=await realpath(String(input.workdir));
  const action=String(input.action);
  if(!['start','prepare','stage','finish'].includes(action))throw Error('Unsupported cycle action');
  const tempRoot=join(workdir,'.research','pipeline-inputs');await mkdir(tempRoot,{recursive:true});
  const temp=await mkdtemp(join(tempRoot,'call-'));
  try {
    const options=input.cycle??input;
    if(action!=='start')await assertAgentOutput(action,options,input.previousResult);
    // Only the coordinator writes canonical state; agents receive paths and write run-local files.
    const config={root:options.root??'.research/discovery',runId:options.runId,maxCandidates:options.maxCandidates??4,topic:options.topic};
    const file=join(temp,'input.json');await writeFile(file,JSON.stringify(config));
    const {stdout}=await exec(process.execPath.endsWith('/bun')?'bun':'node',
      [join(workdir,'node_modules/tsx/dist/cli.mjs'),join(workdir,'scripts/discovery/cycle.ts'),action,'--input',file],
      {cwd:workdir,timeout:240000,maxBuffer:4_000_000,env:process.env});
    return {...JSON.parse(stdout),workdir};
  } finally {await rm(temp,{recursive:true,force:true});}
}
