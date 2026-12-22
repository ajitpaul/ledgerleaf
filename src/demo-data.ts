import type {Transaction} from './domain';
import {netSpending} from './domain';

// Fictional, deterministic card activity. Never derived from statements.
export const demoAccounts = [
  {id:'everyday',name:'Everyday card'},
  {id:'travel',name:'Travel card'},
] as const;
export const demoMonths = Array.from({length:12},(_,i)=>{
  const d=new Date(Date.UTC(2025,11+i,1));
  return d.toISOString().slice(0,7);
});
const merchants = [
  ['Market Hall','Groceries',2200,10600],
  ['Fresh Basket','Groceries',1200,6800],
  ['City Café','Dining',450,2400],
  ['Corner Kitchen','Dining',1800,6800],
  ['Metro & Rail','Transport',350,3800],
  ['Studio Store','Shopping',1400,9500],
  ['Cinema House','Entertainment',1000,3600],
  ['Stream Service','Subscriptions',1299,1299],
  ['Neighbourhood Pharmacy','Health',850,4300],
  ['Bookshop & Co','Shopping',900,4200],
  ['Rail Ticket','Travel',2400,9800],
  ['City Hotel','Travel',8500,22000],
] as const;

export const demoTransactions: Transaction[] = demoMonths.flatMap((month,m)=>{
  const travelMonth = [2,5,7,10].includes(m);
  const purchases = Array.from({length:31},(_,i):Transaction=>{
    const seed=(m+1)*7919+(i+1)*3571;
    const merchantIndex=(travelMonth&&i%7===0)?10+(i%2):(seed%10);
    const [merchant,category,min,max]=merchants[merchantIndex];
    const accountId=merchantIndex>=10||i%9===0?'travel':'everyday';
    return {id:`demo-${month}-${i+1}`,accountId,date:`${month}-${String(1+(i*3+m)%28).padStart(2,'0')}`,
      merchant,category,currency:'EUR',amountMinor:min+(seed%(max-min+1)),kind:'purchase'};
  });
  const original=purchases[5];
  return [...purchases,
    {...original,id:`demo-${month}-refund`,date:`${month}-28`,amountMinor:Math.min(1900,original.amountMinor),kind:'refund' as const},
    {id:`demo-${month}-fee`,accountId:'everyday',date:`${month}-01`,merchant:'Card service fee',category:'Fees',currency:'EUR',amountMinor:499,kind:'fee' as const},
    {id:`demo-${month}-repayment`,accountId:'everyday',date:`${month}-28`,merchant:'Card repayment',category:'Transfers',currency:'EUR',amountMinor:50000+m*1900,kind:'repayment' as const},
  ];
});

export function filterDemoRows(rows:Transaction[],account:string,month:string){
  return rows.filter(r=>(account==='all'||r.accountId===account)&&(month==='all'||r.date.startsWith(month)));
}
export function monthlyDemoSpending(rows:Transaction[]){
  return demoMonths.map(month=>({month,amount:netSpending(filterDemoRows(rows,'all',month),'EUR')}));
}
export const demoMonthLabel=(month:string,short=false)=>new Intl.DateTimeFormat('en-GB',{month:short?'short':'long',...(short?{}:{year:'numeric'}),timeZone:'UTC'}).format(new Date(month+'-01T00:00:00Z'));
