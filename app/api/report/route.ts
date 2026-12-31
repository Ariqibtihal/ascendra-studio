import {addReport} from '../../db';
import {change,fail,read} from '../../http';
import {mostBody,readReport} from '../../report';

export const POST=(req:Request)=>change(req,async userId=>{
  const report=readReport(await read(req,mostBody));
  if(!report) return fail(400);
  return await addReport(userId,report)?new Response(null,{status:204}):fail(429,'Batas laporan hari ini sudah tercapai. Coba lagi besok.');
});
