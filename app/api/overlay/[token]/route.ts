import {inLiveApp} from '../../../apps';
import {scoreByToken} from '../../../db';
import {fail,guarded,json} from '../../../http';
import {allow,perOverlay} from '../../../limit';
import {local} from '../../../mode';

export const GET=(req:Request,{params}:{params:Promise<{token:string}>})=>guarded(req,async()=>{
  const {token}=await params;
  if(!local&&!allow(`overlay:${token}`,perOverlay)) return fail(429);
  // The texts are a source of their own. They do not say whether the rank overlay is in OBS.
  if(new URL(req.url).searchParams.has('teks')){const found=await scoreByToken(token);return found?json({look:found.look,...(found.open&&{open:true})}):fail(404)}
  const score=await scoreByToken(token,inLiveApp(req.headers.get('user-agent')??'',req.headers.get('sec-ch-ua')??''));
  return score?json(score):fail(404);
});
