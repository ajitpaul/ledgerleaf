import {describe,it,expect} from 'vitest';
import {netSpending,categoryTotals} from './domain';
import {transactions} from './fixtures';
describe('financial totals',()=>{
 it('excludes repayments and subtracts refunds',()=>expect(netSpending(transactions.filter(t=>t.date.startsWith('2026-11')),'EUR')).toBe(53981));
 it('does not combine currencies',()=>expect(netSpending(transactions,'INR')).toBe(0));
 it('reconciles categories to net spending',()=>expect(categoryTotals(transactions,'EUR').reduce((s,c)=>s+c.amount,0)).toBe(netSpending(transactions,'EUR')));
});