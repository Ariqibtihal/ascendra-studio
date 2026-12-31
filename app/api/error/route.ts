import {after} from 'next/server';
import {readFault} from '../../faults';
import {fail,guarded,read} from '../../http';
import {allow} from '../../limit';
import {origin} from '../../mode';
import {remember} from '../../watch';
/** A page of ours says that something broke in it. Visitors are not signed in, so the address is what is counted. */
export const POST=(req:Request)=>guarded(req,async()=>{
  if(req.headers.get('origin')!==origin()) return fail(403);
  if(!allow(`galat:${req.headers.get('x-forwarded-for')?.split(',')[0]}`,10)) return fail(429);
  const fault=readFault(await read(req,8192),req.headers.get('user-agent')??'');
  if(!fault) return fail(400);
  after(()=>remember(fault));
  return new Response(null,{status:204});
});
