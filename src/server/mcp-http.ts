import type {Principal} from './import-service';
import {ServiceError} from './import-service';
import {tools as descriptors} from './mcp-tools';
import type {createMcpTools} from './mcp-tools';
const versions=['2025-03-26','2025-06-18','2025-11-25'];
type Dependencies={challenge?:string;authenticate:(request:Request)=>Promise<Principal|null>;tools:ReturnType<typeof createMcpTools>};
const record=(v:unknown):v is Record<string,unknown>=>typeof v==='object'&&v!==null&&!Array.isArray(v);
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
function json(value:unknown,status=200){return new Response(JSON.stringify(value),{status,headers:{...headers,'Content-Type':'application/json'}});}
function error(id:unknown,code:number,message:string,status=200){return json({jsonrpc:'2.0',id,error:{code,message}},status);}
async function read(request:Request):Promise<unknown>{
 const reader=request.body?.getReader();if(!reader)throw new Error('missing body');
 let size=0,value='';const decoder=new TextDecoder('utf-8',{fatal:true});
 try{while(true){const next=await reader.read();if(next.done)break;size+=next.value.byteLength;if(size>262144){await reader.cancel();throw new ServiceError('body_too_large',413);}value+=decoder.decode(next.value,{stream:true});}return JSON.parse(value+decoder.decode());}finally{reader.releaseLock();}
}
/** Stateless JSON-response subset of Streamable HTTP. No server notifications or sessions. */
export function createMcpHttp(deps:Dependencies){
 return async(request:Request):Promise<Response>=>{
  const origin=request.headers.get('origin');
  if(origin&&origin!==new URL(request.url).origin)return json({error:'origin_not_allowed'},403);
  let p:Principal|null;
  try{p=await deps.authenticate(request);}catch{p=null;}
  if(p&&(p.channel!=='agent'||!p.ownerId.trim()))p=null;
  const unauthorized=()=>new Response(null,{status:401,headers:{...headers,'WWW-Authenticate':deps.challenge??'Bearer'}});
  if(!p&&!deps.challenge)return unauthorized();
  if(request.method!=='POST'&&!p)return unauthorized();
  if(request.method!=='POST')return new Response(null,{status:405,headers:{...headers,Allow:'POST'}});
  const protocol=request.headers.get('mcp-protocol-version');
  if(protocol&&!versions.includes(protocol))return error(null,-32600,'Unsupported protocol version',400);
  if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return json({error:'unsupported_media_type'},415);
  let message:unknown;
  try{message=await read(request);}catch(e){return error(null,-32700,'Invalid JSON or body size',e instanceof ServiceError?e.status:400);}
  if(!record(message)||message.jsonrpc!=='2.0'||typeof message.method!=='string')return error(null,-32600,'Invalid Request',400);
  const id=message.id;
  if(id===undefined){
   // Never execute a tool from a notification. Stateless lifecycle acknowledgement only.
   return new Response(null,{status:202,headers});
  }
  if(typeof id!=='string'&&(typeof id!=='number'||!Number.isSafeInteger(id)))return error(null,-32600,'Invalid request ID',400);
  const result=(value:unknown)=>json({jsonrpc:'2.0',id,result:value});
  const params=message.params??{};
  if(!record(params))return error(id,-32602,'Invalid params');
  try{
   switch(message.method){
    case 'initialize':{
     if(typeof params.protocolVersion!=='string')return error(id,-32602,'Missing protocol version');
     return result({protocolVersion:versions.includes(params.protocolVersion)?params.protocolVersion:versions[versions.length-1],capabilities:{tools:{}},serverInfo:{name:'ledgerleaf',version:'0.1.0'},instructions:'Synthetic statements only. Validate before preview. Human approval is required in Ledgerleaf. Never invent statement evidence or fingerprints.'});
    }
    case 'ping':return result({});
    case 'tools/list':return result({tools:deps.challenge?descriptors:p?deps.tools.list(p):[]});
    case 'tools/call':{
     if(typeof params.name!=='string')return error(id,-32602,'Missing tool name');
     const descriptor=descriptors.find(t=>t.name===params.name);
     if(deps.challenge&&descriptor&&(!p||!descriptor.securitySchemes[0].scopes.every(scope=>p!.scopes.includes(scope)))){
      const challenge=deps.challenge+', error="'+(p?'insufficient_scope':'invalid_token')+'", error_description="Authorize Ledgerleaf to use this tool", scope="'+descriptor.securitySchemes[0].scopes.join(' ')+'"';
      return result({content:[{type:'text',text:'Authorization required'}],isError:true,_meta:{'mcp/www_authenticate':[challenge]}});
     }
     if(!p)return unauthorized();
     try{const data=await deps.tools.call(p,params.name,params.arguments??{});return result({content:[{type:'text',text:JSON.stringify(data)}],isError:false});}
     catch(e){return result({content:[{type:'text',text:e instanceof ServiceError?e.code:'internal_error'}],isError:true});}
    }
    default:return error(id,-32601,'Method not found');
   }
  }catch{return error(id,-32603,'Internal error');}
 };
}
