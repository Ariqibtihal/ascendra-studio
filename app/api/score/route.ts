import {readScore,writeScore} from '../../db';
import {change,fail,json,read,signedIn} from '../../http';
import {valid} from '../../score';
import {isPlace} from '../../session';

export const GET=(req:Request)=>signedIn(req,async userId=>{
  const score=await readScore(userId);
  return score?json(score):fail(401);
});
export const PUT=(req:Request)=>change(req,async userId=>{
  const sent=await read(req,1024);
  // A dashboard that was open before an update does not send what is new, and must keep counting matches.
  const body=sent&&{game:'mlbb',firsts:0,goalStars:null,startDivision:null,startStars:null,...sent},place=sent?.place??null;
  if(!valid(body)||(place!==null&&(body.game!=='mcgg'||!isPlace(place)))) return fail(400);
  const move=body.session==='new'||body.session==='back'?body.session:undefined;
  const saved=await writeScore(userId,body,body.automatic===true,move,place);
  if(saved) return json(saved);
  return fail(await readScore(userId)?409:401);
});
