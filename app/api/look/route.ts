import {writeLook} from '../../db';
import {change,fail,json,read} from '../../http';
import {readLook} from '../../look';

export const PUT=(req:Request)=>change(req,async userId=>{
  const look=readLook(await read(req,2048));
  if(!look) return fail(400);
  return await writeLook(userId,look)?json(look):fail(401);
});
