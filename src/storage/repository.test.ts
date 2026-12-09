import {describe,it,expect,vi} from 'vitest';
import {createRepository} from './repository';
import {sqliteExecutor,d1Executor} from './adapters';
describe('scoped storage contracts',()=>{
 it('binds owner and account instead of interpolating input',async()=>{
 const all=vi.fn(async()=>[]);const repo=createRepository({all});
 await repo.listTransactions("owner' OR 1=1",'card',20);
 expect(all).toHaveBeenCalledWith(expect.stringContaining('WHERE owner_id = ? AND account_id = ?'),["owner' OR 1=1",'card',20]);
 });
 it('rejects empty scope and excessive query bounds',async()=>{
 const repo=createRepository({all:async()=>[]});
 await expect(repo.listAccounts('')).rejects.toThrow();
 await expect(repo.listTransactions('owner','card',501)).rejects.toThrow();
 });
 it('adapts local parameter bindings',async()=>{
 const all=vi.fn(()=>[{id:'demo'}]);const db=sqliteExecutor({prepare:()=>({all})});
 expect(await db.all('SELECT ?', ['demo'])).toEqual([{id:'demo'}]);expect(all).toHaveBeenCalledWith('demo');
 });
 it('rejects failed D1 results',async()=>{
 const db=d1Executor({prepare:()=>({bind:()=>({all:async()=>({success:false,results:[]})})})});
 await expect(db.all('SELECT 1',[])).rejects.toThrow();
 });
});
