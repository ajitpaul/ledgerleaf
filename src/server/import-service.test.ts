import {describe,it,expect,vi} from 'vitest';
import {createImportService,memoryReviewStore} from './import-service';
import type {AtomicExecutor} from '../storage/import-writer';
const input={version:1,accountId:'card',currency:'EUR',periodStart:'2026-11-01',periodEnd:'2026-11-30',fingerprint:'a'.repeat(64),expectedNetMinor:100,rows:[{id:'r',date:'2026-11-03',description:'Synthetic',currency:'EUR',amountMinor:100,kind:'purchase',evidence:'row 1'}]};
const human={ownerId:'owner',scopes:['transactions:import','transactions:approve'],channel:'human' as const};
function setup(){
 let now=100;const batch=vi.fn(async()=>{});
 const db:AtomicExecutor={batch,async all<T>(sql:string){return (sql.includes('FROM accounts')?[{id:'card',name:'Demo',currency:'EUR'}]:[]) as T[];}};
 return {service:createImportService(db,memoryReviewStore(()=>now),()=>now),batch,expire:()=>{now+=16*60*1000;}};
}
const confirm=(digest:string)=>({digest,acknowledgeUnverified:false,acknowledgeDuplicates:false});
describe('server-side review lifecycle',()=>{
 it('commits only the stored reviewed proposal',async()=>{
 const {service,batch}=setup();const p=await service.preview(human,input);p.statement.rows[0].amountMinor=999;
 await service.approve(human,p.id,confirm(p.digest));expect(batch).toHaveBeenCalledTimes(1);
 });
 it('rejects agent approval even with scope',async()=>{
 const {service,batch}=setup();const p=await service.preview(human,input);
 await expect(service.approve({...human,channel:'agent'},p.id,confirm(p.digest))).rejects.toMatchObject({status:403});expect(batch).not.toHaveBeenCalled();
 });
 it('isolates owners and rejects changed digest and expired preview',async()=>{
 const {service,batch,expire}=setup();const p=await service.preview(human,input);
 await expect(service.approve({...human,ownerId:'other'},p.id,confirm(p.digest))).rejects.toMatchObject({status:404});
 await expect(service.approve(human,p.id,confirm('wrong'))).rejects.toMatchObject({status:409});
 expire();await expect(service.approve(human,p.id,confirm(p.digest))).rejects.toMatchObject({status:410});expect(batch).not.toHaveBeenCalled();
 });
 it('rejects missing scope and foreign account',async()=>{
 const {service}=setup();
 await expect(service.preview({...human,scopes:[]},input)).rejects.toMatchObject({status:403});
 await expect(service.preview(human,{...input,accountId:'other'})).rejects.toMatchObject({status:404});
 });
});

describe('review handoff',()=>{
 it('lets the same owner retrieve an agent proposal without writing',async()=>{
 const {service,batch}=setup();const agent={...human,channel:'agent' as const};const p=await service.preview(agent,input);
 const review=await service.retrieve(human,p.id);expect(review.digest).toBe(p.digest);expect(review.statement.rows[0].amountMinor).toBe(100);expect(batch).not.toHaveBeenCalled();
 await service.approve(human,review.id,confirm(review.digest));expect(batch).toHaveBeenCalledTimes(1);
 });
 it('rejects agents, foreign owners and expired previews',async()=>{
 const {service,expire}=setup();const p=await service.preview(human,input);
 await expect(service.retrieve({...human,channel:'agent'},p.id)).rejects.toMatchObject({status:403});
 await expect(service.retrieve({...human,ownerId:'other'},p.id)).rejects.toMatchObject({status:404});
 expire();await expect(service.retrieve(human,p.id)).rejects.toMatchObject({status:410});
 });
});
