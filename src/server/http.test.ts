import {describe,it,expect,vi} from 'vitest';
import {createHttpApi} from './http';
import {createImportService,memoryReviewStore} from './import-service';
import {createRepository} from '../storage/repository';
import type {AtomicExecutor} from '../storage/import-writer';
const db:AtomicExecutor={async all<T>(){return [] as T[];},async batch(){}};
const repo=createRepository(db);
const human={ownerId:'owner',scopes:['accounts:read','transactions:read','transactions:approve','transactions:import'],channel:'human' as const};
function setup(){
 const authenticate=vi.fn(async(req:Request)=>req.headers.get('authorization')==='Bearer valid'?human:null);
 return {handle:createHttpApi({authenticate,repository:repo,imports:createImportService(db,memoryReviewStore())}),authenticate};
}
const request=(path:string,init:RequestInit={})=>new Request('https://demo.invalid'+path,init);
describe('HTTP boundary',()=>{
 it('exposes health without financial data',async()=>{const {handle}=setup();expect(await (await handle(request('/api/health'))).json()).toEqual({status:'ok'});});
 it('requires verified bearer identity',async()=>{const {handle,authenticate}=setup();expect((await handle(request('/api/accounts',{headers:{'x-owner-id':'owner'}}))).status).toBe(401);expect(authenticate).not.toHaveBeenCalled();expect((await handle(request('/api/accounts',{headers:{authorization:'Bearer invalid'}}))).status).toBe(401);});
 it('returns no-store for authenticated data',async()=>{const {handle}=setup();const r=await handle(request('/api/accounts',{headers:{authorization:'Bearer valid'}}));expect(r.status).toBe(200);expect(r.headers.get('cache-control')).toBe('no-store');});
 it('rejects invalid limits',async()=>{const {handle}=setup();expect((await handle(request('/api/transactions?accountId=card&limit=501',{headers:{authorization:'Bearer valid'}}))).status).toBe(400);});
 it('rejects malformed or oversized JSON',async()=>{const {handle}=setup();for(const [data,status] of [['{',400],[' '.repeat(2*1024*1024+1),413]] as const){expect((await handle(request('/api/imports/preview',{method:'POST',headers:{authorization:'Bearer valid','content-type':'application/json'},body:data}))).status).toBe(status);}});
 it('rejects agent approval even if scope is misconfigured',async()=>{const handle=createHttpApi({authenticate:async()=>({...human,channel:'agent'}),repository:repo,imports:createImportService(db,memoryReviewStore())});expect((await handle(request('/api/imports/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/approve',{method:'POST',headers:{authorization:'Bearer valid'}}))).status).toBe(403);});
});

describe('Access transport',()=>{
 it('blocks cross-origin writes and accepts verified reads without bearer',async()=>{
 const authenticate=vi.fn(async()=>human);const handle=createHttpApi({credentialMode:'access',authenticate,repository:repo,imports:createImportService(db,memoryReviewStore())});
 expect((await handle(request('/api/accounts'))).status).toBe(200);
 for(const origin of ['https://evil.invalid','null'])expect((await handle(request('/api/imports/preview',{method:'POST',headers:{origin}}))).status).toBe(403);
 expect((await handle(request('/api/imports/preview',{method:'POST'}))).status).toBe(403);
 });
});
