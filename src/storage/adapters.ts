import type { QueryExecutor, SqlValue } from './contracts';
// Structural interfaces keep Node-only modules out of the Worker/browser build.
export interface LocalSqlite { prepare(sql:string): { all(...params:SqlValue[]):unknown[] }; }
export interface D1Binding { prepare(sql:string): { bind(...params:SqlValue[]): { all<T>():Promise<{success:boolean;results:T[]}> } }; }
export function sqliteExecutor(db:LocalSqlite):QueryExecutor {
 return {async all<T>(sql:string,params:readonly SqlValue[]){return db.prepare(sql).all(...params) as T[];}};
}
export function d1Executor(db:D1Binding):QueryExecutor {
 return {async all<T>(sql:string,params:readonly SqlValue[]){const result=await db.prepare(sql).bind(...params).all<T>();if(!result.success)throw new Error('Database query failed');return result.results;}};
}
