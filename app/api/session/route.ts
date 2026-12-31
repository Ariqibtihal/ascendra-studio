import {attend,correctMatch,readScore,readSession} from '../../db';
import {change,fail,json,read,signedIn} from '../../http';
import {isPlace,wonAt} from '../../session';

/** `?aktif` says that someone is using the dashboard, or that a match result is on screen. An open page alone does not. */
export const GET=(req:Request)=>signedIn(req,async userId=>{
  if(!await readScore(userId)) return fail(401);
  if(new URL(req.url).searchParams.has('aktif')) await attend(userId);
  return json(await readSession(userId));
});
/** Corrects one match. The score changes with it. */
export const PATCH=(req:Request)=>change(req,async userId=>{
  const {id,won,revision,place=null}=await read(req,256)??{};
  const whole=(v:unknown)=>Number.isSafeInteger(v)&&(v as number)>=0&&(v as number)<=2147483646;
  if(!whole(id)||!whole(revision)||(won!==null&&typeof won!=='boolean')||(place!==null&&(!isPlace(place)||wonAt(place)!==won))) return fail(400);
  const saved=await correctMatch(userId,id,won,revision,place);
  return saved?json(saved):fail(await readScore(userId)?409:401);
});
