import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import type {Case} from '../../scripts/discovery/core';
import snapshot from '../../data/discovery-review.json';
import {PREVIEW} from './view';
export type ReviewEntry = {
 id:string;title:string;summary:string;audience:string;tools:string[];
 context?:string;steps?:string[];mechanism:string;result:string;requirements:string[];limitations:string[];
 tryYourself?:Case['tryYourself'];proposal:{treatment:string};
 sourceRecords:{title:string;url:string;author:string;publishedAt:string|null}[];
};
export const reviewPath=(id:string)=>`/preview/discover/${id}`;
export function reviewEntries():ReviewEntry[] {
 const research=resolve('.research'),selected=resolve(process.env.NORMIE_DISCOVERY_ROOT||'.research/discovery-review');
 if(!selected.startsWith(research+'/'))throw Error('Discovery preview root must be beneath .research');
 const file=resolve(selected,'catalogue.json');
 const records:ReviewEntry[]=PREVIEW&&existsSync(file)?JSON.parse(readFileSync(file,'utf8')).items:snapshot.items as ReviewEntry[];
 return records.filter(c=>!['exclude','investigate'].includes(c.proposal.treatment));
}
