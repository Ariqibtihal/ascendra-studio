import assert from 'node:assert/strict';
import { valid, aimAt, applyReading, divisionsOf, goals, noGoal, progress, ranksOf, span, starTotal, starsOf, tiers, title } from '../app/score.ts';
const s={game:'mlbb',rank:'Legend',stars:5,division:null,wins:0,losses:0,firsts:0,...noGoal,revision:0};
assert.ok(valid(s));
for(const change of [{rank:'n/a'},{stars:6},{stars:'1'},{rank:'Penempatan Mythic'},{wins:-1},{losses:0.5},{revision:null},{division:0},{division:6},{rank:'Mythic',division:1},{division:undefined},{goal:'Mythic'},{goal:'Epic',start:'Legend'},{goal:'Penempatan Mythic',start:'Legend'}]) assert.ok(!valid({...s,...change}));
assert.ok(valid({...s,rank:'Penempatan Mythic',stars:null}));
const honor={...s,rank:'Mythical Honor',stars:27};
const protectedLoss={...s,rank:'Mythical Immortal',stars:112};
assert.deepEqual(applyReading(protectedLoss,'Defeat',protectedLoss.rank,null),{...protectedLoss,losses:1});
const glory={...s,rank:'Mythical Glory',stars:58};
for(const [kind,end] of [['Defeat',58],['Defeat',57],['Victory',59],['Victory',60],['Defeat',null]]){
  const result=applyReading(glory,kind,glory.rank,null);
  const final=applyReading(result,'stars',glory.rank,end);
  assert.deepEqual(final,{...glory,stars:end??58,wins:Number(kind==='Victory'),losses:Number(kind==='Defeat')});
  assert.deepEqual(applyReading(final,'stars',glory.rank,end),final);
}
for(const value of [27,null]) assert.deepEqual(applyReading(honor,'Defeat',honor.rank,value),{...honor,losses:1});
assert.deepEqual(applyReading(honor,'Victory',honor.rank,29),{...honor,wins:1,stars:29});
assert.deepEqual(applyReading(honor,'Defeat','Mythic',null),{...honor,losses:1});
const epic={...s,rank:'Epic',stars:3};
assert.deepEqual(applyReading(epic,'Victory','Legend',null),{...s,stars:null,wins:1},'rank baru tanpa angka');
assert.deepEqual(applyReading(epic,'Victory','Epic',null),{...epic,wins:1});
assert.deepEqual(applyReading(honor,'Victory','Mythic',24),{...honor,wins:1,rank:'Mythic',stars:24});

// The division follows only what one match can do. Anything else becomes unknown, never a guess.
const at=(rank,division,stars)=>({...s,rank,division,stars});
for(const [from,rank,stars,division] of [
  [at('Legend',3,4),'Legend',5,3],[at('Legend',3,5),'Legend',1,2],[at('Legend',3,4),'Legend',1,2],[at('Legend',3,1),'Legend',0,3],
  [at('Legend',3,0),'Legend',4,4],[at('Legend',3,null),'Legend',2,3],[at('Legend',3,2),'Legend',null,3],
  [at('Legend',3,1),'Legend',4,null],[at('Legend',1,5),'Legend',1,null],[at('Legend',5,0),'Legend',4,null],[at('Legend',null,5),'Legend',1,null],
  [at('Epic',1,5),'Legend',1,5],[at('Epic',1,5),'Legend',null,5],[at('Epic',3,5),'Legend',1,null],[at('Epic',1,5),'Legend',4,null],
  [at('Legend',5,0),'Epic',4,1],[at('Legend',4,0),'Epic',4,null],[at('Legend',1,5),'Penempatan Mythic',null,null],[at('Epic',1,5),'Mythic',3,null],
]) assert.equal(applyReading(from,'stars',rank,stars).division,division,`${title(from)} ${from.stars} -> ${rank} ${stars}`);

