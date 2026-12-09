import type { Kind } from './domain';

export const IMPORT_VERSION = 1 as const;
const kinds = ['purchase','refund','repayment','fee','interest'] as const;
const currencies = ['EUR','USD','GBP','INR','CAD','AUD','CHF','JPY','CZK','PLN'] as const;
type Currency = typeof currencies[number];
export type Proposal = { id:string; date:string; description:string; currency:Currency; amountMinor:number; kind:Kind; evidence:string };
export type Statement = { version:1; accountId:string; periodStart:string; periodEnd:string; currency:Currency; fingerprint:string; expectedNetMinor?:number; rows:Proposal[] };
export type Issue = { path:string; code:string };
export type Preview = { ok:false; issues:Issue[] } | { ok:true; statement:Statement; netMinor:number; reconciliation:'matched'|'mismatch'|'unverified'; duplicateCandidates:string[][]; requiresReview:true };

const record = (v:unknown): v is Record<string,unknown> => typeof v==='object' && v!==null && !Array.isArray(v);
const str = (v:unknown,max=256): v is string => typeof v==='string' && v.trim().length>0 && v.length<=max;
const date = (v:unknown):v is string => typeof v==='string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10)===v;
const currency = (v:unknown):v is Currency => typeof v==='string' && (currencies as readonly string[]).includes(v);
const kind = (v:unknown):v is Kind => typeof v==='string' && (kinds as readonly string[]).includes(v);
const integer = (v:unknown):v is number => typeof v==='number' && Number.isSafeInteger(v);
const extras = (v:Record<string,unknown>, allowed:string[]) => Object.keys(v).some(k=>!allowed.includes(k));

/** Pure preview, not authorization or permission to persist. expectedNetMinor means
 * purchases + fees + interest - refunds - repayments, not closing balance. */
export function previewStatement(input:unknown):Preview {
 const issues:Issue[]=[];
 const issue=(path:string,code:string)=>issues.push({path,code});
 if(!record(input))return {ok:false,issues:[{path:'$',code:'object_required'}]};
 if(extras(input,['version','accountId','periodStart','periodEnd','currency','fingerprint','expectedNetMinor','rows']))issue('$','unknown_field');
 const {version,accountId,periodStart,periodEnd,currency:cc,fingerprint,expectedNetMinor,rows}=input;
 if(version!==1)issue('version','unsupported_version');
 if(!str(accountId,128))issue('accountId','invalid_identifier');
 if(!date(periodStart))issue('periodStart','invalid_date');
 if(!date(periodEnd))issue('periodEnd','invalid_date');
 if(date(periodStart)&&date(periodEnd)&&periodStart>periodEnd)issue('periodEnd','invalid_period');
 if(!currency(cc))issue('currency','unsupported_currency');
 if(typeof fingerprint!=='string'||!/^[a-f0-9]{64}$/.test(fingerprint))issue('fingerprint','invalid_sha256');
 if(expectedNetMinor!==undefined&&!integer(expectedNetMinor))issue('expectedNetMinor','invalid_amount');
 if(!Array.isArray(rows)||rows.length===0||rows.length>2000){issue('rows','invalid_row_count');return {ok:false,issues};}
 const ids=new Set<string>(), groups=new Map<string,string[]>(), normalized:Proposal[]=[];
 let net=0;
 for(let i=0;i<rows.length;i++){
  const r:unknown=rows[i],p='rows.'+i;
  if(!record(r)){issue(p,'object_required');continue;}
  const {id,date:d,description,currency:c,amountMinor,kind:k,evidence}=r;
  const before=issues.length;
  if(extras(r,['id','date','description','currency','amountMinor','kind','evidence']))issue(p,'unknown_field');
  if(!str(id,128))issue(p+'.id','invalid_identifier');
  else if(ids.has(id))issue(p+'.id','duplicate_identifier');else ids.add(id);
  if(!date(d))issue(p+'.date','invalid_date');
  if(!str(description,512))issue(p+'.description','description_required');
  if(!currency(c)||c!==cc)issue(p+'.currency','settlement_currency_mismatch');
  if(!integer(amountMinor)||amountMinor<0)issue(p+'.amountMinor','invalid_amount');
  if(!kind(k))issue(p+'.kind','invalid_kind');
  if(!str(evidence,512))issue(p+'.evidence','evidence_required');
  if(issues.length!==before)continue;
  if(!str(id,128)||!date(d)||!str(description,512)||!currency(c)||!integer(amountMinor)||!kind(k)||!str(evidence,512))continue;
  const next=net+(k==='refund'||k==='repayment'?-amountMinor:amountMinor);
  if(!Number.isSafeInteger(next))issue(p+'.amountMinor','sum_overflow');else net=next;
  normalized.push({id,date:d,description,currency:c,amountMinor,kind:k,evidence});
  const key=JSON.stringify([d,description.trim().toLowerCase(),c,amountMinor,k]);
  const group=groups.get(key)??[];group.push(id);groups.set(key,group);
 }
 if(issues.length||!str(accountId,128)||!date(periodStart)||!date(periodEnd)||!currency(cc)||typeof fingerprint!=='string')return {ok:false,issues};
 const statement:Statement={version:1,accountId,periodStart,periodEnd,currency:cc,fingerprint,rows:normalized,...(integer(expectedNetMinor)?{expectedNetMinor}:{})};
 return {ok:true,statement,netMinor:net,reconciliation:expectedNetMinor===undefined?'unverified':expectedNetMinor===net?'matched':'mismatch',duplicateCandidates:[...groups.values()].filter(g=>g.length>1),requiresReview:true};
}
