import {gzipSync} from 'node:zlib';
import {get,list,put} from '@vercel/blob';
import {snapshot} from './db.ts';
import {backupDays} from './retention.ts';
/** The private store of this project on Vercel. It is apart from the database on purpose: what happens to one does not happen to the other. */
export const storing=()=>!!(process.env.BLOB_STORE_ID||process.env.BLOB_READ_WRITE_TOKEN);
const day=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Jakarta'}),folder='cadangan/',marks='gangguan/';
/** Saves everything in the database as one file for this day. It only counts once the file has been read back. */
export async function backUp(){
  if(!storing()) throw Error('Penyimpanan cadangan belum terhubung.');
  const data=await snapshot(),name=`${folder}${day()}.json.gz`,body=gzipSync(data);
  await put(name,body,{access:'private',allowOverwrite:true,ttlDays:backupDays,contentType:'application/gzip'});
  const copy=await get(name,{access:'private',useCache:false});
  if(!copy?.stream||!body.equals(Buffer.from(await new Response(copy.stream).arrayBuffer()))) throw Error('Cadangan tidak sama saat dibaca kembali.');
  return {name,bytes:body.length};
}
let marked=-Infinity;
/** Leaves a file behind when the database cannot be reached. Once in six hours for each server process, because the free store allows 2,000 writes a month. */
export async function leaveMark(message:string){
  if(!storing()||Date.now()-marked<6*3_600_000) return;
  marked=Date.now();
  await put(`${marks}${day()}.txt`,`${new Date().toISOString()} ${message}`,{access:'private',allowOverwrite:true,ttlDays:backupDays,contentType:'text/plain'});
}
export type Stored={at:Date;bytes:number};
/** What is in the store, newest first. */
export async function stored():Promise<{backups:Stored[];outages:Stored[]}>{
  const {blobs}=await list(),of=(prefix:string)=>blobs.filter(b=>b.pathname.startsWith(prefix)).map(b=>({at:new Date(b.uploadedAt),bytes:b.size})).sort((a,b)=>+b.at-+a.at);
  return {backups:of(folder),outages:of(marks)};
}
