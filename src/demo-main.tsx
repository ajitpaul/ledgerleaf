import {useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import type {Transaction} from './domain';
import {categoryTotals,money,netSpending} from './domain';
import {demoAccounts,demoMonths,demoTransactions,demoMonthLabel,filterDemoRows,monthlyDemoSpending} from './demo-data';
import './demo.css';

const latest=demoMonths[demoMonths.length-1];
const pageSize=12;
const dateLabel=(date:string)=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
const typeLabel:Record<Transaction['kind'],string>={purchase:'Purchase',refund:'Refund',repayment:'Repayment',fee:'Fee',interest:'Interest'};
const accountName=(id:string)=>demoAccounts.find(a=>a.id===id)?.name??id;
const signedAmount=(row:Transaction)=>(row.kind==='refund'?'+':row.kind==='repayment'?'':'−')+money(row.amountMinor,row.currency);

function Demo(){
 const [dark,setDark]=useState(false);
 const [period,setPeriod]=useState(latest);
 const [account,setAccount]=useState('all');
 const [search,setSearch]=useState('');
 const [category,setCategory]=useState('all');
 const [sort,setSort]=useState<'newest'|'amount'>('newest');
 const [page,setPage]=useState(0);
 const [selected,setSelected]=useState<Transaction|null>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 const detailsTrigger=useRef<HTMLButtonElement|null>(null);

 const accountRows=filterDemoRows(demoTransactions,account,'all');
 const rows=filterDemoRows(accountRows,'all',period);
 const categories=categoryTotals(rows,'EUR');
 const spending=netSpending(rows,'EUR');
 const trend=monthlyDemoSpending(accountRows);
 const chartMax=Math.max(1,...trend.map(m=>m.amount));
 const categoryMax=Math.max(1,...categories.map(c=>Math.abs(c.amount)));
 const searchTerm=search.trim().toLowerCase();
 const visible=rows.filter(r=>(category==='all'||r.category===category)&&[r.merchant,r.category,typeLabel[r.kind],accountName(r.accountId)].some(s=>s.toLowerCase().includes(searchTerm)))
  .sort((a,b)=>sort==='newest'?b.date.localeCompare(a.date)||a.id.localeCompare(b.id):b.amountMinor-a.amountMinor||b.date.localeCompare(a.date));
 const pages=Math.max(1,Math.ceil(visible.length/pageSize));
 const start=page*pageSize;
 function setMonth(value:string){setPeriod(value);setCategory('all');setPage(0);}
 function setCard(value:string){setAccount(value);setCategory('all');setPage(0);}
 function showDetails(row:Transaction,button:HTMLButtonElement){detailsTrigger.current=button;setSelected(row);dialog.current?.showModal();}
 function resetFilters(){setSearch('');setCategory('all');setSort('newest');setPage(0);}

 return <div className={dark?'demo dark':'demo'}>
  <aside className="sidebar">
   <a className="brand" href="#overview"><span className="brand-mark" aria-hidden="true">L</span><span>Ledgerleaf</span></a>
   <div className="workspace"><strong>Demo workspace</strong><small>Personal finance</small></div>
   <nav aria-label="Dashboard navigation"><a href="#overview">Overview</a><a href="#spending">Spending</a><a href="#transactions">Transactions</a></nav>
   <div className="sidebar-bottom"><button className="theme-toggle" onClick={()=>setDark(v=>!v)}>{dark?'Switch to light mode':'Switch to dark mode'}</button><small>Fictional data · No account required</small></div>
  </aside>
  <main id="overview">
   <header className="page-head"><div><p className="eyebrow">Personal finance</p><h1>Spending overview</h1><p>Understand where your money goes.</p></div><div className="demo-label"><span aria-hidden="true" className="status-dot"/>Interactive demo</div></header>
   <div className="demo-notice">Explore 12 months of fictional card activity. Changes to filters are local; no account or financial information is required.</div>
   <section aria-label="Dashboard filters" className="toolbar">
    <label>Period<select value={period} onChange={e=>setMonth(e.target.value)}><option value="all">All 12 months</option>{[...demoMonths].reverse().map(m=><option key={m} value={m}>{demoMonthLabel(m)}</option>)}</select></label>
    <label>Account<select value={account} onChange={e=>setCard(e.target.value)}><option value="all">All cards</option>{demoAccounts.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
    <span className="toolbar-caption">{period==='all'?'Dec 2025 – Nov 2026':demoMonthLabel(period)} · EUR</span>
   </section>
   <section className="metrics" aria-label="Spending summary">
    <article><span>Net spending</span><strong>{money(spending,'EUR')}</strong><small>Purchases and fees, less refunds</small></article>
    <article><span>Transactions</span><strong>{rows.length}</strong><small>Including card repayments</small></article>
    <article><span>Top category</span><strong className="category-value">{categories[0]?.category??'—'}</strong><small>{money(categories[0]?.amount??0,'EUR')}</small></article>
   </section>
   <section className="analysis-grid" id="spending" aria-label="Spending analysis">
    <article className="panel trend-panel">
     <div className="panel-heading"><div><h2>Monthly spending</h2><p>Net spending across the last 12 demo months.</p></div><button className="text-button" onClick={()=>setMonth('all')}>All months</button></div>
     <div className="chart-scroll"><div className="chart" role="group" aria-label="Choose a month to filter the dashboard">
      {trend.map(({month,amount})=><button key={month} className={'month'+(period===month?' selected':'')} aria-pressed={period===month} aria-label={demoMonthLabel(month)+': '+money(amount,'EUR')} title={demoMonthLabel(month)+': '+money(amount,'EUR')} onClick={()=>setMonth(month)}>
       <svg viewBox="0 0 30 112" aria-hidden="true"><rect className="bar-track" x="3" y="0" width="24" height="112" rx="3"/><rect className="bar-fill" x="3" y={112-Math.max(0,amount)/chartMax*112} width="24" height={Math.max(0,amount)/chartMax*112} rx="3"/></svg>
       <span>{demoMonthLabel(month,true)}</span>
      </button>)}
     </div></div>
     <p className="chart-caption">{period==='all'?'Select a month to explore its transactions.':demoMonthLabel(period)+' · '+money(trend.find(t=>t.month===period)?.amount??0,'EUR')}</p>
    </article>
    <article className="panel category-panel">
     <div className="panel-heading"><div><h2>Spending by category</h2><p>Select a category to inspect transactions.</p></div></div>
     {categories.length===0?<p>No spending in this period.</p>:<div className="category-list">{categories.map(c=><button key={c.category} className="category-row" aria-pressed={category===c.category} onClick={()=>{setCategory(category===c.category?'all':c.category);setPage(0);}}><span>{c.category}</span><meter min={0} max={categoryMax} value={Math.abs(c.amount)} aria-label={c.category+' spending magnitude'}/><strong>{money(c.amount,'EUR')}</strong></button>)}</div>}
    </article>
   </section>
   <section id="transactions" className="panel transaction-panel">
    <div className="panel-heading"><div><h2>Transactions</h2><p>Explore purchases, refunds and repayments.</p></div><button className="text-button" onClick={resetFilters}>Reset filters</button></div>
    <div className="table-controls">
     <label className="search-label">Search<input type="search" value={search} onChange={e=>{setSearch(e.target.value);setPage(0);}} placeholder="Merchant, category or type"/></label>
     <label>Category<select value={category} onChange={e=>{setCategory(e.target.value);setPage(0);}}><option value="all">All categories</option>{[...new Set(rows.map(r=>r.category))].sort().map(c=><option key={c}>{c}</option>)}</select></label>
     <label>Sort<select value={sort} onChange={e=>{setSort(e.target.value as 'newest'|'amount');setPage(0);}}><option value="newest">Newest first</option><option value="amount">Largest amount</option></select></label>
    </div>
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Transaction table"><table><thead><tr><th scope="col">Date</th><th scope="col">Merchant</th><th scope="col">Account</th><th scope="col">Category</th><th scope="col">Type</th><th scope="col">Amount</th><th scope="col"><span className="sr-only">Details</span></th></tr></thead><tbody>
     {visible.slice(start,start+pageSize).map(row=><tr key={row.id}><td>{dateLabel(row.date)}</td><td><strong>{row.merchant}</strong></td><td>{accountName(row.accountId)}</td><td>{row.category}</td><td className={'kind '+row.kind}>{typeLabel[row.kind]}</td><td className="amount">{signedAmount(row)}</td><td><button className="detail-button" aria-label={'View '+row.merchant+' on '+dateLabel(row.date)} onClick={e=>showDetails(row,e.currentTarget)}>View</button></td></tr>)}
    </tbody></table></div>
    {!visible.length&&<div className="empty"><strong>No matching transactions</strong><p>Try a different search or reset your filters.</p><button onClick={resetFilters}>Reset filters</button></div>}
    <div className="pagination"><p role="status">{visible.length?start+1+'–'+Math.min(start+pageSize,visible.length)+' of '+visible.length:'0'} transactions</p><div><button disabled={page===0} onClick={()=>setPage(p=>p-1)}>Previous</button><button disabled={page+1>=pages} onClick={()=>setPage(p=>p+1)}>Next</button></div></div>
   </section>
   <footer>Ledgerleaf · Independent product exploration · All records are fictional.</footer>
  </main>
  <dialog ref={dialog} aria-labelledby="detail-title" onClose={()=>{setSelected(null);detailsTrigger.current?.focus();}} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}>
   {selected&&<div className="detail-content"><div className="panel-heading"><h2 id="detail-title">Transaction details</h2><button className="detail-button" autoFocus onClick={()=>dialog.current?.close()}>Close</button></div><p className="detail-merchant">{selected.merchant}</p><strong className="detail-amount">{signedAmount(selected)}</strong><dl><div><dt>Date</dt><dd>{dateLabel(selected.date)}</dd></div><div><dt>Account</dt><dd>{accountName(selected.accountId)}</dd></div><div><dt>Category</dt><dd>{selected.category}</dd></div><div><dt>Type</dt><dd>{typeLabel[selected.kind]}</dd></div><div><dt>Currency</dt><dd>{selected.currency}</dd></div></dl><p className="detail-note">{selected.kind==='refund'?'Refunds reduce net spending.':selected.kind==='repayment'?'Card repayments are transfers and do not count as spending.':'This transaction contributes to net spending.'} This is a fictional record.</p></div>}
  </dialog>
 </div>;
}
createRoot(document.getElementById('root')!).render(<Demo/>);
