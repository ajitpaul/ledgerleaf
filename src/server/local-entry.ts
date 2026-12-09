import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {Readable} from 'node:stream';
import {sqliteAtomic} from '../storage/atomic-adapters';
import {createRepository} from '../storage/repository';
import {createImportService} from './import-service';
import {createHttpApi} from './http';
import {sqlReviewStore} from './sql-review-store';
import {localAuthenticator} from './local-auth';

const authenticate=await localAuthenticator(process.env.LEDGERLEAF_HUMAN_TOKEN??'',process.env.LEDGERLEAF_AGENT_TOKEN??'');
mkdirSync('data',{recursive:true,mode:0o700});
const db=new DatabaseSync(resolve('data/demo.sqlite'));
db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;');
db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY) STRICT;');
for(const version of ['0001_financial_records','0002_import_reviews']){
 if(db.prepare('SELECT version FROM schema_migrations WHERE version=?').get(version))continue;
 db.exec('BEGIN IMMEDIATE');
 try{db.exec(readFileSync(resolve('migrations',version+'.sql'),'utf8'));db.prepare('INSERT INTO schema_migrations VALUES (?)').run(version);db.exec('COMMIT');}
 catch(e){db.exec('ROLLBACK');throw e;}
}
db.prepare('INSERT INTO accounts VALUES (?,?,?,?) ON CONFLICT(owner_id,id) DO NOTHING').run('local-demo','demo-card','Synthetic demo card','EUR');
const executor=sqliteAtomic(db);
const handle=createHttpApi({authenticate,repository:createRepository(executor),imports:createImportService(executor,sqlReviewStore(executor))});
const server=createServer(async(req,res)=>{
 try{
 if(req.headers.host!=='127.0.0.1:3001'&&req.headers.host!=='localhost:3001'){res.writeHead(403);res.end();return;}
 const headers=new Headers();
 for(const [key,value] of Object.entries(req.headers))if(value!==undefined)headers.set(key,Array.isArray(value)?value.join(', '):value);
 const method=req.method??'GET';
 const init:RequestInit&{duplex?:'half'}={method,headers};
 if(method!=='GET'&&method!=='HEAD'){init.body=Readable.toWeb(req) as unknown as ReadableStream<Uint8Array>;init.duplex='half';}
 const response=await handle(new Request('http://127.0.0.1:3001'+(req.url??'/'),init));
 res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
 }catch{res.writeHead(500,{'Cache-Control':'no-store'});res.end('Internal error');}
});
server.requestTimeout=30000;
server.listen(3001,'127.0.0.1',()=>console.log('Synthetic local API: http://127.0.0.1:3001'));
