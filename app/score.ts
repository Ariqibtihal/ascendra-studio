export const games={mlbb:'Mobile Legends',mcgg:'Magic Chess'} as const;
export type Game=keyof typeof games;
export const isGame=(v:unknown):v is Game=>typeof v==='string'&&Object.hasOwn(games,v);
const ranks=['Warrior','Elite','Master','Grandmaster','Epic','Legend','Penempatan Mythic','Mythic','Mythical Honor','Mythical Glory','Mythical Immortal'];
/** Where the streamer aims, from Mythic up optionally with stars, and where the bar begins. Without a number it is the bottom of the tier. */
type Goal={goal:string; goalStars:number|null; start:string; startDivision:number|null; startStars:number|null};
/** `division` is 1 for I, up to 10 for X. In Magic Chess a win is a place in the top four or a won 4v4, and `firsts` counts the first places among them. */
export type Score={game:Game; rank:string; stars:number|null; division:number|null; wins:number; losses:number; firsts:number; revision:number}&Goal;
export type Place=Pick<Score,'rank'|'division'|'stars'>;
export const noGoal:Goal={goal:'',goalStars:null,start:'',startDivision:null,startStars:null};
/** Position of a tier in ranks.webp. */
export const emblem=(rank:string)=>{const i=ranks.indexOf(rank);return i>6?i-1:i}; // Placement shares the Mythic emblem.
export const tiers=ranks.filter(r=>r!=='Penempatan Mythic');
/** What can be picked. Whether Magic Chess shows a placement rank of its own is not known, so it has none here. */
export const ranksOf=(game:Game)=>game==='mlbb'?ranks:tiers;
/** `divisions` and `sizes`: Warrior to Legend, and the stars in each division. `most`: the stars a division can show. `titles`: the Mythic stars where Honor, Glory and Immortal begin.
 * Magic Chess was read from the screens of streamers in seasons 6 and 8 (docs/mcgg.md); nine stars are as many as the bottom of the next division: Legend III 9 and +2 is Legend II 2. */