// Progress to a goal is exact or absent.
const high=['Mythical Honor','Mythical Glory','Mythical Immortal'];
assert.deepEqual(goals('Epic'),['Legend','Mythic',...high]);assert.deepEqual(goals('Legend'),['Mythic',...high]);
assert.deepEqual(goals('Penempatan Mythic'),high);
assert.deepEqual(goals('Mythical Immortal'),['Mythical Immortal']);assert.deepEqual(goals(''),[]);
const aim=(from,start,goal)=>progress({...from,start,goal});
assert.equal(aim(at('Legend',3,4),'',''),null);
assert.deepEqual(aim(at('Legend',3,4),'Legend','Mythic'),{done:14/25,left:11,reached:false});
assert.deepEqual(aim(at('Legend',1,5),'Legend','Mythic'),{done:1,left:0,reached:false});
assert.deepEqual(aim(at('Legend',5,0),'Epic','Mythic'),{done:.5,left:25,reached:false});
assert.deepEqual(aim(at('Epic',1,4),'Legend','Mythic'),{done:0,left:26,reached:false},'turun di bawah titik awal');
assert.deepEqual(aim(at('Warrior',3,0),'Warrior','Mythic'),{done:0,left:112,reached:false});
assert.deepEqual(aim(at('Master',4,0),'Elite','Grandmaster'),{done:12/28,left:16,reached:false});
for(const rank of ['Penempatan Mythic','Mythic','Mythical Glory']) assert.equal(aim(at(rank,null,null),'Legend','Mythic').reached,true);
assert.deepEqual(aim(at('Mythical Honor',null,30),'Mythical Honor','Mythical Glory'),{done:.2,left:20,reached:false});
for(const from of [at('Legend',null,4),at('Legend',3,null),at('Mythic',null,null),at('Mythical Honor',null,3),at('Mythic',null,26)])
  assert.equal(aim(from,'Warrior',from.rank==='Legend'?'Mythic':'Mythical Glory'),null,title(from));

// A goal with stars, from Legend I up to Immortal 1000. Mythic is counted from its first star.
const season={...s,rank:'Legend',division:1,stars:5,goal:'Mythical Immortal',goalStars:1000,start:'Legend',startDivision:1,startStars:5};
const on=patch=>progress({...season,...patch});
assert.ok(valid(season));
assert.deepEqual(on({}),{done:0,left:1000,reached:false});
assert.deepEqual(on({startStars:null}),{done:5/1005,left:1000,reached:false},'tanpa angka mulai dari dasar divisi');
assert.deepEqual(on({stars:3}),{done:0,left:1002,reached:false},'turun di bawah titik mulai');
assert.deepEqual(on({rank:'Penempatan Mythic',division:null,stars:null}),{done:0,left:1000,reached:false});
assert.deepEqual(on({rank:'Mythical Glory',division:null,stars:50}),{done:.05,left:950,reached:false});
assert.deepEqual(on({rank:'Mythical Immortal',division:null,stars:500}),{done:.5,left:500,reached:false});
assert.deepEqual(on({rank:'Mythical Immortal',division:null,stars:999}),{done:.999,left:1,reached:false});
for(const stars of [1000,1234]) assert.deepEqual(on({rank:'Mythical Immortal',division:null,stars}),{done:1,left:0,reached:true});
assert.equal(on({rank:'Mythical Immortal',division:null,stars:null}),null,'bintang belum diketahui');
assert.equal(on({goalStars:null,rank:'Mythical Immortal',division:null,stars:null}).reached,true);
// One win is one star on the bar, whatever tier it is in.
for(const [a,b] of [[{stars:3},{stars:4}],[{rank:'Mythic',division:null,stars:24},{rank:'Mythical Honor',division:null,stars:25}],[{rank:'Mythical Glory',division:null,stars:99},{rank:'Mythical Immortal',division:null,stars:100}]]) assert.equal(on(a).left-on(b).left,1);
for(const bad of [{goalStars:99},{goalStars:10000},{goalStars:'1000'},{goalStars:undefined},{goalStars:1.5},{startDivision:6},{startDivision:0},{startStars:6},{startStars:-1},{startStars:undefined},{goal:'Legend',start:'Epic',goalStars:3},{start:'Mythical Immortal',startDivision:null,startStars:1000},{goal:'',start:''}]) assert.ok(!valid({...season,...bad}),JSON.stringify(bad));
assert.ok(valid({...season,start:'Mythical Immortal',startDivision:null,startStars:999}));
assert.ok(valid({...season,goal:'Mythic',goalStars:null}),'Legend I bintang 5 ke Mythic');
// Choosing a goal starts the bar here. Changing it later keeps the start, until the goal was reached.
const now=at('Legend',1,1),chosen={...now,...aimAt(now,'Mythical Immortal')};
assert.deepEqual(aimAt(now,'Mythical Immortal'),{goal:'Mythical Immortal',goalStars:null,start:'Legend',startDivision:1,startStars:1});
assert.deepEqual(aimAt({...chosen,rank:'Mythic',division:null,stars:3},'Mythical Glory'),{...aimAt(now,'Mythical Immortal'),goal:'Mythical Glory'});
assert.deepEqual(aimAt({...chosen,rank:'Mythical Immortal',division:null,stars:150},'Mythical Immortal'),{goal:'Mythical Immortal',goalStars:200,start:'Mythical Immortal',startDivision:null,startStars:150});
assert.deepEqual(aimAt(chosen,''),noGoal);
for(const from of [now,at('Penempatan Mythic',null,null),at('Mythic',null,0),at('Mythical Immortal',null,100)]) for(const goal of goals(from.rank)) assert.ok(valid({...from,...aimAt(from,goal)}),`${from.rank} ke ${goal}`);

