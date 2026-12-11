import {describe,it,expect} from 'vitest';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {verifyFiles} from './verify-writing-skills.mjs';
describe('writing skill pin integrity',()=>{
 it('refuses a changed supporting reference even when the main skill still matches',async()=>{const dir=await mkdtemp(join(tmpdir(),'writing-pin-'));try{const files=[];for(const name of ['SKILL.md','edit.md']){const path=join(dir,name);await writeFile(path,name);files.push({path,sha256:createHash('sha256').update(name).digest('hex')});}await expect(verifyFiles(files)).resolves.toBeUndefined();await writeFile(files[1].path,'changed meaning');await expect(verifyFiles(files)).rejects.toThrow('pin mismatch');}finally{await rm(dir,{recursive:true,force:true});}});
 it('refuses an unavailable required file',async()=>{const dir=await mkdtemp(join(tmpdir(),'writing-pin-'));try{await expect(verifyFiles([{path:join(dir,'missing.md'),sha256:'irrelevant'}])).rejects.toMatchObject({code:'ENOENT'});}finally{await rm(dir,{recursive:true,force:true});}});
});
