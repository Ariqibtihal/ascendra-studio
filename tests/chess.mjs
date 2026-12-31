import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {applyEnding,divisionsOf,noGoal,span,starTotal,tiers,valid} from '../app/score.ts';
// The reader of Magic Chess is a plain script inside the detector page. What it sees is tested with tests/chess/replay.mjs; this is what it makes of it.
const kept={},paper={getContext:()=>({canvas:{}})},source=readFileSync(new URL('../spikes/001-ranked/chess.js',import.meta.url),'utf8');
const {chessMatch,chessTotal,chessDivisions,chessTiers,chessCrowns}=new Function('document','immortal','localStorage',`${source};return {chessMatch,chessTotal,chessDivisions,chessTiers,chessCrowns}`)
  ({createElement:()=>paper},'Mythical Immortal',{getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v}});
// The page and the dashboard count the same ladder.
assert.deepEqual(chessDivisions,chessTiers.map(rank=>divisionsOf(rank,'mcgg')));assert.deepEqual([...chessTiers,...chessCrowns.map(([rank])=>rank)],tiers);
for(const [rank,from] of chessCrowns) assert.equal(span(rank,'mcgg')[0],from);
for(const at of [{rank:'Legend',division:3,stars:9},{rank:'Legend',division:2,stars:2}]) assert.equal(starTotal(at,'mcgg')-starTotal({...at,division:10,stars:0},'mcgg'),chessTotal(at));
const line=(worth,place=null,blank=false)=>({worth,place,blank}),at=(rank,division,stars,l=null)=>({rank,division,stars,line:l}),mythic=(stars,l)=>at('Mythic',null,stars,l);
/** Plays [seconds from, seconds to, reading] at the pace of the detector and returns what it reports. */
function play(steps,feed=chessMatch()){const out=[];for(const [from,to,reading] of steps) for(let t=from;t<to-1e-9;t+=.4){const m=feed(reading,t);if(m) out.push({t:+t.toFixed(1),...m})}return out}
const short=list=>list.map(({kind,won,place,rank,division,stars})=>kind==='rank'?[kind,rank,division,stars]:[won,place,rank,division,stars]);
const lose8=line(-4,8);
assert.deepEqual(short(play([[0,2,mythic(38,lose8)],[2,2.4,mythic(36,lose8)],[2.4,9,mythic(34,lose8)],[9,30,null]])),[[false,8,'Mythic',null,34]]);
// OBS: the quests cover the number while the place stays legible. Do not wait for the panel to go away.
const covered=play([[0,2,mythic(38,lose8)],[2,2.4,mythic(36,lose8)],[2.4,3.2,mythic(34,lose8)],[3.2,10,at(null,null,null,lose8)],[10,13,mythic(34,lose8)]]);
assert.ok(covered[0].t<5);assert.deepEqual(short(covered),[[false,8,'Mythic',null,null],['rank','Mythic',null,34]]);
// Protection: the line says -3 and the stars stay. That only counts once it has stood still.
const [safe,...more]=play([[0,9,at('Legend',6,4,line(-3,7))],[9,20,null]]);assert.deepEqual([safe.won,safe.place,safe.stars,more.length],[false,7,4,0]);assert.ok(safe.t>=5);
// Skipped before the number moved: the match counts, the stars stay unknown. Skipped after it had arrived: they are known.
assert.deepEqual(short(play([[0,1.6,mythic(33,line(4,1))],[1.6,9,null]])),[[true,1,'Mythic',null,null]]);
assert.deepEqual(short(play([[0,2,mythic(33,line(-4,8))],[2,4.2,mythic(30,line(-4,8))],[4.2,9,null]])),[[false,8,'Mythic',null,30]]);
// An extra star comes later and moves up a division. A flash can hide the emblem on the way to another tier.
const third=line(2,3);
assert.deepEqual(short(play([[0,1,at('Legend',6,7,third)],[1,4,at('Legend',6,9,third)],[4,8,at('Legend',5,1,third)],[8,12,at('Legend',5,1)]])),[[true,3,'Legend',6,9],['rank','Legend',5,1]]);
assert.deepEqual(short(play([[0,1.2,at('Epic',1,9,line(4,1))],[1.2,3.6,null],[3.6,8,at('Legend',10,4,line(4,1))]])),[[true,1,'Epic',1,null],['rank','Legend',10,4]]);
// A 4v4 has no place. In another language the place is not next to the star, and then the worth says it.
assert.deepEqual(short(play([[0,1,mythic(29,line(3,null,true))],[1,4,mythic(32,line(3,null,true))]])),[[true,null,'Mythic',null,32]]);
assert.deepEqual(short(play([[0,1.2,at('Master',3,4,line(4))],[1.2,4,at('Master',3,8,line(4))]])),[[true,1,'Master',3,8]]);
// An emblem without the line, as in the lobby or a profile, is never a match. One odd reading is not either.
assert.deepEqual(play([[0,30,mythic(38)],[30,60,null]]),[]);assert.deepEqual(play([[0,.4,mythic(38,lose8)],[.4,30,null]]),[]);
// The next match is a new screen, also with the same result.
assert.equal(play([[0,1,mythic(30,line(4,1))],[1,5,mythic(34,line(4,1))],[5,700,null],[700,701,mythic(34,line(4,1))],[701,705,mythic(38,line(4,1))]]).length,2);
// The same screen after the connection was lost is the same match.
const screen=[[0,1,mythic(30,line(4,1))],[1,5,mythic(34,line(4,1))]];
assert.equal(play(screen,chessMatch('HP')).length,1);assert.equal(play(screen,chessMatch('HP')).length,0);assert.equal(play(screen,chessMatch('HP 2')).length,1);
// A partial replay after reconnect can lose the number, not create another match.
assert.deepEqual(play([[0,1.6,mythic(34,line(4,1))],[1.6,5,null]],chessMatch('HP')),[]);

// What the dashboard makes of it.
const saved={game:'mcgg',rank:'Legend',division:6,stars:7,wins:2,losses:1,firsts:1,...noGoal,revision:4},empty={rank:null,division:null,stars:null};
assert.deepEqual(applyEnding(saved,{won:true,place:1,rank:'Legend',division:5,stars:2}),{...saved,wins:3,firsts:2,division:5,stars:2});
assert.deepEqual(applyEnding(saved,{won:false,place:7,...empty}),{...saved,losses:2});
assert.deepEqual(applyEnding(saved,{won:false,place:null,rank:'Epic',division:1,stars:null}),{...saved,losses:2},'rank tanpa bintang bisa rank yang lama');
assert.deepEqual(applyEnding(saved,{won:null,place:null,rank:'Mythic',division:null,stars:0}),{...saved,rank:'Mythic',division:null,stars:0});
const fresh=applyEnding({...saved,rank:'',division:null,stars:null},{won:true,place:2,rank:'Epic',division:4,stars:null});assert.ok(valid(fresh)&&fresh.rank==='Epic');
assert.ok(!valid(applyEnding(saved,{won:true,place:1,rank:'Legend',division:11,stars:2})));
