import {spawn} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {mkdtemp,cp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const cwd=await mkdtemp(join(tmpdir(),'ledgerleaf-smoke-'));
const human=randomBytes(32).toString('hex'),agent=randomBytes(32).toString('hex');
let child;
try{
 await cp('migrations',join(cwd,'migrations'),{recursive:true});
 child=spawn(process.execPath,[resolve('dist-server/local-entry.js')],{cwd,env:{...process.env,LEDGERLEAF_HUMAN_TOKEN:human,LEDGERLEAF_AGENT_TOKEN:agent},stdio:['ignore','pipe','pipe']});
 await new Promise((ok,fail)=>{const timeout=setTimeout(()=>fail(new Error('Server startup timeout')),15000);child.once('error',e=>{clearTimeout(timeout);fail(e)});child.once('exit',code=>{clearTimeout(timeout);fail(new Error('Server exited: '+code))});child.stdout.on('data',data=>{if(String(data).includes('Synthetic local API:')){clearTimeout(timeout);ok();}});});
 const call=async(path,token,body)=>fetch('http://127.0.0.1:3001'+path,{headers:{...(token?{authorization:'Bearer '+token}:{}),...(body?{'content-type':'application/json'}:{})},...(body?{method:'POST',body:JSON.stringify(body)}:{})});
 assert.equal((await call('/api/accounts')).status,401);
 const accounts=await call('/api/accounts',human);assert.equal(accounts.status,200);assert.equal((await accounts.json())[0].id,'demo-card');
 const input={version:1,accountId:'demo-card',currency:'EUR',periodStart:'2026-11-01',periodEnd:'2026-11-30',fingerprint:'a'.repeat(64),expectedNetMinor:100,rows:[{id:'r',date:'2026-11-03',description:'Synthetic',currency:'EUR',amountMinor:100,kind:'purchase',evidence:'row 1'}]};
 const mcp=await call('/mcp',agent,{jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'preview_import',arguments:{statement:input}}});assert.equal(mcp.status,200);const result=await mcp.json();assert.equal(result.result.isError,false);const proposal=JSON.parse(result.result.content[0].text);assert.equal(proposal.requiresHumanApproval,true);
 const preview=await call('/api/imports/'+proposal.previewId,human);assert.equal(preview.status,200);const p=await preview.json();
 const reviewPath='/api/imports/'+p.id;
 assert.equal((await call(reviewPath,agent)).status,403);
 const retrieved=await call(reviewPath,human);assert.equal(retrieved.status,200);assert.equal((await retrieved.json()).digest,p.digest);
 const path='/api/imports/'+p.id+'/approve',body={digest:p.digest,acknowledgeUnverified:false,acknowledgeDuplicates:false};
 assert.equal((await call(path,agent,body)).status,403);
 assert.equal((await call(path,human,body)).status,200);
 assert.equal((await call(path,human,body)).status,200);
 const rows=await call('/api/transactions?accountId=demo-card',human);assert.equal(rows.status,200);assert.equal((await rows.json()).length,1);
 console.log('Local synthetic import smoke test passed');
}finally{if(child&&child.exitCode===null){child.kill();await new Promise(ok=>child.once('exit',ok));}await rm(cwd,{recursive:true,force:true});}
