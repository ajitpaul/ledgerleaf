import {describe,it,expect,vi} from 'vitest';
import {generateKeyPair,SignJWT,jwtVerify} from 'jose';
import {createAccessAuthenticator} from './access-auth';
const config={issuer:'https://demo.cloudflareaccess.com',audience:'sandbox-audience',subject:'allowed-subject'};
describe('Access identity boundary',()=>{
 it('rejects missing assertion and forged identity headers',async()=>{
 const verify=vi.fn(async()=>({sub:config.subject}));const auth=createAccessAuthenticator(config,verify);
 expect(await auth(new Request('https://demo.invalid',{headers:{'Cf-Access-Authenticated-User-Email':'fake@example.invalid'}}))).toBeNull();expect(verify).not.toHaveBeenCalled();
 });
 it('checks signed issuer, audience, expiry and subject',async()=>{
 const {privateKey,publicKey}=await generateKeyPair('RS256');
 const verify=async(token:string)=>(await jwtVerify(token,publicKey,{issuer:config.issuer,audience:config.audience,algorithms:['RS256'],requiredClaims:['sub','exp','iat']})).payload;
 const auth=createAccessAuthenticator(config,verify);
 const sign=(sub:string,aud=config.audience,exp='5m')=>new SignJWT({}).setProtectedHeader({alg:'RS256'}).setSubject(sub).setIssuer(config.issuer).setAudience(aud).setIssuedAt().setExpirationTime(exp).sign(privateKey);
 const call=(token:string)=>auth(new Request('https://demo.invalid',{headers:{'Cf-Access-Jwt-Assertion':token}}));
 expect(await call(await sign(config.subject))).toMatchObject({ownerId:'access-demo',channel:'human'});
 expect(await call(await sign('other'))).toBeNull();
 expect(await call(await sign(config.subject,'wrong'))).toBeNull();
 expect(await call(await sign(config.subject,config.audience,'-1m'))).toBeNull();
 expect(await call('invalid')).toBeNull();
 });
 it('rejects unsafe issuer configuration',()=>{expect(()=>createAccessAuthenticator({...config,issuer:'https://evil.invalid'})).toThrow();});
});
