import {previewStatement} from '../import-engine';
import type {Statement} from '../import-engine';
import {persistApprovedImport,previewDigest} from '../storage/import-writer';
import type {AtomicExecutor} from '../storage/import-writer';
import {createRepository} from '../storage/repository';

export type Principal = {ownerId:string; scopes:readonly string[]; channel:'human'|'agent'};
type Review = {ownerId:string; statement:Statement; digest:string; expiresAt:number};
export interface ReviewStore {
 put(id:string,review:Review):Promise<void>;
 get(id:string,ownerId:string):Promise<Review|undefined>;
}
export class ServiceError extends Error {
 constructor(public readonly code:string,public readonly status:number){super(code);}
}
function requireScope(p:Principal,scope:string){
 if(!p.ownerId.trim()||!p.scopes.includes(scope))throw new ServiceError('forbidden',403);
}
export function createImportService(db:AtomicExecutor,reviews:ReviewStore,clock=Date.now){
 const repo=createRepository(db);
 return {
 async preview(p:Principal,input:unknown){
  requireScope(p,'transactions:import');
  const result=previewStatement(input);
  if(!result.ok)throw new ServiceError('invalid_statement',400);
  const statement=result.statement;
  const accounts=await repo.listAccounts(p.ownerId);
  if(!accounts.some(a=>a.id===statement.accountId&&a.currency===statement.currency))throw new ServiceError('account_not_found',404);
  const id=crypto.randomUUID(),digest=await previewDigest(statement),expiresAt=clock()+15*60*1000;
  await reviews.put(id,{ownerId:p.ownerId,statement,digest,expiresAt});
  return {id,digest,expiresAt,netMinor:result.netMinor,reconciliation:result.reconciliation,duplicateCandidates:result.duplicateCandidates,statement,alreadyImported:await repo.hasStatement(p.ownerId,statement.accountId,statement.fingerprint)};
 },
 async retrieve(p:Principal,id:string){
  requireScope(p,'transactions:approve');
  if(p.channel!=='human')throw new ServiceError('human_review_required',403);
  const review=await reviews.get(id,p.ownerId);
  if(!review||review.ownerId!==p.ownerId)throw new ServiceError('review_not_found',404);
  if(review.expiresAt<=clock())throw new ServiceError('review_expired',410);
  const result=previewStatement(review.statement);
  if(!result.ok||await previewDigest(result.statement)!==review.digest)throw new ServiceError('invalid_review',409);
  return {id,digest:review.digest,expiresAt:review.expiresAt,statement:result.statement,netMinor:result.netMinor,reconciliation:result.reconciliation,duplicateCandidates:result.duplicateCandidates,alreadyImported:await repo.hasStatement(p.ownerId,result.statement.accountId,result.statement.fingerprint)};
 },
 async approve(p:Principal,id:string,confirmation:{digest:string;acknowledgeUnverified:boolean;acknowledgeDuplicates:boolean}){
  requireScope(p,'transactions:approve');
  if(p.channel!=='human')throw new ServiceError('human_review_required',403);
  const review=await reviews.get(id,p.ownerId);
  if(!review||review.ownerId!==p.ownerId)throw new ServiceError('review_not_found',404);
  if(review.expiresAt<=clock())throw new ServiceError('review_expired',410);
  if(review.digest!==confirmation.digest)throw new ServiceError('preview_changed',409);
  const result=previewStatement(review.statement);
  if(!result.ok||result.reconciliation==='mismatch')throw new ServiceError('invalid_review',409);
  if(result.reconciliation==='unverified'&&confirmation.acknowledgeUnverified!==true)throw new ServiceError('unverified_total',409);
  if(result.duplicateCandidates.length&&confirmation.acknowledgeDuplicates!==true)throw new ServiceError('duplicate_review_required',409);
  return persistApprovedImport(db,{ownerId:p.ownerId,digest:review.digest,expiresAt:review.expiresAt,acknowledgeUnverified:confirmation.acknowledgeUnverified===true,acknowledgeDuplicates:confirmation.acknowledgeDuplicates===true},review.statement,clock());
 }
 };
}
/** Bounded, process-local development store. Not suitable for distributed Workers. */
export function memoryReviewStore(clock=Date.now,maxEntries=100):ReviewStore {
 const entries=new Map<string,Review>();
 return {
 async put(id,review){
  for(const [key,value] of entries)if(value.expiresAt<=clock())entries.delete(key);
  if(entries.size>=maxEntries)throw new ServiceError('review_capacity',429);
  entries.set(id,structuredClone(review));
 },
 async get(id,ownerId){
  const review=entries.get(id);
  return review?.ownerId===ownerId?structuredClone(review):undefined;
 }
 };
}
