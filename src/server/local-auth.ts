import type {Principal} from './import-service';
const encode=(value:string)=>new TextEncoder().encode(value);
async function digest(value:string){return new Uint8Array(await crypto.subtle.digest('SHA-256',encode(value)));}
function same(a:Uint8Array,b:Uint8Array){let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];return diff===0;}
/** Explicitly configured local-only credentials. Not OAuth or a browser session. */
export async function localAuthenticator(humanToken:string,agentToken:string){
 if(!/^[a-f0-9]{64}$/.test(humanToken)||!/^[a-f0-9]{64}$/.test(agentToken)||humanToken===agentToken)throw new Error('Configure two distinct 32-byte hex tokens');
 const human=await digest(humanToken),agent=await digest(agentToken);
 return async(request:Request):Promise<Principal|null>=>{
 const match=/^Bearer ([a-f0-9]{64})$/i.exec(request.headers.get('authorization')??'');
 if(!match)return null;
 const token=await digest(match[1]);
 if(same(token,human))return {ownerId:'local-demo',channel:'human',scopes:['accounts:read','transactions:read','transactions:import','transactions:approve']};
 if(same(token,agent))return {ownerId:'local-demo',channel:'agent',scopes:['accounts:read','transactions:import']};
 return null;
 };
}
