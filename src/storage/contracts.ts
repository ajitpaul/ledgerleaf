import type { Statement, Proposal } from '../import-engine';
export type Account = { id:string; name:string; currency:Statement['currency'] };
export type StoredTransaction = Proposal & { accountId:string; statementId:string };
export type SqlValue = string | number | null;
export interface QueryExecutor {
 all<T>(sql:string, params:readonly SqlValue[]):Promise<T[]>;
}
export interface FinancialRepository {
 listAccounts(ownerId:string):Promise<Account[]>;
 listTransactions(ownerId:string, accountId:string, limit:number):Promise<StoredTransaction[]>;
 hasStatement(ownerId:string, accountId:string, fingerprint:string):Promise<boolean>;
}
