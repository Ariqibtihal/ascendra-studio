import {deleteUser} from '../../db';
import {change,fail} from '../../http';
import {local} from '../../mode';

export const DELETE=(req:Request)=>change(req,async userId=>{
  if(local) return fail(404);
  await deleteUser(userId);
  return new Response(null,{status:204});
});
