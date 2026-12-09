import {describe,it,expect} from 'vitest';
import {localAuthenticator} from './local-auth';
describe('local credentials',()=>{
 it('separates agent and human scopes',async()=>{
 const auth=await localAuthenticator('a'.repeat(64),'b'.repeat(64));
 const call=(token:string)=>auth(new Request('http://localhost',{headers:{authorization:'Bearer '+token}}));
 expect(await call('c'.repeat(64))).toBeNull();
 expect(await call('a'.repeat(64))).toMatchObject({channel:'human'});
 expect((await call('b'.repeat(64)))?.scopes).not.toContain('transactions:approve');
 });
 it('fails closed without distinct tokens',async()=>{await expect(localAuthenticator('','')).rejects.toThrow();await expect(localAuthenticator('a'.repeat(64),'a'.repeat(64))).rejects.toThrow();});
});
