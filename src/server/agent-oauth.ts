import {createRemoteJWKSet,jwtVerify} from 'jose';
import type {JWTPayload} from 'jose';
import type {Principal} from './import-service';
export type AgentConfig={issuer:string;jwksUri:string;resource:string;subject:string;clientId:string};
const allowed=['accounts:read','transactions:import'];
function https(value:string){const url=new URL(value);if(url.protocol!=='https:'||url.username||url.password||url.hash||url.search)throw new Error('Invalid OAuth URL');return url;}
export function createAgentOAuth(config:AgentConfig,verify?:(token:string)=>Promise<JWTPayload>){
 const issuer=https(config.issuer),keysUrl=https(config.jwksUri),resource=https(config.resource);
 if(resource.pathname!=='/mcp'||keysUrl.origin!==issuer.origin||!config.subject.trim()||!config.clientId.trim())throw new Error('Invalid OAuth configuration');
 const keys=createRemoteJWKSet(keysUrl,{timeoutDuration:5000,cooldownDuration:30000});
 const check=verify??(async token=>(await jwtVerify(token,keys,{issuer:config.issuer,audience:config.resource,algorithms:['RS256'],typ:'at+jwt',requiredClaims:['sub','exp','iat','client_id','jti'],maxTokenAge:'1h'})).payload);
 const metadataUrl=resource.origin+'/.well-known/oauth-protected-resource/mcp';
 return {
 metadataUrl,
 metadata:{resource:config.resource,authorization_servers:[config.issuer],scopes_supported:allowed,bearer_methods_supported:['header']},
 async authenticate(request:Request):Promise<Principal|null>{
  const match=/^Bearer ([A-Za-z0-9._~-]+)$/i.exec(request.headers.get('authorization')??'');
  if(!match||match[1].length>16384)return null;
  try{
   const p=await check(match[1]);
   if(p.sub!==config.subject||p.client_id!==config.clientId||typeof p.scope!=='string')return null;
   const scopes=allowed.filter(scope=>(p.scope as string).split(/\s+/).includes(scope));
   if(!scopes.length)return null;
   return {ownerId:'access-demo',channel:'agent',scopes};
  }catch{return null;}
 }
 };
}
