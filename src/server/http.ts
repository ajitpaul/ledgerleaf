import {createImportService,ServiceError} from './import-service';
import type {Principal} from './import-service';
import type {FinancialRepository} from '../storage/contracts';
type Dependencies={credentialMode?:'access';authenticate:(request:Request)=>Promise<Principal|null>;repository:FinancialRepository;imports:ReturnType<typeof createImportService>};
const MAX_BODY=2*1024*1024;
function json(data:unknown,status=200){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
async function body(request:Request):Promise<unknown>{
 if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')throw new ServiceError('unsupported_media_type',415);
 const reader=request.body?.getReader();if(!reader)throw new ServiceError('invalid_json',400);
 const decoder=new TextDecoder('utf-8',{fatal:true});let size=0,text='';
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BODY){await reader.cancel();throw new ServiceError('body_too_large',413);}text+=decoder.decode(value,{stream:true});}text+=decoder.decode();return JSON.parse(text);}
 catch(e){if(e instanceof ServiceError)throw e;throw new ServiceError('invalid_json',400);}
 finally{reader.releaseLock();}
}
function scope(p:Principal,s:string){if(!p.scopes.includes(s))throw new ServiceError('forbidden',403);}
function confirmation(v:unknown):{digest:string;acknowledgeUnverified:boolean;acknowledgeDuplicates:boolean}{
 if(!v||typeof v!=='object'||Array.isArray(v))throw new ServiceError('invalid_confirmation',400);
 const r=v as Record<string,unknown>;
 if(Object.keys(r).length!==3||typeof r.digest!=='string'||!/^[a-f0-9]{64}$/.test(r.digest)||typeof r.acknowledgeUnverified!=='boolean'||typeof r.acknowledgeDuplicates!=='boolean')throw new ServiceError('invalid_confirmation',400);
 return {digest:r.digest,acknowledgeUnverified:r.acknowledgeUnverified,acknowledgeDuplicates:r.acknowledgeDuplicates};
}
/** Unmounted Fetch handler. Authenticator must verify bearer credentials and derive
 * channel/scopes server-side. Cookie authentication is not supported. */
export function createHttpApi(deps:Dependencies){
 return async function handle(request:Request):Promise<Response>{
  try{
   const url=new URL(request.url),path=url.pathname,method=request.method;
   if(path==='/api/health'&&method==='GET')return json({status:'ok'});
   if(deps.credentialMode!=='access'&&!/^Bearer [^\s]+$/i.test(request.headers.get('authorization')??''))return json({error:'unauthorized'},401);
   if(deps.credentialMode==='access'&&method==='POST'&&request.headers.get('origin')!==url.origin)return json({error:'origin_mismatch'},403);
   const p=await deps.authenticate(request);if(!p||!p.ownerId.trim())return json({error:'unauthorized'},401);
   if(method==='GET'&&path==='/api/accounts'){scope(p,'accounts:read');return json(await deps.repository.listAccounts(p.ownerId));}
   if(method==='GET'&&path==='/api/transactions'){
    scope(p,'transactions:read');const account=url.searchParams.get('accountId')??'',raw=url.searchParams.get('limit')??'100',limit=Number(raw);
    if(!account.trim()||account.length>128||!/^\d+$/.test(raw)||!Number.isInteger(limit)||limit<1||limit>500)throw new ServiceError('invalid_query',400);
    return json(await deps.repository.listTransactions(p.ownerId,account,limit));
   }
   if(method==='POST'&&path==='/api/imports/preview'){scope(p,'transactions:import');return json(await deps.imports.preview(p,await body(request)),201);}
   const reviewMatch=/^\/api\/imports\/([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})$/.exec(path);
   if(method==='GET'&&reviewMatch)return json(await deps.imports.retrieve(p,reviewMatch[1]));
   const match=/^\/api\/imports\/([a-f0-9-]{36})\/approve$/.exec(path);
   if(method==='POST'&&match){scope(p,'transactions:approve');if(p.channel!=='human')throw new ServiceError('human_review_required',403);return json(await deps.imports.approve(p,match[1],confirmation(await body(request))));}
   return json({error:'not_found'},404);
  }catch(e){return e instanceof ServiceError?json({error:e.code},e.status):json({error:'internal_error'},500);}
 };
}
