import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,readFileSync} from 'node:fs';
import {resolve,sep,extname} from 'node:path';
import {Readable} from 'node:stream';
import {sqliteAtomic} from '../storage/atomic-adapters';
import {createRepository} from '../storage/repository';
import {createImportService} from './import-service';
import {createHttpApi} from './http';
import {createMcpHttp} from './mcp-http';
import {createMcpTools} from './mcp-tools';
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
const mcp=createMcpHttp({authenticate,tools:createMcpTools({repository:createRepository(executor),imports:createImportService(executor,sqlReviewStore(executor))})});
const container=process.env.LEDGERLEAF_CONTAINER==='1';
const staticRoot=resolve('dist');
const mime:Record<string,string>={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png'};
const server=createServer(async(req,res)=>{
 try{
 if(!['127.0.0.1:3001','localhost:3001',...(container?['127.0.0.1:3000','localhost:3000']:[])].includes(req.headers.host??'')){res.writeHead(403);res.end();return;}
 const headers=new Headers();
 for(const [key,value] of Object.entries(req.headers))if(value!==undefined)headers.set(key,Array.isArray(value)?value.join(', '):value);
 const method=req.method??'GET';
 const init:RequestInit&{duplex?:'half'}={method,headers};
 if(method!=='GET'&&method!=='HEAD'){init.body=Readable.toWeb(req) as unknown as ReadableStream<Uint8Array>;init.duplex='half';}
 const pathname=new URL(req.url??'/','http://127.0.0.1:3001').pathname;
 if(container&&!pathname.startsWith('/api/')&&pathname!=='/mcp'){
  if(method!=='GET'&&method!=='HEAD'){res.writeHead(405);res.end();return;}
  const path=resolve(staticRoot,'.'+(pathname==='/'?'/index.html':pathname));
  if(!path.startsWith(staticRoot+sep)||!mime[extname(path)]){res.writeHead(404);res.end();return;}
  try{const data=readFileSync(path);res.writeHead(200,{'Content-Type':mime[extname(path)],'X-Content-Type-Options':'nosniff','Cache-Control':'no-store','Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"});res.end(method==='HEAD'?undefined:data);}catch{res.writeHead(404);res.end();}
  return;
 }
 const request=new Request('http://'+req.headers.host+(req.url??'/'),init);
 const response=await (pathname==='/mcp'?mcp:handle)(request);
 res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
 }catch{res.writeHead(500,{'Cache-Control':'no-store'});res.end('Internal error');}
});
server.requestTimeout=30000;
server.listen(3001,container?'0.0.0.0':'127.0.0.1',()=>console.log('Synthetic local API: http://127.0.0.1:3001'));
