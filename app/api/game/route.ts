import {readScore,switchGame} from '../../db';
import {change,fail,json,read} from '../../http';
import {isGame} from '../../score';

/** Chooses the game on screen. The other one keeps its score until it is chosen again. */
export const POST=(req:Request)=>change(req,async userId=>{
  const {game,revision}=await read(req,128)??{};
  if(!isGame(game)||!Number.isSafeInteger(revision)||revision<0||revision>2147483646) return fail(400);
  const saved=await switchGame(userId,game,revision);
  return saved?json(saved):fail(await readScore(userId)?409:401);
});
