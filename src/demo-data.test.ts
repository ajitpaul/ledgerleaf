import {describe,it,expect} from 'vitest';
import {demoAccounts,demoMonths,demoTransactions,filterDemoRows,monthlyDemoSpending} from './demo-data';
import {categoryTotals,netSpending} from './domain';
describe('standalone demo fixtures',()=>{
 it('generates exactly 408 fictional records with consistent identifiers and periods',()=>{
  expect(demoTransactions).toHaveLength(408);
  expect(new Set(demoTransactions.map(r=>r.id)).size).toBe(408);
  expect(demoMonths).toHaveLength(12);
  for(const row of demoTransactions){
   expect(demoAccounts.some(a=>a.id===row.accountId)).toBe(true);
   expect(row.currency).toBe('EUR');
   expect(Number.isSafeInteger(row.amountMinor)&&row.amountMinor>0).toBe(true);
   expect(row.date).toMatch(/^20\d\d-\d\d-\d\d$/);
   expect(new Date(row.date).toISOString().slice(0,10)).toBe(row.date);
  }
  for(const month of demoMonths)expect(filterDemoRows(demoTransactions,'all',month)).toHaveLength(34);
 });
 it('reconciles the monthly trends and category totals for each account',()=>{
  for(const account of ['all',...demoAccounts.map(a=>a.id)]){
   const rows=filterDemoRows(demoTransactions,account,'all');
   expect(monthlyDemoSpending(rows).reduce((sum,m)=>sum+m.amount,0)).toBe(netSpending(rows,'EUR'));
   expect(categoryTotals(rows,'EUR').reduce((sum,c)=>sum+c.amount,0)).toBe(netSpending(rows,'EUR'));
  }
 });
 it('refunds reduce spending and repayments are excluded',()=>{
  const rows=filterDemoRows(demoTransactions,'all',demoMonths[0]);
  expect(rows.filter(r=>r.kind==='refund')).toHaveLength(1);
  expect(rows.filter(r=>r.kind==='repayment')).toHaveLength(1);
  expect(netSpending(rows,'EUR')).toBe(rows.filter(r=>r.kind==='purchase'||r.kind==='fee').reduce((total,r)=>total+r.amountMinor,0)-rows.filter(r=>r.kind==='refund').reduce((total,r)=>total+r.amountMinor,0));
 });
});
