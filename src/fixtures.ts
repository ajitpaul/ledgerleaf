import type { Transaction } from './domain';
export const accounts = [{id:'everyday',name:'Everyday card'},{id:'travel',name:'Travel card'}];
export const transactions: Transaction[] = [
  {id:'1',accountId:'everyday',date:'2026-11-02',merchant:'Market Hall',category:'Groceries',currency:'EUR',amountMinor:6482,kind:'purchase'},
  {id:'2',accountId:'everyday',date:'2026-11-05',merchant:'Studio Store',category:'Shopping',currency:'EUR',amountMinor:3999,kind:'purchase'},
  {id:'3',accountId:'everyday',date:'2026-11-07',merchant:'Stream Service',category:'Entertainment',currency:'EUR',amountMinor:1399,kind:'purchase'},
  {id:'4',accountId:'travel',date:'2026-11-12',merchant:'Rail Ticket',category:'Transport',currency:'EUR',amountMinor:5800,kind:'purchase'},
  {id:'5',accountId:'travel',date:'2026-11-14',merchant:'City Hotel',category:'Travel',currency:'EUR',amountMinor:24900,kind:'purchase'},
  {id:'6',accountId:'everyday',date:'2026-11-16',merchant:'Studio Store',category:'Shopping',currency:'EUR',amountMinor:1999,kind:'refund'},
  {id:'7',accountId:'everyday',date:'2026-10-12',merchant:'Market Hall',category:'Groceries',currency:'EUR',amountMinor:8200,kind:'purchase'},
  {id:'8',accountId:'travel',date:'2026-11-18',merchant:'City Cafe',category:'Dining',currency:'EUR',amountMinor:3200,kind:'purchase'},
  {id:'9',accountId:'everyday',date:'2026-11-22',merchant:'Market Hall',category:'Groceries',currency:'EUR',amountMinor:10200,kind:'purchase'},
  {id:'10',accountId:'travel',date:'2026-11-24',merchant:'Card repayment',category:'Transfers',currency:'EUR',amountMinor:20000,kind:'repayment'}
];