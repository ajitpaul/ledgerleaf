import {createRemoteJWKSet,jwtVerify} from 'jose';
import type {Principal} from './import-service';
export type AccessConfig={issuer:string;audience:string;subject:string};
export type AccessVerifier=(token:string)=>Promise<{sub?:string;exp?:number;iat?:number}>;
export function createAccessAuthenticator(config:AccessConfig,verify?:AccessVerifier){
 const issuer=new URL(config.issuer);
 if(issuer.protocol!=='https:'||!issuer.hostname.endsWith('.cloudflareaccess.com')||issuer.origin!==config.issuer||!config.audience.trim()||!config.subject.trim())throw new Error('Invalid Access configuration');
 const keys=createRemoteJWKSet(new URL('/cdn-cgi/access/certs',issuer),{timeoutDuration:5000,cooldownDuration:30000});
 const check=verify??(async(token:string)=>(await jwtVerify(token,keys,{issuer:issuer.origin,audience:config.audience,algorithms:['RS256'],requiredClaims:['sub','exp','iat'],maxTokenAge:'24h'})).payload);
 return async(request:Request):Promise<Principal|null>=>{
  const token=request.headers.get('Cf-Access-Jwt-Assertion');
  if(!token||token.length>16384)return null;
  try{
   const payload=await check(token);
   if(payload.sub!==config.subject)return null;
   // Single-owner sandbox, deliberately distinct from development token identity.
   return {ownerId:'access-demo',channel:'human',scopes:['accounts:read','transactions:read','transactions:import','transactions:approve']};
  }catch{return null;}
 };
}
