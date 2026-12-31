import {overlayLook,returnWish,takeWish} from '../../db';
import {change,fail,json,read,recall} from '../../http';
import {imagine,styling} from '../../stylist';
export const maxDuration=60;
export const POST=(req:Request)=>change(req,async userId=>{
  if(!styling()) return fail(404);
  const wish=(await read(req,2048))?.wish;
  if(typeof wish!=='string'||!wish.trim()||wish.length>200) return fail(400);
  const left=await takeWish(userId);
  if(left===null) return fail(429,'Jatah AI hari ini sudah habis. Coba lagi besok.');
  const ideas=await imagine(wish.trim(),await overlayLook(userId)).catch(error=>{recall(req,error);return null});
  if(ideas?.length) return json({ideas,left});
  await returnWish(userId);
  return ideas?fail(422,'AI belum menemukan gaya yang cocok. Coba tulis dengan kata lain.'):fail(503,'AI sedang tidak bisa dipakai. Coba lagi sebentar.');
});
