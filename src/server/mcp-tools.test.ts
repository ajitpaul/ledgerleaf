import {describe,it,expect,vi} from 'vitest';
import {createMcpTools} from './mcp-tools';
import {createImportService,memoryReviewStore} from './import-service';
import {createRepository} from '../storage/repository';
import type {AtomicExecutor} from '../storage/import-writer';
const agent={ownerId:'owner',channel:'agent' as const,scopes:['accounts:read','transactions:import']};
const input={version:1,accountId:'card',currency:'EUR',periodStart:'2026-11-01',periodEnd:'2026-11-30',fingerprint:'a'.repeat(64),expectedNetMinor:100,rows:[{id:'r',date:'2026-11-03',description:'Synthetic',currency:'EUR',amountMinor:100,kind:'purchase',evidence:'row 1'}]};
function setup(){
 const batch=vi.fn(async()=>{});
 const db:AtomicExecutor={batch,async all<T>(sql:string){return (sql.includes('FROM accounts')?[{id:'card',name:'Demo',currency:'EUR'}]:[]) as T[];}};
 return {batch,tools:createMcpTools({repository:createRepository(db),imports:createImportService(db,memoryReviewStore())})};
}
describe('MCP tool boundary',()=>{
 it('exposes only scoped tools and no approval operation',async()=>{
 const {tools}=setup();expect(tools.list(agent).map(t=>t.name)).toEqual(['list_accounts','validate_statement','preview_import']);
 expect(tools.list({...agent,scopes:['accounts:read']}).map(t=>t.name)).toEqual(['list_accounts']);
 await expect(tools.call(agent,'approve_import',{})).rejects.toMatchObject({status:404});
 });
 it('rejects identity overrides and missing scope',async()=>{
 const {tools}=setup();await expect(tools.call(agent,'list_accounts',{ownerId:'other'})).rejects.toMatchObject({status:400});
 await expect(tools.call({...agent,scopes:[]},'preview_import',{statement:input})).rejects.toMatchObject({status:403});
 });
 it('validates and prepares a preview without writing transactions',async()=>{
 const {tools,batch}=setup();
 expect(await tools.call(agent,'validate_statement',{statement:input})).toMatchObject({valid:true,netMinor:100});
 expect(await tools.call(agent,'preview_import',{statement:input})).toMatchObject({requiresHumanApproval:true,reconciliation:'matched',rowCount:1});
 expect(batch).not.toHaveBeenCalled();
 });
 it('rejects malformed or oversized proposals',async()=>{
 const {tools}=setup();expect(await tools.call(agent,'validate_statement',{statement:{}})).toMatchObject({valid:false});
 await expect(tools.call(agent,'preview_import',{statement:{...input,expectedNetMinor:10000,rows:Array.from({length:100},(_,i)=>({...input.rows[0],id:String(i)}))}})).rejects.toMatchObject({status:400});
 });
});
