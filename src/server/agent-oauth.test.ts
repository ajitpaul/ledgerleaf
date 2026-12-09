import {describe,it,expect} from 'vitest';
import {generateKeyPair,SignJWT,jwtVerify} from 'jose';
import {createAgentOAuth} from './agent-oauth';
const config={issuer:'https://issuer.invalid',jwksUri:'https://issuer.invalid/jwks',resource:'https://ledger.invalid/mcp',subject:'allowed',clientId:'client'};
describe('agent OAuth boundary',()=>{
 it('verifies signed tokens and limits scopes to agent capabilities',async()=>{
 const {privateKey,publicKey}=await generateKeyPair('RS256');
 const verify=async(token:string)=>(await jwtVerify(token,publicKey,{issuer:config.issuer,audience:config.resource,algorithms:['RS256'],typ:'at+jwt',requiredClaims:['sub','exp','iat','client_id','jti']})).payload;
 const auth=createAgentOAuth(config,verify);
 const sign=(sub='allowed',client_id='client',aud=config.resource,exp='5m',typ='at+jwt')=>new SignJWT({client_id,scope:'accounts:read transactions:approve'}).setProtectedHeader({alg:'RS256',typ}).setIssuer(config.issuer).setAudience(aud).setSubject(sub).setJti('synthetic').setIssuedAt().setExpirationTime(exp).sign(privateKey);
 const call=(token:string)=>auth.authenticate(new Request(config.resource,{headers:{authorization:'Bearer '+token}}));
 expect(await call(await sign())).toEqual({ownerId:'access-demo',channel:'agent',scopes:['accounts:read']});
 expect(await call(await sign('other'))).toBeNull();
 expect(await call(await sign('allowed','other'))).toBeNull();
 expect(await call(await sign('allowed','client','wrong'))).toBeNull();
 expect(await call(await sign('allowed','client',config.resource,'-1m'))).toBeNull();
 expect(await call(await sign('allowed','client',config.resource,'5m','JWT'))).toBeNull();
 expect(await call('invalid')).toBeNull();
 });
 it('rejects unsafe configuration',()=>{expect(()=>createAgentOAuth({...config,jwksUri:'https://other.invalid/jwks'})).toThrow();});
 it('advertises only the agent scopes',()=>{const auth=createAgentOAuth(config);expect(auth.metadata.resource).toBe(config.resource);expect(auth.metadata.scopes_supported).not.toContain('transactions:approve');});
});
