import assert from 'node:assert/strict';
const url=new URL(process.env.MCP_RESOURCE??'');
assert.equal(url.protocol,'https:');assert.equal(url.pathname,'/mcp');assert.equal(url.search,'');assert.equal(url.hash,'');assert.equal(url.username,'');assert.equal(url.password,'');
const token=process.env.MCP_ACCESS_TOKEN;
assert.ok(token,'Set a disposable sandbox OAuth access token');
const options={redirect:'error',signal:AbortSignal.timeout(15000)};
const unauth=await fetch(url,{...options,method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'list_accounts',arguments:{}}})});
assert.equal(unauth.status,200);const deniedCall=await unauth.json();assert.equal(deniedCall.result.isError,true);
const metadataUrl=new URL('/.well-known/oauth-protected-resource/mcp',url);
assert.ok(deniedCall.result._meta['mcp/www_authenticate'][0].includes('resource_metadata="'+metadataUrl.href+'"'));
const meta=await fetch(metadataUrl,options);assert.equal(meta.status,200);
const metadata=await meta.json();assert.equal(metadata.resource,url.href);assert.ok(metadata.authorization_servers.length);assert.ok(!metadata.scopes_supported.includes('transactions:approve'));
let id=0;
async function call(method,params={}){
 const r=await fetch(url,{...options,method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json',Accept:'application/json, text/event-stream','MCP-Protocol-Version':'2025-11-25'},body:JSON.stringify({jsonrpc:'2.0',id:++id,method,params})});
 assert.equal(r.status,200);const data=await r.json();assert.equal(data.id,id);assert.ok(!data.error,'MCP request failed');return data.result;
}
const init=await call('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'ledgerleaf-staging-check',version:'1.0.0'}});assert.equal(init.protocolVersion,'2025-11-25');
const ack=await fetch(url,{...options,method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json',Accept:'application/json, text/event-stream','MCP-Protocol-Version':'2025-11-25'},body:JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})});assert.equal(ack.status,202);
const list=await call('tools/list');assert.deepEqual(list.tools.map(t=>t.name).sort(),['list_accounts','preview_import','validate_statement']);
const accounts=await call('tools/call',{name:'list_accounts',arguments:{}});assert.equal(accounts.isError,false);
assert.ok(JSON.parse(accounts.content[0].text).accounts.some(a=>a.id==='demo-card'&&a.currency==='EUR'));
const denied=await call('tools/call',{name:'approve_import',arguments:{}});assert.equal(denied.isError,true);
console.log('Hosted MCP discovery, authentication, tool discovery and approval isolation checks passed. No imports created.');
