import {useState} from 'react';
import {money,netSpending} from './domain';
import type {Transaction} from './domain';
import type {Account,StoredTransaction} from './storage/contracts';
import type {Statement} from './import-engine';
type Review={id:string;digest:string;expiresAt:number;statement:Statement;netMinor:number;reconciliation:'matched'|'mismatch'|'unverified';duplicateCandidates:string[][];alreadyImported:boolean};
export function LocalDashboard(){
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
  if(!response.ok)throw new Error('Request failed ('+response.status+'). Check your local server and credentials.');
  return await response.json() as T;
 }
 async function run(action:()=>Promise<void>){setBusy(true);setMessage('');try{await action();}catch(e){setMessage(e instanceof Error?e.message:'Request failed');}finally{setBusy(false);}}
 async function load(id:string){setRows([]);setAccount(id);if(id)setRows(await api<StoredTransaction[]>('/api/transactions?accountId='+encodeURIComponent(id)+'&limit=500'));}
 function reset(){setConnected(false);setAccounts([]);setAccount('');setRows([]);setReview(null);setToken('');setPreviewId('');setMessage('');setApproved(false);setUnverified(false);setDuplicates(false);}
 async function connect(){await run(async()=>{const a=await api<Account[]>('/api/accounts');await load(a[0]?.id??'');setAccounts(a);setConnected(true);});}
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
  await load(p.statement.accountId);setReview(p);
 });}
 async function approve(){if(!review||!approved)return;await run(async()=>{
  await api('/api/imports/'+encodeURIComponent(review.id)+'/approve',{digest:review.digest,acknowledgeUnverified:unverified,acknowledgeDuplicates:duplicates});
  setReview(null);setApproved(false);setMessage('Import saved. Refreshing records…');
  await load(review.statement.accountId);setMessage('Import saved and records refreshed.');
 });}
 const selected=accounts.find(a=>a.id===account);
 const mapped:Transaction[]=rows.map(r=>({...r,id:JSON.stringify([r.statementId,r.id]),merchant:r.description,category:'Uncategorised'}));
 let total:number|null=null;
 if(selected&&rows.length<500){let safe=true,sum=0;for(const r of mapped){if(r.kind==='repayment')continue;sum+=r.kind==='refund'?-r.amountMinor:r.amountMinor;if(!Number.isSafeInteger(sum)){safe=false;break;}}if(safe)total=netSpending(mapped,selected.currency);}
 return <section className="panel" id="local"><h2>Local workspace — synthetic data only</h2><p>Connect to the loopback development API. Never enter real financial records. {access?'Sign in using the configured Access session.':'Credentials remain in this page’s memory only.'}</p>
 {!connected?<form onSubmit={e=>{e.preventDefault();void connect();}} className="filters">{!access&&<label>Local human token<input type="password" autoComplete="off" value={token} onChange={e=>setToken(e.target.value)} required pattern="[a-f0-9]{64}"/></label>}<button disabled={busy}>Connect</button></form>:<>
 <div className="filters"><label>Account<select disabled={busy} value={account} onChange={e=>{const id=e.target.value;setReview(null);void run(()=>load(id));}}>{accounts.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label><button disabled={busy||!account} onClick={()=>void run(()=>load(account))}>Refresh records</button><button disabled={busy||!account} onClick={()=>void preview()}>Preview sample statement</button><button disabled={busy} onClick={reset}>Disconnect</button></div>
 <form className="filters" onSubmit={e=>{e.preventDefault();void retrieve();}}><label>Import preview ID<input value={previewId} onChange={e=>setPreviewId(e.target.value)} disabled={busy} required placeholder="Paste preview ID"/></label><button disabled={busy||!previewId.trim()}>Load import for review</button></form>
 <p>{rows.length} stored rows{total!==null&&selected?' · Net spending '+money(total,selected.currency):' · Total unavailable (incomplete or unsafe sum)'}</p>
 {rows.length===500&&<p>Showing at most 500 records. Total suppressed because more records may exist.</p>}
 <div className="table-scroll"><table><thead><tr>{['Date','Description','Type','Amount'].map(x=><th key={x} scope="col">{x}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={JSON.stringify([r.statementId,r.id])}><td>{r.date}</td><td>{r.description}</td><td>{r.kind}</td><td>{money(r.amountMinor,r.currency)}</td></tr>)}</tbody></table></div>
 {review&&<section className="panel"><h2>Review import</h2><p>Account: {accounts.find(a=>a.id===review.statement.accountId)?.name??review.statement.accountId}. Period: {review.statement.periodStart} to {review.statement.periodEnd}. Reconciliation: {review.reconciliation}. Net statement activity: {money(review.netMinor,review.statement.currency)}. Expires {new Date(review.expiresAt).toLocaleTimeString()}.</p>{review.alreadyImported&&<p>This statement fingerprint already exists. An exact retry is safe; a changed proposal with the same fingerprint is rejected.</p>}<div className="table-scroll"><table><thead><tr>{['Row ID','Date','Description','Type','Evidence','Amount'].map(x=><th key={x} scope="col">{x}</th>)}</tr></thead><tbody>{review.statement.rows.map(r=><tr key={r.id}><td>{r.id}</td><td>{r.date}</td><td>{r.description}</td><td>{r.kind}</td><td>{r.evidence}</td><td>{money(r.amountMinor,r.currency)}</td></tr>)}</tbody></table></div>
 {review.reconciliation==='unverified'&&<label className="check"><input type="checkbox" checked={unverified} onChange={e=>setUnverified(e.target.checked)}/>I acknowledge the missing statement total.</label>}
 {review.duplicateCandidates.length>0&&<p>Duplicate row ID groups: {review.duplicateCandidates.map(g=>g.join(', ')).join('; ')}</p>}
 {review.duplicateCandidates.length>0&&<label className="check"><input type="checkbox" checked={duplicates} onChange={e=>setDuplicates(e.target.checked)}/>I reviewed {review.duplicateCandidates.length} duplicate candidate groups.</label>}
 <label className="check"><input type="checkbox" checked={approved} onChange={e=>setApproved(e.target.checked)}/>I reviewed these exact synthetic transactions and approve saving them.</label>
 <div className="filters"><button disabled={busy||!approved||review.reconciliation==='mismatch'||(review.reconciliation==='unverified'&&!unverified)||(review.duplicateCandidates.length>0&&!duplicates)} onClick={()=>void approve()}>Save approved import</button><button disabled={busy} onClick={()=>setReview(null)}>Cancel</button></div></section>}
 </>}
 <p role="status" aria-live="polite">{busy?'Working…':message}</p></section>;
}
