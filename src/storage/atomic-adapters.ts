import {sqliteExecutor,d1Executor} from './adapters';
import type {LocalSqlite,D1Binding} from './adapters';
import type {AtomicExecutor,Command} from './import-writer';
import type {SqlValue} from './contracts';
interface LocalWrite extends LocalSqlite {exec(sql:string):void;prepare(sql:string):{all(...params:SqlValue[]):unknown[];run(...params:SqlValue[]):unknown}}
export function sqliteAtomic(db:LocalWrite):AtomicExecutor{
 // Caller owns the connection and enables foreign keys; no await inside transaction.
 return {...sqliteExecutor(db),async batch(commands:readonly Command[]){
 db.exec('BEGIN IMMEDIATE');
 try{for(const c of commands)db.prepare(c.sql).run(...c.params);db.exec('COMMIT');}
 catch(error){db.exec('ROLLBACK');throw error;}
 }};
}
type Bound=ReturnType<ReturnType<D1Binding['prepare']>['bind']>;
interface D1Write extends D1Binding {batch(statements:Bound[]):Promise<{success:boolean}[]>}
export function d1Atomic(db:D1Write):AtomicExecutor{
 return {...d1Executor(db),async batch(commands:readonly Command[]){
 // Conservative limit until deployed D1 batch limits are verified. Reject, never split.
 if(commands.length>100)throw new Error('Import exceeds configured D1 batch limit');
 const results=await db.batch(commands.map(c=>db.prepare(c.sql).bind(...c.params)));
 if(results.length!==commands.length||results.some(r=>!r.success))throw new Error('Database batch failed');
 }};
}
