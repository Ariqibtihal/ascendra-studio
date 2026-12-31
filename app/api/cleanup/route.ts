import {cleanUp} from '../../db';
import {json,scheduled} from '../../http';
export const GET=(req:Request)=>scheduled(req,async()=>{
  const removed=await cleanUp();
  console.log(`Pembersihan: ${removed.reports} laporan, ${removed.accounts} akun`);
  return json(removed);
});