const ladder=(divisions:number[],sizes:number[],most:number[],titles:number[])=>{
  const floors=[0];divisions.forEach((n,i)=>floors.push(floors[i]+n*sizes[i])); // Stars from the very bottom to the bottom of each tier.
  return {divisions,sizes,most,floors:[...floors,...titles.map(n=>floors[6]+n)]};
};
const ladders:Record<Game,ReturnType<typeof ladder>>={
  mlbb:ladder([3,3,4,5,5,5],[3,4,4,5,5,5],[3,4,4,5,5,5],[25,50,100]),
  mcgg:ladder([3,3,4,7,9,10],Array(6).fill(9),Array(6).fill(9),[100,200,400]),
};
export const roman=['','I','II','III','IV','V','VI','VII','VIII','IX','X'];
const tierIndex=(rank:string)=>tiers.indexOf(rank==='Penempatan Mythic'?'Mythic':rank);
export const divisionsOf=(rank:string,game:Game='mlbb')=>ladders[game].divisions[tierIndex(rank)]??0;
/** The most stars one division of this tier can show. */
export const starsOf=(rank:string,game:Game='mlbb')=>ladders[game].most[tierIndex(rank)]??0;
export const title=(s:Pick<Score,'rank'|'division'>)=>s.division?`${s.rank} ${roman[s.division]}`:s.rank;
export const below=(a:string,b:string)=>tierIndex(a)<tierIndex(b);
export const tierOf=(rank:string)=>tiers[tierIndex(rank)]??'';
/** Tiers that can be aimed for. Immortal has no end, so it stays a goal for who is already there. */
export const goals=(rank:string)=>{const i=tierIndex(rank);return i<0?[]:tiers.slice(Math.min(i+1,tiers.length-1))};
export const mostStars=9999;
/** The Mythic stars that belong to a tier, or null below Mythic, where they start again in every division. */
export const span=(rank:string,game:Game='mlbb'):[number,number]|null=>{const i=tierIndex(rank),{floors}=ladders[game];return i<6?null:[floors[i]-floors[6],i<floors.length-1?floors[i+1]-floors[6]-1:mostStars]};
/** Stars counted from the very bottom, or null while a needed value is unknown. */
export function starTotal({rank,division,stars}:Place,game:Game='mlbb'):number|null{
  const at=tierIndex(rank),{divisions,sizes,floors}=ladders[game];
  if(at<0||stars===null||(at<6&&!division)) return null;
  const total=at<6?floors[at]+(divisions[at]-division!)*sizes[at]+stars:floors[6]+stars;
  return at>=6&&(total<floors[at]||total>=floors[at+1])?null:total; // Otherwise the stars do not belong to this tier.
}
/** The same for the bar, where placement is the bottom of Mythic. The stars it hands out are only known afterwards. */
export const counted=(at:Place,game:Game='mlbb')=>at.rank==='Penempatan Mythic'?ladders[game].floors[6]:starTotal(at,game);
type Aim=Goal&Pick<Score,'game'>;
/** Where the bar begins, with the bottom of the tier for what was not filled in. */
export const startOf=(s:Aim):Place=>({rank:s.start,division:s.startDivision??(divisionsOf(s.start,s.game)||null),stars:s.startStars??span(s.start,s.game)?.[0]??0});
const goalTotal=(s:Aim)=>ladders[s.game].floors[tiers.indexOf(s.goal)]+(s.goalStars===null?0:s.goalStars-span(s.goal,s.game)![0]);
/** A goal chosen now begins where the streamer stands, unless an earlier start still fits it. */
export function aimAt(s:Score,goal:string):Goal{
  if(!goal) return noGoal;
  const own=goal===s.rank&&s.stars!==null,next:Aim={...s,goal,goalStars:own?Math.min((Math.floor(s.stars!/100)+1)*100,mostStars):null};
  const kept=s.goal&&!progress(s)?.reached&&counted(startOf(s),s.game)!<goalTotal(next),{start,startDivision,startStars}=kept?s:{start:tierOf(s.rank),startDivision:s.division,startStars:s.stars};
  return {goal,goalStars:next.goalStars,start,startDivision,startStars};
}
/** Progress to the goal, or null without a goal or while a needed value is unknown. */
export function progress(s:Score):{done:number;left:number;reached:boolean}|null{
  const at=tierIndex(s.rank),to=tiers.indexOf(s.goal);
  if(to<0||at<0) return null;
  const total=counted(s,s.game),from=counted(startOf(s),s.game)??ladders[s.game].floors[at],end=goalTotal(s);
  if(at>to||(at===to&&(s.goalStars===null||(total!==null&&total>=end)))) return {done:1,left:0,reached:true};
  if(total===null) return null;
  // The last star of Legend I is as many stars as the bottom of Mythic, but not yet the rank.
  return {done:total===end?1:Math.max(0,(total-from)/(end-from)),left:end-total,reached:false};
}
/** The division after a reading of Mobile Legends. Only what one match can do is followed; anything else needs the streamer. */
function follow(saved:Score,rank:string,stars:number|null):number|null{
  const now=saved.division,size=starsOf(rank),last=divisionsOf(rank),step=tierIndex(rank)-tierIndex(saved.rank);
  if(!now||!last) return null;
  if(step===1) return now===1&&(stars??0)<=2?last:null;
  if(step===-1) return now===divisionsOf(saved.rank)&&(stars??size)>=size-1?1:null;
  if(step) return null;
  if(stars===null||saved.stars===null) return now;
  // One match moves the count by -1 to +2, and past the last star it continues in the next division.
  const up=[0,1,-1].find(k=>{const moved=stars-saved.stars!+k*size;return moved>=-1&&moved<=2});
  return up===undefined||now-up<1||now-up>last?null:now-up;
}
export function applyReading(saved:Score,kind:'Victory'|'Defeat'|'lobby'|'stars',rank:string,stars:number|null):Score{
  const next={...saved};
  if(kind==='Victory') next.wins++;
  if(kind==='Defeat') next.losses++;
  // A protected defeat still counts. Never derive stars from W/L.
  if(rank==='Penempatan Mythic'||stars!=null||!saved.rank||saved.stars===null){
    if(!(rank==='Mythic' && saved.rank==='Penempatan Mythic' && stars==null)){
      next.rank=rank;
      next.stars=stars??null;
      next.division=follow(saved,rank,next.stars);
    }
  }else if(rank!==saved.rank && rank!=='Mythic'){
    // Stars belong to their tier. "Mythic" without a number is not trusted.
    next.rank=rank;
    next.stars=null;
    next.division=follow(saved,rank,null);
  }
  return next;
}
/** What the detector read from the rank screen of Magic Chess. `won` is null when only the rank changed after the match, and `stars` when they were not read. */
export type Ending={won:boolean|null;place:number|null;rank:string|null;division:number|null;stars:number|null};
export function applyEnding(saved:Score,{won,place,rank,division,stars}:Ending):Score{
  const next={...saved,wins:saved.wins+Number(won===true),losses:saved.losses+Number(won===false),firsts:saved.firsts+Number(place===1)};
  // Never derive stars from the place: bonuses and protection change them. Without stars the rank on screen may still be the old one.
  return rank!==null&&(stars!==null||!saved.rank)?{...next,rank,division,stars}:next;
}
const count=(v:unknown,max:number)=>Number.isSafeInteger(v)&&(v as number)>=0&&(v as number)<=max;
const divided=(rank:string,division:number|null,game:Game)=>division===null||(count(division,divisionsOf(rank,game))&&division>0);
/** Whether the Mythic stars are ones this tier has. */
export const fits=(rank:string,stars:number|null,game:Game='mlbb')=>{const range=span(rank,game);return stars===null||(range?count(stars,range[1])&&stars>=range[0]:count(stars,starsOf(rank,game)))};
export function validGoal(s:Aim){
  if(s.goal==='') return s.start===''&&s.goalStars===null&&s.startDivision===null&&s.startStars===null;
  return tiers.includes(s.goal)&&tiers.includes(s.start)&&(s.goalStars===null||(!!span(s.goal,s.game)&&fits(s.goal,s.goalStars,s.game)))
    &&divided(s.start,s.startDivision,s.game)&&fits(s.start,s.startStars,s.game)&&(below(s.start,s.goal)||(s.start===s.goal&&counted(startOf(s),s.game)!<goalTotal(s)));
}
export function valid(s:Score){
  if(!isGame(s?.game)||!ranksOf(s.game).includes(s.rank)) return false;
  const limit=s.rank==='Penempatan Mythic'?0:starsOf(s.rank,s.game)||mostStars;
  return (s.stars===null||(limit>0&&count(s.stars,limit)))
    && divided(s.rank,s.division,s.game) && validGoal(s)
    && count(s.firsts,s.game==='mcgg'?s.wins:0)&&count(s.wins,999)&&count(s.losses,999)&&count(s.revision,2147483646);
}
