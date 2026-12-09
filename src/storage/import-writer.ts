import {previewStatement} from '../import-engine';
import type {QueryExecutor,SqlValue} from './contracts';
export type Command={sql:string;params:SqlValue[]};
export interface AtomicExecutor extends QueryExecutor { batch(commands:readonly Command[]):Promise<void> }
export type Approval={ownerId:string; digest:string; expiresAt:number; acknowledgeUnverified:boolean; acknowledgeDuplicates:boolean};
export async function previewDigest(input:unknown):Promise<string>{
 const p=previewStatement(input);if(!p.ok)throw new Error('Invalid statement');
 const bytes=new TextEncoder().encode(JSON.stringify(p.statement));
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
}
/** Internal boundary only: approval must be loaded from a trusted server-side review record,
 * never constructed from request arguments. No HTTP endpoint is provided. */
export async function persistApprovedImport(db:AtomicExecutor,approval:Approval,input:unknown,now=Date.now()){
 const p=previewStatement(input);if(!p.ok)throw new Error('Invalid statement');
 if(!approval.ownerId.trim()||!Number.isFinite(approval.expiresAt)||approval.expiresAt<=now)throw new Error('Invalid approval');
 const digest=await previewDigest(p.statement);
 if(digest!==approval.digest)throw new Error('Preview changed');
 if(p.reconciliation==='mismatch')throw new Error('Reconciliation mismatch');
 if(p.reconciliation==='unverified'&&!approval.acknowledgeUnverified)throw new Error('Unverified total');
 if(p.duplicateCandidates.length&&!approval.acknowledgeDuplicates)throw new Error('Duplicate review required');
 const s=p.statement, owner=approval.ownerId;
 // The digest is the statement ID. A changed payload with the same fingerprint fails
 // the unique constraint; an exact retry is a no-op. Foreign keys enforce ownership.
 const commands:Command[]=[{sql:'INSERT INTO statements (owner_id,account_id,id,currency,fingerprint,period_start,period_end,expected_net_minor) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(owner_id,account_id,id) DO NOTHING',params:[owner,s.accountId,digest,s.currency,s.fingerprint,s.periodStart,s.periodEnd,s.expectedNetMinor??null]}];
 for(const row of s.rows)commands.push({sql:'INSERT INTO transactions (owner_id,account_id,statement_id,id,transaction_date,description,currency,amount_minor,kind,evidence) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(owner_id,account_id,statement_id,id) DO NOTHING',params:[owner,s.accountId,digest,row.id,row.date,row.description,row.currency,row.amountMinor,row.kind,row.evidence]});
 await db.batch(commands);
 return {statementId:digest,rowCount:s.rows.length};
}
