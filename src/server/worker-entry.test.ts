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

describe('hosted MCP boundary',()=>{
 const configured=()=>({...env(),LEDGERLEAF_AUTH_MODE:'access',MCP_ENABLED:'enabled',MCP_ISSUER:'https://issuer.invalid',MCP_JWKS_URI:'https://issuer.invalid/jwks',MCP_RESOURCE:'https://sandbox.invalid/mcp',MCP_SUBJECT:'owner',MCP_CLIENT_ID:'client'});
 it('is disabled by default',async()=>{expect((await worker.fetch(request('/mcp'),env())).status).toBe(404);});
 it('exposes protected resource metadata and challenges unauthorized MCP requests',async()=>{const e=configured();const metadata=await worker.fetch(request('/.well-known/oauth-protected-resource/mcp'),e);expect(metadata.status).toBe(200);expect((await metadata.json() as {resource:string}).resource).toBe(e.MCP_RESOURCE);const r=await worker.fetch(request('/mcp'),e);expect(r.status).toBe(401);expect(r.headers.get('www-authenticate')).toContain('resource_metadata=');expect(e.DB.prepare).not.toHaveBeenCalled();});
});
