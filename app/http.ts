import {createHash,timingSafeEqual} from 'node:crypto';
import {after} from 'next/server';
import {currentAccount} from './auth';
import {serverFault} from './faults';
import {allow,perAccount} from './limit';
import {local,origin} from './mode';
import {remember} from './watch';

const messages:Record<number,string>={
  400:'Data tidak valid.',401:'Masuk dulu untuk melanjutkan.',403:'Permintaan ditolak.',404:'Tidak ditemukan.',
  409:'Skor sudah berubah atau hasil ganda.',429:'Terlalu banyak permintaan. Tunggu satu menit.',503:'Server sedang bermasalah. Coba lagi.',
};
export const fail=(status:number,message=messages[status])=>Response.json({error:message},{status,headers:{'Cache-Control':'no-store'}});
export const json=(data:unknown)=>Response.json(data,{headers:{'Cache-Control':'no-store'}});
/** The JSON in a request, or null when it is something else or longer than `most` bytes. Counted while it comes in, because a request does not have to say how long it is. */
export async function read(req:Request,most:number):Promise<any>{ // Every caller checks each value.
  if(req.headers.get('content-type')!=='application/json'||Number(req.headers.get('content-length'))>most||!req.body) return null;
  // What is left of a body that is too long stays unread. Cancelling it would cut the line before our answer.
  const parts:Uint8Array[]=[],body=req.body.getReader();let size=0;
  for(let next=await body.read();!next.done;next=await body.read()){if((size+=next.value.length)>most) return null;parts.push(next.value)}
  try{return JSON.parse(Buffer.concat(parts).toString())}catch{return null}
}
/** Remembers a fault after the answer has gone out, so nobody waits for it. */
export const recall=(req:Request,error:unknown)=>after(()=>remember(serverFault(error,`${new URL(req.url).pathname} (${req.method})`)));
export async function guarded(req:Request,work:()=>Promise<Response>){
  try{return await work()}catch(error){recall(req,error);return fail(503)}
}
/** Answers the signed-in streamer. */
export const signedIn=(req:Request,work:(userId:string)=>Promise<Response>)=>guarded(req,async()=>{
  const account=await currentAccount();
  if(!account) return fail(401);
  return local||allow(`akun:${account.id}`,perAccount)?work(account.id):fail(429);
});
/** Runs a change for the signed-in streamer, only when the request comes from our own page. */
export const change=(req:Request,work:(userId:string)=>Promise<Response>)=>guarded(req,async()=>req.headers.get('origin')===origin()?signedIn(req,work):fail(403));
const digest=(text:string)=>createHash('sha256').update(text).digest();
/** Runs a daily task. Vercel calls it with CRON_SECRET; without that secret nobody can. */
export const scheduled=(req:Request,work:()=>Promise<Response>)=>guarded(req,async()=>{
  if(local) return fail(404);
  const secret=process.env.CRON_SECRET;
  return secret&&timingSafeEqual(digest(req.headers.get('authorization')??''),digest(`Bearer ${secret}`))?work():fail(401);
});
