import type { Account, FinancialRepository, QueryExecutor, StoredTransaction } from './contracts';
/** ownerId must come from trusted authenticated context, never a request body. */
export function createRepository(db:QueryExecutor):FinancialRepository {
 function scope(ownerId:string){if(typeof ownerId!=='string'||!ownerId.trim())throw new Error('Owner scope required');}
 return {
 async listAccounts(ownerId){scope(ownerId);return db.all<Account>('SELECT id, name, currency FROM accounts WHERE owner_id = ? ORDER BY id',[ownerId]);},
 async listTransactions(ownerId,accountId,limit){
 scope(ownerId);if(!accountId.trim()||!Number.isInteger(limit)||limit<1||limit>500)throw new Error('Invalid query bounds');
 return db.all<StoredTransaction>('SELECT id, account_id AS accountId, statement_id AS statementId, transaction_date AS date, description, currency, amount_minor AS amountMinor, kind, evidence FROM transactions WHERE owner_id = ? AND account_id = ? ORDER BY transaction_date DESC, statement_id, id LIMIT ?',[ownerId,accountId,limit]);
 },
 async hasStatement(ownerId,accountId,fingerprint){scope(ownerId);const rows=await db.all<{found:number}>('SELECT 1 AS found FROM statements WHERE owner_id = ? AND account_id = ? AND fingerprint = ? LIMIT 1',[ownerId,accountId,fingerprint]);return rows.length>0;}
 };
}
