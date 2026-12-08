import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdtemp,mkdir,readFile,writeFile,rm,open} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
export const name='normieMode.maintenanceV5';
export const version=5;
export const description='Isolated, review-only Normie Mode maintenance with durable state and semantic evidence checks.';
const exec=promisify(execFile);
export default async function maintenance(input={}) {
 const mode=String(input.mode??'daily');
 if(!['daily','weekly','monthly'].includes(mode)) throw new Error('Invalid maintenance mode');
 const stateRoot=String(input.stateRoot??'/workspace/lara/mycode/normie-maintenance-state');
 await mkdir(stateRoot,{recursive:true});
 let lock;
 try { lock=await open(join(stateRoot,'maintenance.lock'),'wx'); }
 catch(e) {if(e.code==='EEXIST') throw new Error('Another maintenance run holds the lock; inspect before retrying');throw e;}
 const dir=await mkdtemp(join(tmpdir(),'normie-maintenance-'));
 const repo=join(dir,'repo');
 const runId=new Date().toISOString().replace(/[:.]/g,'-');
 const reportDir=join(stateRoot,'runs',runId);await mkdir(reportDir,{recursive:true});
 const report={mode,runId,completed:false,publicationBlocked:true,checks:[],sourceBranch:input.sourceBranch??'main'};
 const command=async(cmd,args,cwd=repo)=>{
   try {const r=await exec(cmd,args,{cwd,env:{...process.env,NORMIE_REPORT_DIR:stateRoot},timeout:900_000,maxBuffer:30*1024*1024});
    report.checks.push({command:[cmd,...args].join(' '),ok:true}); await writeFile(join(reportDir,`${report.checks.length}.log`),r.stdout+r.stderr);return r.stdout.trim();}
   catch(e){report.checks.push({command:[cmd,...args].join(' '),ok:false});await writeFile(join(reportDir,`${report.checks.length}.log`),String(e.stdout??'')+String(e.stderr??'')+e.message);throw e;}
 };
 const clean=o=>Array.isArray(o)?o.map(clean):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).filter(([k])=>k!=='retrieved_at').map(([k,v])=>[k,clean(v)])):o;
 try {
  await command('git',['clone','--depth','1','--branch',report.sourceBranch,'https://github.com/andymdavid/normie-mode',repo],dir);
  report.baseCommit=await command('git',['rev-parse','HEAD']);
  await command('npm',['ci','--ignore-scripts']);
  const paths=mode==='daily'?['data/epoch.json','data/modelsdev.json','data/lmarena.json']:mode==='monthly'?['data/demand.json']:[];
  const before=new Map();for(const p of paths) before.set(p,await readFile(join(repo,p),'utf8'));
  if(mode==='daily') {
   report.before=JSON.parse(await command('npm',['run','--silent','impact']));
   try { await command('npm',['run','import']); } catch(e) { report.importError=e.message; }
  }
  try { await command('npm',['run','maintenance','--',mode]); } catch(e) { report.discoveryError=e.message; }
  const observation=JSON.parse(await readFile(join(stateRoot,`${mode}-latest.json`),'utf8'));
  report.observation=observation;report.changed=observation.changed;
  await writeFile(join(reportDir,'discovery.json'),JSON.stringify(observation,null,2)+'\n');
  if(mode==='daily') await writeFile(join(reportDir,'import-discoveries.json'),await readFile(join(stateRoot,'import-discoveries.json')));
  if(report.discoveryError) throw new Error(report.discoveryError);
  if(report.importError) throw new Error(report.importError);
  // Monthly collection occurred during maintenance; compare to the checked-out commit, not the new file.
  if(mode==='monthly') for(const p of paths) before.set(p,await command('git',['show',`HEAD:${p}`]));
  const changed=[];
  for(const p of paths) {
   const old=before.get(p);const next=await readFile(join(repo,p),'utf8');
   if(JSON.stringify(clean(JSON.parse(old)))!==JSON.stringify(clean(JSON.parse(next)))) changed.push(p);
   else await writeFile(join(repo,p),old);
  }
  report.changedPaths=changed;
  // Retain the exact candidate before the isolated checkout is removed, even without a PR.
  for(const p of changed) {
   const target=join(reportDir,'candidate',p);await mkdir(join(target,'..'),{recursive:true});
   await writeFile(target,await readFile(join(repo,p)));
  }
  report.candidateDirectory=changed.length?join(reportDir,'candidate'):null;
  if(changed.length) {
   await command('npm',['run','verify']);
   if(mode==='daily') report.after=JSON.parse(await command('npm',['run','--silent','impact']));
   report.changedPicks=(report.after??[]).filter(row=>JSON.stringify(row.picks)!==JSON.stringify(report.before?.find(old=>old.task===row.task)?.picks)).map(row=>({task:row.task,before:report.before?.find(old=>old.task===row.task)?.picks,after:row.picks}));
   report.verdictChanges=report.changedPicks;
   // One review branch per cadence and exact baseline, instead of one PR per data digest.
   const branch=`maintenance/${mode}-review-${report.baseCommit.slice(0,12)}`;report.reviewBranch=branch;
   const prs=input.pushReviewBranch===true?JSON.parse(await command('gh',['pr','list','--repo','andymdavid/normie-mode','--head',branch,'--state','all','--json','url,state'])):[];
   if(prs.some(pr=>pr.state!=='OPEN')) throw new Error('Review branch was closed or merged; choose an explicitly reviewed baseline before refreshing');
   if(input.pushReviewBranch===true) {
    if(prs.length) {
     await command('git',['fetch','origin',branch]);
     await command('git',['merge-base','--is-ancestor',report.baseCommit,'FETCH_HEAD']);
     const existingPaths=(await command('git',['diff','--name-only',`${report.baseCommit}..FETCH_HEAD`])).split('\n').filter(Boolean);
     if(existingPaths.some(p=>!paths.includes(p))) throw new Error('Review branch contains changes outside source snapshots; refusing to overwrite');
     // Exact candidates are already saved; restore baseline files before switching to the existing branch.
     for(const p of paths) await writeFile(join(repo,p),before.get(p));
     await command('git',['switch','-c',branch,'FETCH_HEAD']);
     for(const p of paths) await writeFile(join(repo,p),changed.includes(p)?await readFile(join(reportDir,'candidate',p)):before.get(p));
    } else await command('git',['switch','-c',branch]);
    await command('git',['config','user.name','Lara']);await command('git',['config','user.email','lara@localhost']);
    await command('git',['add','--',...paths]);
    const staged=await command('git',['diff','--cached','--name-only']);
    if(staged) {
     await command('git',['commit','-m',`Data: maintenance candidate ${runId.slice(0,10)}`]);
     await command('git',['push','origin',branch]);
    }
    const body=join(reportDir,'pull-request.md');
    await writeFile(body,`Refresh source snapshots for review. No publication or deployment.\n\nBaseline: ${report.sourceBranch} at ${report.baseCommit}. Pick comparison is against this draft baseline, not the live site.\n\nValidation: npm run verify.\n\nLive coverage and unresolved discoveries: ${reportDir}/discovery.json. Exact snapshots and comparisons: ${reportDir}/report.json.\n\nChanged picks:\n\n\`\`\`json\n${JSON.stringify(report.changedPicks,null,2)}\n\`\`\`\n\nExact identities, consumer-plan access and recommendations require owner review.\n`);
    if(prs.length) {
     report.pullRequest=prs[0].url;
     await command('gh',['pr','edit',report.pullRequest,'--body-file',body]);
    } else report.pullRequest=await command('gh',['pr','create','--repo','andymdavid/normie-mode','--base',report.sourceBranch,'--head',branch,'--title',`Normie Mode ${mode} evidence review`,'--body-file',body,'--draft']);
   } else if(prs.length) report.pullRequest=prs[0].url;
   report.changed=true;
  }
  report.completed=true;
 }catch(e){report.error=String(e.message);report.changed=true;}
 finally {
  await writeFile(join(reportDir,'report.json'),JSON.stringify(report,null,2)+'\n');
  await writeFile(join(stateRoot,`${mode}-run-latest.json`),JSON.stringify({...report,reportPath:join(reportDir,'report.json')},null,2)+'\n');
  await rm(dir,{recursive:true,force:true});await lock.close();await rm(join(stateRoot,'maintenance.lock'));
 }
 if(!report.completed) throw new Error(`Maintenance failed: ${report.error}; report ${join(reportDir,'report.json')}`);
 return {...report,reportPath:join(reportDir,'report.json')};
}
