import {replaceToken} from '../../db';
import {change,fail,json} from '../../http';

export const POST=(req:Request)=>change(req,async userId=>{
  const token=await replaceToken(userId);
  return token?json({token}):fail(401);
});
