import {describe,it,expect,vi} from 'vitest';
import {persistApprovedImport,previewDigest} from './import-writer';
import {sqliteAtomic} from './atomic-adapters';
const input={version:1,accountId:'demo',currency:'EUR',periodStart:'2026-11-01',periodEnd:'2026-11-30',fingerprint:'a'.repeat(64),expectedNetMinor:100,rows:[{id:'r',date:'2026-11-03',description:'Synthetic',currency:'EUR',amountMinor:100,kind:'purchase',evidence:'row 1'}]};
const approval=async()=>({ownerId:'owner',digest:await previewDigest(input),expiresAt:200,acknowledgeUnverified:false,acknowledgeDuplicates:false});
describe('approved persistence',()=>{
 it('uses one scoped batch and stable retry identity',async()=>{
 const batch=vi.fn(async()=>{}),db={batch,all:async()=>[]};
 const a=await approval();expect(await persistApprovedImport(db,a,input,100)).toEqual(await persistApprovedImport(db,a,input,100));
 expect(batch).toHaveBeenCalledTimes(2);expect(batch.mock.calls[0]).toEqual(batch.mock.calls[1]);
 });
 it('rejects changed or expired approval before writing',async()=>{
 const batch=vi.fn(async()=>{}),db={batch,all:async()=>[]},a=await approval();
 await expect(persistApprovedImport(db,a,{...input,expectedNetMinor:200},100)).rejects.toThrow();
 await expect(persistApprovedImport(db,a,input,200)).rejects.toThrow();expect(batch).not.toHaveBeenCalled();
 });
 it('rolls back local batch on error',async()=>{
 const exec=vi.fn(),run=vi.fn(()=>{throw new Error('failure')});
 const db=sqliteAtomic({exec,prepare:()=>({run,all:()=>[]})});
 await expect(db.batch([{sql:'INSERT',params:[]}])).rejects.toThrow();
 expect(exec.mock.calls).toEqual([['BEGIN IMMEDIATE'],['ROLLBACK']]);
 });
});
