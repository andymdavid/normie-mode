import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
export async function verifyFiles(files) {
  for(const file of files) {
    const bytes=await readFile(file.path);
    if(createHash('sha256').update(bytes).digest('hex')!==file.sha256)throw Error(`Writing skill pin mismatch: ${file.path}`);
  }
}
export async function verifyWritingSkills(names=['clarity','humanizer']) {
  const manifest=JSON.parse(await readFile(new URL('../../docs/discovery/writing-skills.lock.json',import.meta.url),'utf8'));
  const skills=[];
  for(const name of names){const pin=manifest.skills[name];if(!pin)throw Error(`Unknown writing skill: ${name}`);await verifyFiles(pin.files);skills.push({name,commit:pin.commit,files:pin.files.length});}
  return {verified:true,skills};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(JSON.stringify(await verifyWritingSkills(process.argv.length>2?process.argv.slice(2):undefined)));
