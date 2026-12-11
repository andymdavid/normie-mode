// Run with Bun in the managed Autopilot session; no keys or browser tokens are read.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const {buildAuthConfig,requestJsonWithAuth}=await import(join(process.env.AUTOPILOT_REPO??'/app','clis/lib/auth.ts'));
const auth=buildAuthConfig(undefined,undefined,true);
const request=(method,path,body)=>requestJsonWithAuth(auth,method,path,body);
const [command,argument]=process.argv.slice(2);
const spec=JSON.parse(await readFile(join(here,'normie-discovery-review.v12.json'),'utf8'));
if(command==='install') {
  const root=await request('GET','/api/pipelines/root');
  for(const [directory,file] of [[root.userDefinitions,'normie-discovery-review.v12.json'],[root.userFunctions,'normie-discovery.v3.mjs']]) {
    await mkdir(directory,{recursive:true});const target=join(directory,file);const body=await readFile(join(here,file),'utf8');
    try {await writeFile(target,body,{flag:'wx'});}
    catch(e){if(e.code!=='EEXIST')throw e;if(await readFile(target,'utf8')!==body)throw Error(`Installed file differs: create a new version instead of overwriting ${target}`);}
  }
  const {definitions}=await request('GET','/api/pipelines/definitions');
  const found=definitions.find(d=>d.name===spec.name&&d.version===spec.version);
  if(!found)throw Error('Installed definition was not registered');
  console.log(JSON.stringify({installed:true,definition:found},null,2));
} else if(command==='run') {
  if(!argument)throw Error('run requires a JSON input file with a unique runId');
  const input=JSON.parse(await readFile(resolve(argument),'utf8'));
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.runId??''))throw Error('A stable slug runId is required');
  const {definitions}=await request('GET','/api/pipelines/definitions');
  const found=definitions.find(d=>d.name===spec.name&&d.version===spec.version);if(!found)throw Error('Install this definition first');
  const result=await request('POST',`/api/pipelines/definitions/${encodeURIComponent(found.id)}/runs`,{mode:'poll',idempotencyKey:`normie-discovery-${input.runId}`,input});
  const receipts=resolve('.research/pipeline-runtime');await mkdir(receipts,{recursive:true});
  await writeFile(join(receipts,`${input.runId}.json`),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
} else if(command==='status') {
  if(!argument)throw Error('status requires the native pipeline run ID');
  const run=await request('GET',`/api/pipelines/runs/${encodeURIComponent(argument)}`);
  const steps=await request('GET',`/api/pipelines/runs/${encodeURIComponent(argument)}/steps`);
  console.log(JSON.stringify({run,steps},null,2));
} else throw Error('Use install | run INPUT.json | status NATIVE-RUN-ID');
