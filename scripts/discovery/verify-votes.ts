import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openVoteStore,voteHandler} from '../../server/discovery-votes';
const directory=mkdtempSync(join(tmpdir(),'normie-votes-'));
try{
 const path=join(directory,'votes.sqlite');
 let db=await openVoteStore(path),handler=voteHandler(db,new Set(['one','two']));
 const first=await handler(new Request('https://normiemode.com/api/discovery/votes'));
 const cookie=first.headers.get('set-cookie')!.split(';')[0];
 const vote=(voted:boolean,id='one',origin='https://normiemode.com')=>handler(new Request('https://normiemode.com/api/discovery/votes',{method:'POST',headers:{cookie,origin,'content-type':'application/json'},body:JSON.stringify({id,voted})}));
 assert.equal((await vote(true)).status,200);
 assert.equal((await (await vote(true)).json()).counts.one,1,'retries cannot duplicate votes');
 assert.equal((await vote(true,'invalid')).status,400);
 assert.equal((await vote(true,'one','https://evil.example')).status,403);
 db.close();db=await openVoteStore(path);handler=voteHandler(db,new Set(['one','two']));
 const after=await (await handler(new Request('https://normiemode.com/api/discovery/votes',{headers:{cookie}}))).json();
 assert.equal(after.counts.one,1,'votes survive closing and reopening storage');assert.deepEqual(after.voted,['one']);
 const second=await handler(new Request('https://normiemode.com/api/discovery/votes'));
 const cookie2=second.headers.get('set-cookie')!.split(';')[0];
 await handler(new Request('https://normiemode.com/api/discovery/votes',{method:'POST',headers:{cookie:cookie2,origin:'https://normiemode.com','content-type':'application/json'},body:JSON.stringify({id:'one',voted:true})}));
 assert.equal((await (await vote(false)).json()).counts.one,1,'removal preserves another reader’s vote');
 assert.equal((await (await vote(false)).json()).counts.one,1,'repeated removal is safe');
 for(let i=0;i<20;i++)await vote(true);
 assert.equal((await vote(true)).status,429);
 db.close();console.log('Voting persistence, idempotency, independent readers, validation, origin protection and rate limit passed.');
}finally{rmSync(directory,{recursive:true,force:true});}
