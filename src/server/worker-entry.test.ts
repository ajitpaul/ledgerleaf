import {describe,it,expect,vi} from 'vitest';
import worker from './worker-entry';
const request=(path:string,headers?:HeadersInit)=>new Request('https://sandbox.invalid'+path,{headers});
const env=()=>({DB:{prepare:vi.fn(()=>{throw new Error('unexpected database access');}),batch:async()=>[]},ASSETS:{fetch:vi.fn(async()=>new Response('demo'))},LEDGERLEAF_HUMAN_TOKEN:'a'.repeat(64),LEDGERLEAF_AGENT_TOKEN:'b'.repeat(64),LEDGERLEAF_SYNTHETIC_MODE:'enabled'});
describe('Worker sandbox boundary',()=>{
 it('fails closed without explicit opt in',async()=>{const e=env();e.LEDGERLEAF_SYNTHETIC_MODE='';expect((await worker.fetch(request('/'),e)).status).toBe(503);expect(e.ASSETS.fetch).not.toHaveBeenCalled();});
 it('fails closed with missing secrets',async()=>{const e=env();e.LEDGERLEAF_HUMAN_TOKEN='';expect((await worker.fetch(request('/api/health'),e)).status).toBe(503);});
 it('rejects unauthorized records without querying D1',async()=>{const e=env();expect((await worker.fetch(request('/api/accounts'),e)).status).toBe(401);expect(e.DB.prepare).not.toHaveBeenCalled();});
 it('rejects agent approval',async()=>{const e=env();const r=await worker.fetch(new Request('https://sandbox.invalid/api/imports/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/approve',{method:'POST',headers:{authorization:'Bearer '+e.LEDGERLEAF_AGENT_TOKEN}}),e);expect(r.status).toBe(403);});
 it('serves assets with restrictive headers',async()=>{const e=env();const r=await worker.fetch(request('/'),e);expect(r.status).toBe(200);expect(r.headers.get('cache-control')).toBe('no-store');expect(r.headers.get('content-security-policy')).toContain("frame-ancestors 'none'");});
});
