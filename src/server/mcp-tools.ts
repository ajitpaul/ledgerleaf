import {previewStatement} from '../import-engine';
import type {FinancialRepository} from '../storage/contracts';
import {ServiceError} from './import-service';
import type {Principal,createImportService} from './import-service';

const currencies=['EUR','USD','GBP','INR','CAD','AUD','CHF','JPY','CZK','PLN'];
const kinds=['purchase','refund','repayment','fee','interest'];
const string=(maxLength:number)=>({type:'string',minLength:1,maxLength});
const date={type:'string',pattern:'^[0-9]{4}-[0-9]{2}-[0-9]{2}$'};
const amount={type:'integer',minimum:0,maximum:Number.MAX_SAFE_INTEGER};
const currency={type:'string',enum:currencies};
const row={type:'object',additionalProperties:false,required:['id','date','description','currency','amountMinor','kind','evidence'],properties:{id:string(128),date,description:string(512),currency,amountMinor:amount,kind:{type:'string',enum:kinds},evidence:string(512)}};
const statement={type:'object',additionalProperties:false,required:['version','accountId','periodStart','periodEnd','currency','fingerprint','rows'],properties:{version:{type:'integer',const:1},accountId:string(128),periodStart:date,periodEnd:date,currency,fingerprint:{type:'string',pattern:'^[a-f0-9]{64}$'},expectedNetMinor:{type:'integer',minimum:-Number.MAX_SAFE_INTEGER,maximum:Number.MAX_SAFE_INTEGER},rows:{type:'array',minItems:1,maxItems:99,items:row}}};
const inputSchema={type:'object',additionalProperties:false,required:['statement'],properties:{statement}};
const requiredScope=(name:string)=>name==='list_accounts'?'accounts:read':'transactions:import';
export const tools=[
 {name:'list_accounts',description:'List available synthetic credit card accounts for the authenticated owner. Never guess account IDs.',inputSchema:{type:'object',additionalProperties:false,properties:{}},annotations:{readOnlyHint:true,openWorldHint:false}},
 {name:'validate_statement',description:'Validate extracted synthetic statement rows without saving anything. Amounts are nonnegative minor units; preserve refunds and repayments. Never invent missing fields.',inputSchema,annotations:{readOnlyHint:true,openWorldHint:false}},
 {name:'preview_import',description:'Save an expiring proposal for human review, not financial transactions. Use only after extracting and validating synthetic rows. Human approval must occur in Ledgerleaf.',inputSchema,annotations:{readOnlyHint:false,destructiveHint:false,idempotentHint:false,openWorldHint:false}},
].map(tool=>{const securitySchemes=[{type:'oauth2',scopes:[requiredScope(tool.name)]}];return {...tool,securitySchemes,_meta:{securitySchemes}};});
type Deps={repository:FinancialRepository;imports:ReturnType<typeof createImportService>};
const record=(v:unknown):v is Record<string,unknown>=>typeof v==='object'&&v!==null&&!Array.isArray(v);
export function createMcpTools(deps:Deps){
 return {
 list(p:Principal){if(p.channel!=='agent'||!p.ownerId.trim())throw new ServiceError('forbidden',403);return tools.filter(t=>p.scopes.includes(requiredScope(t.name)));},
 async call(p:Principal,name:string,args:unknown){
  if(p.channel!=='agent'||!p.ownerId.trim())throw new ServiceError('forbidden',403);
  if(!tools.some(t=>t.name===name))throw new ServiceError('unknown_tool',404);
  if(!p.scopes.includes(requiredScope(name)))throw new ServiceError('forbidden',403);
  if(!record(args))throw new ServiceError('invalid_arguments',400);
  if(name==='list_accounts'){
   if(Object.keys(args).length)throw new ServiceError('invalid_arguments',400);
   return {accounts:await deps.repository.listAccounts(p.ownerId)};
  }
  if(Object.keys(args).length!==1||!Object.hasOwn(args,'statement'))throw new ServiceError('invalid_arguments',400);
  const result=previewStatement(args.statement);
  if(!result.ok)return {valid:false,issues:result.issues};
  if(result.statement.rows.length>99)throw new ServiceError('sandbox_row_limit',400);
  if(name==='validate_statement')return {valid:true,netMinor:result.netMinor,reconciliation:result.reconciliation,duplicateCandidates:result.duplicateCandidates,rowCount:result.statement.rows.length};
  const preview=await deps.imports.preview(p,result.statement);
  return {valid:true,previewId:preview.id,expiresAt:preview.expiresAt,reconciliation:preview.reconciliation,netMinor:preview.netMinor,duplicateCandidates:preview.duplicateCandidates,alreadyImported:preview.alreadyImported,rowCount:preview.statement.rows.length,requiresHumanApproval:true};
 }
 };
}
