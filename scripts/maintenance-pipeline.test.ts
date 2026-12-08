import {it,expect,vi,afterEach} from 'vitest';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const harness=vi.hoisted(()=>({calls:[] as string[][],open:false,failImport:false}));
vi.mock('node:child_process',()=>({execFile:(cmd:string,args:string[],opts:any,cb:any)=>{
 harness.calls.push([cmd,...args]);
 let stdout='';let error:Error|null=null;
 const write=(file:string,data:any)=>{mkdirSync(opts.cwd,{recursive:true});writeFileSync(join(opts.cwd,file),JSON.stringify(data));};
 if(cmd==='git'&&args[0]==='clone') {
  mkdirSync(join(args.at(-1)!,'data'),{recursive:true});
  for(const name of ['epoch','modelsdev','lmarena']) writeFileSync(join(args.at(-1)!,'data',`${name}.json`),'{"value":1}');
 } else if(cmd==='git'&&args[0]==='rev-parse') stdout='1234567890abcdef';
 else if(cmd==='npm'&&args.includes('impact')) stdout='[]';
 else if(cmd==='npm'&&args.includes('import')) {
  writeFileSync(join(opts.env.NORMIE_REPORT_DIR,'import-discoveries.json'),'{"observations":[]}');
  if(harness.failImport) error=new Error('source unavailable');
  else write('data/epoch.json',{value:2});
 } else if(cmd==='npm'&&args.includes('maintenance')) writeFileSync(join(opts.env.NORMIE_REPORT_DIR,'daily-latest.json'),'{"changed":true,"coverageComplete":true}');
 else if(cmd==='gh'&&args[1]==='list') stdout=harness.open?'[{"url":"https://example.test/pr/1","state":"OPEN"}]':'[]';
 else if(cmd==='gh'&&args[1]==='create') {harness.open=true;stdout='https://example.test/pr/1';}
 else if(cmd==='git'&&args[0]==='diff'&&args.includes('--cached')) stdout='data/epoch.json';
 else if(cmd==='git'&&args[0]==='diff') stdout='data/epoch.json';
 cb(error,{stdout,stderr:''});
}}));
// @ts-ignore JS pipeline functions are runtime-loaded modules.
import maintenance from '../automation/maintenance.v5.mjs';
const dirs:string[]=[];
const root=()=>{const p=mkdtempSync(join(tmpdir(),'normie-pipeline-test-'));dirs.push(p);return p;};
afterEach(()=>{dirs.splice(0).forEach(p=>rmSync(p,{recursive:true,force:true}));harness.calls=[];harness.open=false;harness.failImport=false;});
it('collects before discovery and updates one review across changing runs',async()=>{
 const stateRoot=root();
 const first:any=await maintenance({stateRoot,pushReviewBranch:true});
 const second:any=await maintenance({stateRoot,pushReviewBranch:true});
 expect(first.reviewBranch).toBe(second.reviewBranch);
 expect(harness.calls.filter(c=>c[0]==='gh'&&c[2]==='create')).toHaveLength(1);
 expect(harness.calls.filter(c=>c[0]==='gh'&&c[2]==='edit')).toHaveLength(1);
 const collect=harness.calls.findIndex(c=>c[0]==='npm'&&c.includes('import'));
 const discover=harness.calls.findIndex(c=>c[0]==='npm'&&c.includes('maintenance'));
 expect(collect).toBeLessThan(discover);
 expect(harness.calls.some(c=>c.includes('--force'))).toBe(false);
 expect(JSON.parse(readFileSync(join(second.reportPath,'..','discovery.json'),'utf8')).coverageComplete).toBe(true);
});
it('retains a failed-source report and discovery without creating a review PR',async()=>{
 const stateRoot=root();harness.failImport=true;
 await expect(maintenance({stateRoot})).rejects.toThrow('source unavailable');
 const report=JSON.parse(readFileSync(join(stateRoot,'daily-run-latest.json'),'utf8'));
 expect(report.completed).toBe(false);
 expect(report.observation).toBeDefined();
 expect(harness.calls.some(c=>c[0]==='gh'&&c[2]==='create')).toBe(false);
});

it('retains the candidate without creating or updating PRs by default',async()=>{
 const report=await maintenance({stateRoot:root()});
 expect(harness.calls.some(c=>c[0]==='gh')).toBe(false);
 expect(report.sourceBranch).toBe('main');
 expect(JSON.parse(readFileSync(join(report.reportPath,'..','candidate','data','epoch.json'),'utf8'))).toEqual({value:2});
});