// Magic Chess: the same names, other numbers. What is listed here was seen on the screens of streamers (docs/mcgg.md).
const go=(rank,division,stars,more)=>({...s,game:'mcgg',rank,division,stars,...more});
assert.deepEqual(ranksOf('mcgg'),tiers);assert.ok(!valid(go('Penempatan Mythic',null,null)));
for(const seen of [go('Grandmaster',7,1),go('Epic',9,4),go('Legend',10,2),go('Grandmaster',2,9),go('Mythical Honor',null,139),go('Mythical Glory',null,395),go('Mythical Immortal',null,430)]) assert.ok(valid(seen),title(seen));
for(const bad of [go('Grandmaster',8,1),go('Epic',10,1),go('Legend',11,1),go('Legend',1,10),go('Legend',1,1,{firsts:1}),go('Legend',1,1,{firsts:-1}),go('Legend',1,1,{firsts:undefined}),{...s,firsts:1,wins:1},{...s,game:'toString'},{...s,game:undefined}]) assert.ok(!valid(bad),JSON.stringify(bad));
assert.ok(valid(go('Legend',1,1,{wins:2,firsts:2})));
assert.deepEqual(['Mythic','Mythical Honor','Mythical Glory','Mythical Immortal'].map(r=>span(r,'mcgg')),[[0,99],[100,199],[200,399],[400,9999]]);
assert.deepEqual([divisionsOf('Legend','mcgg'),starsOf('Legend','mcgg'),divisionsOf('Legend'),starsOf('Legend')],[10,9,5,5]);
// Seen on screen, with what the match said it was worth. Master III 8 got two extra stars on top.
for(const [a,b,worth] of [[go('Legend',3,9),go('Legend',2,2),2],[go('Legend',4,1),go('Legend',5,8),-2],[go('Legend',6,9),go('Legend',5,1),1],[go('Master',3,8),go('Master',2,1),2],[go('Mythical Honor',null,141),go('Mythical Honor',null,144),3]])
  assert.equal(starTotal(b,'mcgg')-starTotal(a,'mcgg'),worth,title(b));
// Nine stars are the bottom of the next division or tier.
for(const [a,b,step] of [[go('Legend',2,9),go('Legend',1,0),0],[go('Epic',1,9),go('Legend',10,0),0],[go('Mythic',null,99),go('Mythical Honor',null,100),1]]) assert.equal(starTotal(b,'mcgg')-starTotal(a,'mcgg'),step,title(b));
const last=go('Legend',1,9),toMythic={...last,...aimAt(last,'Mythic')};assert.ok(valid(toMythic));assert.deepEqual(progress(toMythic),{done:1,left:0,reached:false});
assert.deepEqual(progress(go('Epic',5,4,{goal:'Mythic',start:'Epic',startDivision:9,startStars:0})),{done:40/171,left:131,reached:false});
assert.equal(progress(go('Mythical Glory',null,300,{goal:'Mythical Immortal',start:'Mythical Glory',startStars:200})).left,100);
for(const from of [go('Warrior',3,0),go('Legend',10,9),go('Mythic',null,0),go('Mythical Immortal',null,434)]) for(const goal of goals(from.rank)) assert.ok(valid({...from,...aimAt(from,goal)}),`${from.rank} ke ${goal}`);
