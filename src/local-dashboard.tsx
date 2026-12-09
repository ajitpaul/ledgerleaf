import {useEffect,useRef,useState} from 'react';
import {money,netSpending,categoryTotals} from './domain';
import type {Transaction} from './domain';
import type {Account,StoredTransaction} from './storage/contracts';
import type {Statement} from './import-engine';
type Review={id:string;digest:string;expiresAt:number;statement:Statement;netMinor:number;reconciliation:'matched'|'mismatch'|'unverified';duplicateCandidates:string[][];alreadyImported:boolean};
export function LocalDashboard(){
 const autoStarted=useRef(false);
 const [loaded,setLoaded]=useState(false);
 const [month,setMonth]=useState('all');
 const [search,setSearch]=useState('');
 const [sort,setSort]=useState<'newest'|'amount'>('newest');
 const [token,setToken]=useState('');
 const access=import.meta.env.MODE==='accesssandbox';
 const [accounts,setAccounts]=useState<Account[]>([]);
 const [account,setAccount]=useState('');
 const [rows,setRows]=useState<StoredTransaction[]>([]);
 const [previewId,setPreviewId]=useState('');
 const [review,setReview]=useState<Review|null>(null);
 const [busy,setBusy]=useState(false);
 const [connected,setConnected]=useState(false);
 const [message,setMessage]=useState('');
 const [unverified,setUnverified]=useState(false);
 const [duplicates,setDuplicates]=useState(false);
 const [approved,setApproved]=useState(false);
 async function api<T>(path:string,body?:unknown):Promise<T>{
  const response=await fetch(path,{method:body===undefined?'GET':'POST',headers:{...(access?{}:{Authorization:'Bearer '+token}),...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)}),cache:'no-store',redirect:'error'});
  if(!response.ok)throw new Error('Request failed ('+response.status+'). Check your connection and authentication.');
  return await response.json() as T;
 }
 async function run(action:()=>Promise<void>){setBusy(true);setMessage('');try{await action();}catch(e){setMessage(e instanceof Error?e.message:'Request failed');}finally{setBusy(false);}}
 async function load(id:string){setLoaded(false);setRows([]);setAccount(id);if(id)setRows(await api<StoredTransaction[]>('/api/transactions?accountId='+encodeURIComponent(id)+'&limit=500'));setLoaded(true);}
 function reset(){setLoaded(false);setMonth('all');setSearch('');setConnected(false);setAccounts([]);setAccount('');setRows([]);setReview(null);setToken('');setPreviewId('');setMessage('');setApproved(false);setUnverified(false);setDuplicates(false);}
 async function connect(){await run(async()=>{const a=await api<Account[]>('/api/accounts');await load(a[0]?.id??'');setAccounts(a);setConnected(true);});}
 useEffect(()=>{if(access&&!autoStarted.current){autoStarted.current=true;void connect();}},[access]);
 async function preview(){await run(async()=>{
  setReview(null);setApproved(false);setUnverified(false);setDuplicates(false);
  const a=accounts.find(a=>a.id===account);if(!a)throw new Error('Select an account');
  const source='ledgerleaf-synthetic-demo-v1:'+a.id;
  const fingerprint=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(source))),b=>b.toString(16).padStart(2,'0')).join('');
  const input:Statement={version:1,accountId:a.id,currency:a.currency,periodStart:'2026-11-01',periodEnd:'2026-11-30',fingerprint,expectedNetMinor:1250,rows:[{id:'sample-1',date:'2026-11-03',description:'Synthetic market',currency:a.currency,amountMinor:1500,kind:'purchase',evidence:'Synthetic row 1'},{id:'sample-2',date:'2026-11-04',description:'Synthetic refund',currency:a.currency,amountMinor:250,kind:'refund',evidence:'Synthetic row 2'}]};
  setReview(await api<Review>('/api/imports/preview',input));
 });}
 async function retrieve(){await run(async()=>{
  setReview(null);setApproved(false);setUnverified(false);setDuplicates(false);
  const id=previewId.trim().toLowerCase();
  if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(id))throw new Error('Enter a valid preview ID.');
  const p=await api<Review>('/api/imports/'+encodeURIComponent(id));
  setMonth('all');await load(p.statement.accountId);setReview(p);
 });}
 async function approve(){if(!review||!approved)return;await run(async()=>{
  await api('/api/imports/'+encodeURIComponent(review.id)+'/approve',{digest:review.digest,acknowledgeUnverified:unverified,acknowledgeDuplicates:duplicates});
  setReview(null);setApproved(false);setMessage('Import saved. Refreshing records…');
  setMonth('all');setSearch('');await load(review.statement.accountId);setMessage('Import saved and records refreshed.');
 });}
 const selected=accounts.find(a=>a.id===account);
 const mapped:Transaction[]=rows.map(r=>({...r,id:JSON.stringify([r.statementId,r.id]),merchant:r.description,category:'Uncategorised'}));
 const periodRows=mapped.filter(r=>month==='all'||r.date.startsWith(month));
 const visible=periodRows.filter(r=>[r.merchant,r.category,r.kind].some(s=>s.toLowerCase().includes(search.toLowerCase()))).sort((a,b)=>sort==='newest'?b.date.localeCompare(a.date):b.amountMinor-a.amountMinor);
 const months=[...new Set(rows.map(r=>r.date.slice(0,7)))].sort().reverse();
 let total:number|null=null;
 if(loaded&&selected&&rows.length<500){let safe=true,sum=0;for(const r of periodRows){if(r.kind==='repayment')continue;sum+=r.kind==='refund'?-r.amountMinor:r.amountMinor;if(!Number.isSafeInteger(sum)){safe=false;break;}}if(safe)total=netSpending(periodRows,selected.currency);}
 const categories=total!==null&&selected?categoryTotals(periodRows,selected.currency):[];
 const max=Math.max(1,...categories.map(c=>Math.abs(c.amount)));
 return <section id="local"><p>Synthetic records only. {access?'Protected by Cloudflare Access.':'Development credentials remain in this page’s memory only.'}</p>
 {!connected?<form onSubmit={e=>{e.preventDefault();void connect();}} className="filters">{!access&&<label>Local human token<input type="password" autoComplete="off" value={token} onChange={e=>setToken(e.target.value)} required pattern="[a-f0-9]{64}"/></label>}<button disabled={busy}>{access?'Retry connection':'Connect'}</button></form>:<>
 <div className="filters"><label>Account<select disabled={busy} value={account} onChange={e=>{const id=e.target.value;setReview(null);setMonth('all');void run(()=>load(id));}}>{accounts.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label><button disabled={busy||!account} onClick={()=>void run(()=>load(account))}>Refresh records</button><button disabled={busy||!account} onClick={()=>void preview()}>Preview sample statement</button><button disabled={busy} onClick={reset}>Disconnect</button></div>
 <form className="filters" onSubmit={e=>{e.preventDefault();void retrieve();}}><label>Import preview ID<input value={previewId} onChange={e=>setPreviewId(e.target.value)} disabled={busy} required placeholder="Paste preview ID"/></label><button disabled={busy||!previewId.trim()}>Load import for review</button></form>
 <div className="filters"><label>Period<select value={month} onChange={e=>setMonth(e.target.value)}><option value="all">All time</option>{months.map(m=><option key={m} value={m}>{m}</option>)}</select></label></div>
 <section className="metrics"><article><span>Net spending</span><strong>{total!==null&&selected?money(total,selected.currency):'—'}</strong><small>Purchases, fees and interest less refunds; excludes repayments</small></article><article><span>Transactions</span><strong>{loaded&&rows.length<500?periodRows.length:'—'}</strong><small>Selected account and period</small></article><article><span>Top category</span><strong>{categories[0]?.category??'—'}</strong><small>Imported records are uncategorised</small></article></section>
 <section className="panel"><h2>Spending by category</h2>{categories.map(c=><div className="bar-row" key={c.category}><span>{c.category}</span><div className="track"><div className="bar" style={{width:Math.abs(c.amount)/max*100+'%'}}/></div><b>{money(c.amount,selected!.currency)}</b></div>)}{!categories.length&&<p>No complete spending summary available.</p>}</section>
 {rows.length===500&&<p>Showing at most 500 records. Total suppressed because more records may exist.</p>}
 <section className="panel" id="transactions"><h2>Transactions</h2><div className="filters"><label>Search<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Merchant or type"/></label><label>Sort<select value={sort} onChange={e=>setSort(e.target.value as 'newest'|'amount')}><option value="newest">Newest first</option><option value="amount">Largest amount</option></select></label></div><div className="table-scroll"><table><thead><tr>{['Date','Description','Type','Amount'].map(x=><th key={x} scope="col">{x}</th>)}</tr></thead><tbody>{visible.map(r=><tr key={r.id}><td>{r.date}</td><td>{r.merchant}</td><td>{r.kind}</td><td>{money(r.amountMinor,r.currency)}</td></tr>)}</tbody></table></div>{loaded&&!visible.length&&<p>No matching transactions.</p>}{!loaded&&<p>Records unavailable or loading.</p>}</section>
 {review&&<section className="panel"><h2>Review import</h2><p>Account: {accounts.find(a=>a.id===review.statement.accountId)?.name??review.statement.accountId}. Period: {review.statement.periodStart} to {review.statement.periodEnd}. Reconciliation: {review.reconciliation}. Net statement activity: {money(review.netMinor,review.statement.currency)}. Expires {new Date(review.expiresAt).toLocaleTimeString()}.</p>{review.alreadyImported&&<p>This statement fingerprint already exists. An exact retry is safe; a changed proposal with the same fingerprint is rejected.</p>}<div className="table-scroll"><table><thead><tr>{['Row ID','Date','Description','Type','Evidence','Amount'].map(x=><th key={x} scope="col">{x}</th>)}</tr></thead><tbody>{review.statement.rows.map(r=><tr key={r.id}><td>{r.id}</td><td>{r.date}</td><td>{r.description}</td><td>{r.kind}</td><td>{r.evidence}</td><td>{money(r.amountMinor,r.currency)}</td></tr>)}</tbody></table></div>
 {review.reconciliation==='unverified'&&<label className="check"><input type="checkbox" checked={unverified} onChange={e=>setUnverified(e.target.checked)}/>I acknowledge the missing statement total.</label>}
 {review.duplicateCandidates.length>0&&<p>Duplicate row ID groups: {review.duplicateCandidates.map(g=>g.join(', ')).join('; ')}</p>}
 {review.duplicateCandidates.length>0&&<label className="check"><input type="checkbox" checked={duplicates} onChange={e=>setDuplicates(e.target.checked)}/>I reviewed {review.duplicateCandidates.length} duplicate candidate groups.</label>}
 <label className="check"><input type="checkbox" checked={approved} onChange={e=>setApproved(e.target.checked)}/>I reviewed these exact synthetic transactions and approve saving them.</label>
 <div className="filters"><button disabled={busy||!approved||review.reconciliation==='mismatch'||(review.reconciliation==='unverified'&&!unverified)||(review.duplicateCandidates.length>0&&!duplicates)} onClick={()=>void approve()}>Save approved import</button><button disabled={busy} onClick={()=>setReview(null)}>Cancel</button></div></section>}
 </>}
 <p role="status" aria-live="polite">{busy?'Working…':message}</p></section>;
}
