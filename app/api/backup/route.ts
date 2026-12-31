import {backUp} from '../../backup';
import {json,scheduled} from '../../http';
export const maxDuration=60;
export const GET=(req:Request)=>scheduled(req,async()=>{
  const saved=await backUp();
  console.log(`Cadangan: ${saved.name}, ${saved.bytes} byte`);
  return json(saved);
});
