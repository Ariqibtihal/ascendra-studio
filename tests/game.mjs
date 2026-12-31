import assert from 'node:assert/strict';
process.env.AUTORANK_TEST='1';
const {createUser,correctMatch,overlayToken,readScore,readSession,scoreByToken,switchGame,writeScore}=await import('../app/db.ts');
const {average}=await import('../app/session.ts');
const me='google:g',other='google:h';await createUser(me);await createUser(other);
const put=async(patch,place=null,move)=>{const saved=await writeScore(me,{...await readScore(me),...patch},false,move,place);assert.ok(saved);return saved};
const places=async()=>(await readSession(me)).matches.map(m=>m.place??(m.won?'W':'L')).join(' ');
const token=await overlayToken(me),counts=({wins,losses,firsts})=>[wins,losses,firsts];

// Each game keeps its own rank, count, goal and session.
const legends=await put({rank:'Legend',division:3,stars:4,wins:1,goal:'Mythic',start:'Legend'});
assert.equal((await scoreByToken(token)).last,undefined,'Mobile Legends tidak punya posisi');
assert.equal(await switchGame(me,'mcgg',legends.revision+1),undefined,'revisi lama');
let score=await switchGame(me,'mcgg',legends.revision);
assert.deepEqual([score.game,score.rank,score.goal,...counts(score),score.revision],['mcgg','','',0,0,0,legends.revision+1]);
assert.equal(await places(),'');assert.equal((await scoreByToken(token)).game,'mcgg','link overlay tetap sama');
assert.equal(await writeScore(me,{...legends,wins:2,revision:score.revision}),undefined,'skor game lain tidak menimpa');

// A place decides the count. One that does not fit it is dropped, never kept as a wrong place.
await put({rank:'Epic',division:5,stars:4});
await put({wins:1,firsts:1},1);await put({losses:1},6);await put({wins:2},3);await put({wins:3});await put({losses:2},2);
assert.equal(await places(),'1 6 3 W L');assert.equal((await scoreByToken(token)).last,undefined,'match terakhir tanpa posisi');
assert.equal(average((await readSession(me)).matches),10/3);assert.equal(average([{place:null}]),null);

// Correcting a place moves the counts with it, also from and to the first place.
const fix=async(index,won,place)=>{const list=(await readSession(me)).matches;score=await correctMatch(me,list[index].id,won,(await readScore(me)).revision,place);return score&&counts(score)};
assert.deepEqual(await fix(0,true,2),[3,2,0]);assert.deepEqual(await fix(1,true,1),[4,1,1]);assert.deepEqual(await fix(4,false,8),[4,1,1]);
assert.equal(await places(),'2 1 3 W 8');assert.equal((await scoreByToken(token)).last,8);
assert.equal(await fix(0,true,2),undefined,'tidak ada yang berubah');assert.equal(await fix(0,true,7),undefined,'posisi 7 bukan menang');
assert.deepEqual(await fix(1,null,null),[3,1,0]);assert.equal(await places(),'2 3 W 8');
// Undo takes away the match it belongs to.
await put({wins:4,firsts:1},1);await put({wins:5},4);await put({wins:4,firsts:0});assert.equal(await places(),'2 3 W 8 4','juara 1 yang dibatalkan');
await put({wins:3});assert.equal(await places(),'2 3 W 8');
await put({wins:2,losses:2});assert.equal(await places(),'2 3 L 8','hasil terbalik kehilangan posisinya');

// Back and forth, nothing is lost, and the other streamer is untouched.
const chess=await readScore(me),row=await places();
let back=await switchGame(me,'mlbb',chess.revision);
assert.deepEqual({...back,revision:0},{...legends,revision:0});assert.equal(await places(),'W');
assert.deepEqual(await switchGame(me,'mlbb',back.revision),back,'game yang sama tidak mengubah apa pun');
assert.equal(await correctMatch(me,(await readSession(me)).matches[0].id,true,back.revision,1),undefined,'posisi hanya untuk Magic Chess');
await put({wins:0,losses:0},null,'new');
back=await switchGame(me,'mcgg',(await readScore(me)).revision);
assert.deepEqual({...back,revision:0},{...chess,revision:0});assert.equal(await places(),row);
assert.equal((await readScore(other)).game,'mlbb');
// A rank that no longer fits the rules is asked again, and the count stays.
const db=await globalThis.autorank;await switchGame(me,'mlbb',back.revision);
await db.query("UPDATE scores SET shelf=jsonb_set(shelf,'{mcgg,division}','99') WHERE user_id=$1",[me]);
const odd=await switchGame(me,'mcgg',(await readScore(me)).revision);assert.deepEqual([odd.rank,odd.division,...counts(odd)],['',null,...counts(chess)]);
// Two switches at once: one wins, nothing is mixed up.
const twice=await Promise.all([switchGame(me,'mlbb',odd.revision),switchGame(me,'mlbb',odd.revision)]);assert.equal(twice.filter(Boolean).length,1);
await db.close();
