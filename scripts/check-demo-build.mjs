import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
const config=JSON.parse(await readFile('wrangler.demo.jsonc','utf8'));
assert.equal(config.name,'ledgerleaf-demo');
assert.equal(config.workers_dev,false);
assert.equal(config.preview_urls,false);
assert.deepEqual(config.routes,[{pattern:'ledgerleaf-demo.ampaul.in',custom_domain:true}]);
assert.deepEqual(config.assets,{directory:'./dist-demo',not_found_handling:'404-page'});
assert.deepEqual(Object.keys(config).sort(),['assets','compatibility_date','name','preview_urls','routes','workers_dev']);
const root=await readdir('dist-demo');
assert.deepEqual(root.sort(),['404.html','_headers','assets','index.html']);
const headers=await readFile('dist-demo/_headers','utf8');
assert.match(headers,/connect-src 'none'/);
assert.match(headers,/frame-ancestors 'none'/);
const html=await readFile('dist-demo/index.html','utf8');
assert.match(html,/Ledgerleaf — Interactive demo/);
const assets=await readdir('dist-demo/assets');
assert(assets.some(name=>name.endsWith('.js')));
for(const asset of assets){
 assert(/\.(js|css)$/.test(asset),'Unexpected public build asset: '+asset);
 const text=await readFile('dist-demo/assets/'+asset,'utf8');
 for(const marker of ['/api/accounts','/api/transactions','/api/imports','Private sandbox','Bearer ','MCP_ENABLED']){
  assert(!text.includes(marker),'Private runtime marker in demo bundle: '+marker);
 }
}
console.log('Verified static demo artifact and isolated Worker configuration.');
