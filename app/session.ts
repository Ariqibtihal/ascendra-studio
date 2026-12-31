import {starTotal,tierOf,tiers,type Game,type Place} from './score.ts';
/** `place` is where a Magic Chess match ended, 1 to 8. A 4v4 has none, and neither does Mobile Legends. */
export type Match=Place&{id:number;won:boolean;place:number|null;automatic:boolean;at:number};
export const isPlace=(v:unknown):v is number=>Number.isInteger(v)&&(v as number)>=1&&(v as number)<=8;
/** The game itself writes WIN over a place in the top four. */
export const wonAt=(place:number)=>place<=4;
/** The average place, or null without any. */
export function average(matches:Pick<Match,'place'>[]):number|null{
  const places=matches.flatMap(m=>m.place??[]);
  return places.length?places.reduce((a,b)=>a+b,0)/places.length:null;
}
/** Since the last "Sesi baru". `seen` is true while OBS is showing the overlay, `installed` once it ever has with the current link. Win and Lose last changed by several at once
 * right after match `gap`, so what came before it is not part of a known streak. */
export type Session={start:Place&{at:number}|null;matches:Match[];gap:number;seen:boolean;installed:boolean};
export const ordered=({matches,gap}:Pick<Session,'matches'|'gap'>)=>matches.filter(m=>m.id>gap);
export function streak(matches:Pick<Match,'won'>[]){
  const won=matches.at(-1)?.won??false,back=[...matches].reverse(),end=back.findIndex(m=>m.won!==won);
  return {won,count:end<0?back.length:end};
}
/** Wins in a row up to the last match. db.ts counts the same for the overlay. */
export const winStreak=(session:Pick<Session,'matches'|'gap'>)=>{const {won,count}=streak(ordered(session));return won?count:0};
/** Stars won or lost since the session began. Placement hands out stars of its own, so nothing is counted across it. */
export function gained(from:Place,to:Place,game:Game='mlbb'):number|null{
  const [a,b]=[starTotal(from,game),starTotal(to,game)],high=(r:string)=>tiers.indexOf(tierOf(r))>=6;
  return a===null||b===null||high(from.rank)!==high(to.rank)?null:b-a;
}
