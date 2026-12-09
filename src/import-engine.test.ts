import {describe,it,expect} from 'vitest';
import {previewStatement} from './import-engine';
const row={id:'a',date:'2026-11-03',description:'Synthetic store',currency:'EUR',amountMinor:1000,kind:'purchase',evidence:'page 1 row 1'};
const statement={version:1,accountId:'demo',periodStart:'2026-11-01',periodEnd:'2026-11-30',currency:'EUR',fingerprint:'a'.repeat(64),rows:[row]};
describe('statement preview',()=>{
 it('reconciles purchases, refunds and repayments',()=>{
  const result=previewStatement({...statement,expectedNetMinor:700,rows:[row,{...row,id:'b',kind:'refund',amountMinor:200},{...row,id:'c',kind:'repayment',amountMinor:100}]});
  expect(result).toMatchObject({ok:true,netMinor:700,reconciliation:'matched',requiresReview:true});
 });
 it('never treats absent totals as reconciled',()=>expect(previewStatement(statement)).toMatchObject({ok:true,reconciliation:'unverified'}));
 it('reports mismatches',()=>expect(previewStatement({...statement,expectedNetMinor:1})).toMatchObject({ok:true,reconciliation:'mismatch'}));
 it('preserves identical purchases and flags them',()=>expect(previewStatement({...statement,rows:[row,{...row,id:'b'}]})).toMatchObject({ok:true,netMinor:2000,duplicateCandidates:[['a','b']]}));
 it.each([{date:'2026-02-30'},{amountMinor:1.5},{amountMinor:-1},{currency:'USD'},{kind:'unknown'},{evidence:''},{unexpected:true}])('rejects invalid rows %j',patch=>expect(previewStatement({...statement,rows:[{...row,...patch}]}).ok).toBe(false));
 it('rejects duplicate IDs',()=>expect(previewStatement({...statement,rows:[row,row]}).ok).toBe(false));
 it('rejects unsafe sum',()=>expect(previewStatement({...statement,rows:[{...row,amountMinor:Number.MAX_SAFE_INTEGER},{...row,id:'b',amountMinor:1}]}).ok).toBe(false));
 it('rejects malformed or oversized input',()=>{for(const input of [null,[],{...statement,rows:[]},{...statement,rows:Array(2001).fill(row)},{...statement,version:2}])expect(previewStatement(input).ok).toBe(false)});
});
