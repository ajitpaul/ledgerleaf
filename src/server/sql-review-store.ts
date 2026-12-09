import type {ReviewStore} from './import-service';
import {previewStatement} from '../import-engine';
import {previewDigest} from '../storage/import-writer';
import type {AtomicExecutor} from '../storage/import-writer';
export function sqlReviewStore(db:AtomicExecutor,clock=Date.now):ReviewStore {
 return {
 async put(id,r){
 await db.batch([
 {sql:'DELETE FROM import_reviews WHERE expires_at <= ?',params:[clock()]},
 {sql:'INSERT INTO import_reviews (owner_id,id,digest,expires_at,payload) VALUES (?,?,?,?,?)',params:[r.ownerId,id,r.digest,r.expiresAt,JSON.stringify(r.statement)]}
 ]);
 },
 async get(id,ownerId){
 const [r]=await db.all<{digest:string;expires_at:number;payload:string}>('SELECT digest,expires_at,payload FROM import_reviews WHERE owner_id = ? AND id = ?',[ownerId,id]);
 if(!r)return undefined;
 const p=previewStatement(JSON.parse(r.payload));
 if(!p.ok||await previewDigest(p.statement)!==r.digest)throw new Error('Invalid stored review');
 return {ownerId,statement:p.statement,digest:r.digest,expiresAt:r.expires_at};
 }
 };
}
