import {d1Atomic} from '../storage/atomic-adapters';
import {createRepository} from '../storage/repository';
import {createImportService} from './import-service';
import {sqlReviewStore} from './sql-review-store';
import {createHttpApi} from './http';
import {createAccessAuthenticator} from './access-auth';
import {localAuthenticator} from './local-auth';

type Env={LEDGERLEAF_AUTH_MODE?:string;ACCESS_ISSUER?:string;ACCESS_AUDIENCE?:string;ACCESS_SUBJECT?:string;DB:Parameters<typeof d1Atomic>[0];ASSETS:{fetch(request:Request):Promise<Response>};LEDGERLEAF_SYNTHETIC_MODE?:string;LEDGERLEAF_HUMAN_TOKEN?:string;LEDGERLEAF_AGENT_TOKEN?:string};
function unavailable(){return new Response(JSON.stringify({error:'synthetic_runtime_unavailable'}),{status:503,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});}
export default {
 async fetch(request:Request,env:Env):Promise<Response>{
  // No production authentication is implemented. Fail closed unless explicitly configured.
  if(env.LEDGERLEAF_SYNTHETIC_MODE!=='enabled')return unavailable();
  try{
   const access=env.LEDGERLEAF_AUTH_MODE==='access';
   if(env.LEDGERLEAF_AUTH_MODE&&env.LEDGERLEAF_AUTH_MODE!=='access'&&env.LEDGERLEAF_AUTH_MODE!=='development')return unavailable();
   const authenticate=access?createAccessAuthenticator({issuer:env.ACCESS_ISSUER??'',audience:env.ACCESS_AUDIENCE??'',subject:env.ACCESS_SUBJECT??''}):await localAuthenticator(env.LEDGERLEAF_HUMAN_TOKEN??'',env.LEDGERLEAF_AGENT_TOKEN??'');
   if(access&&!await authenticate(request))return new Response('Unauthorized',{status:401,headers:{'Cache-Control':'no-store'}});
   const url=new URL(request.url);
   if(url.pathname.startsWith('/api/')){
    const db=d1Atomic(env.DB);
    return createHttpApi({credentialMode:access?'access':undefined,authenticate,repository:createRepository(db),imports:createImportService(db,sqlReviewStore(db))})(request);
   }
   if(request.method!=='GET'&&request.method!=='HEAD')return new Response(null,{status:405});
   const asset=await env.ASSETS.fetch(request);
   const headers=new Headers(asset.headers);
   headers.set('Cache-Control','no-store');
   headers.set('X-Content-Type-Options','nosniff');
   headers.set('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
   return new Response(asset.body,{status:asset.status,statusText:asset.statusText,headers});
  }catch{return unavailable();}
 }
};
