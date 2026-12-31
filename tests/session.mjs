import assert from 'node:assert/strict';
process.env.AUTORANK_TEST='1';
const {attend,createUser,correctMatch,deleteUser,overlayToken,readScore,readSession,scoreByToken,writeLook,writeScore}=await import('../app/db.ts');
const {streak,gained,winStreak}=await import('../app/session.ts');
const me='google:s';await createUser(me);await createUser('google:other');
const put=async(patch,auto=false,move)=>{const saved=await writeScore(me,{...await readScore(me),...patch},auto,move);assert.ok(saved);return saved};
const row=async()=>(await readSession(me)).matches.map(m=>m.won?'W':'L').join('');
assert.deepEqual(await readSession(me),{start:null,matches:[],gap:0,seen:false,installed:false});

// The start follows the rank until the first match; after that the last match does.
await put({rank:'Legend',division:3,stars:4});
await put({wins:1},true);await put({stars:5});
let s=await readSession(me);
assert.deepEqual([s.start.rank,s.start.division,s.start.stars],['Legend',3,4]);
assert.equal(s.matches.length,1);assert.equal(s.matches[0].stars,5,'bintang yang terbaca belakangan masuk ke match terakhir');
assert.equal(s.matches[0].automatic,true);assert.ok(Math.abs(s.matches[0].at-Date.now())<60_000);
assert.equal(await writeScore(me,{...await readScore(me),wins:2},true),undefined);assert.equal(await row(),'W','hasil ganda tidak tercatat');

// Single steps are matches; undo removes them; a jump has no known order.
await put({losses:1});await put({wins:2});assert.equal(await row(),'WLW');
await put({wins:1});assert.equal(await row(),'WL');
await put({wins:5});assert.equal(await row(),'WL','lompatan tidak ditebak urutannya');
await put({losses:0,wins:6});assert.equal(await row(),'WW','kalah yang salah baca menjadi menang');
await put({wins:1});assert.equal(await row(),'W');
await put({wins:0});assert.equal(await row(),'');
await put({wins:1});await put({losses:1});await put({wins:2});

// Correcting any match moves the score with it.
s=await readSession(me);let score=await readScore(me);
let next=await correctMatch(me,s.matches[0].id,false,score.revision);
assert.deepEqual([next.wins,next.losses,await row()],[1,2,'LLW']);
assert.equal(await correctMatch(me,s.matches[0].id,true,score.revision),undefined,'revisi lama');
assert.equal(await correctMatch('google:other',s.matches[0].id,null,0),undefined,'match milik akun lain');
next=await correctMatch(me,s.matches[1].id,null,next.revision);
assert.deepEqual([next.wins,next.losses,await row()],[1,1,'LW']);

// A new session starts empty, and undoing it brings the old one back.
const before=await readScore(me);
await put({wins:0,losses:0},false,'new');assert.equal(await row(),'');
await put({wins:before.wins,losses:before.losses},false,'back');assert.equal(await row(),'LW');
await put({wins:0,losses:0},false,'new');await put({wins:1});await put({wins:9,losses:9},false,'back');
assert.equal(await row(),'W','sesi yang sudah berisi match tidak dibuang');

// Only OBS marks the overlay as installed.
const token=await overlayToken(me);
await scoreByToken(token);assert.equal((await readSession(me)).seen,false);
await scoreByToken(token,true);assert.equal((await readSession(me)).seen,true);assert.equal((await readSession(me)).installed,true);
// The overlay is told while the dashboard is open, and no longer.
assert.equal((await scoreByToken(token)).open,undefined);
await attend(me);assert.equal((await scoreByToken(token)).open,true);
await (await globalThis.autorank).query("UPDATE overlay_links SET open_at=now()-interval '1 minute' WHERE user_id=$1",[me]);assert.equal((await scoreByToken(token)).open,undefined);
assert.equal((await readSession('google:other')).seen,false);
// The overlay and the dashboard agree on the win streak, which never reaches back past an unknown order.
const {standard}=await import('../app/look.ts');
const both=async()=>{const {streak:n}=await scoreByToken(token);assert.equal(n,winStreak(await readSession(me)));return n};
assert.ok(!('streak' in await scoreByToken(token)),'tidak dihitung kalau tidak ditampilkan');
await writeLook(me,{...standard,streak:true});await put({wins:0,losses:0},false,'new');assert.equal(await both(),0);
for(const [patch,n] of [[{wins:1},1],[{wins:2},2],[{losses:1},0],[{wins:3},1],[{wins:4},2],[{wins:7,losses:3},0],[{wins:8},1],[{wins:9},2],[{wins:8},1],[{losses:4},0]]){await put(patch);assert.equal(await both(),n,JSON.stringify(patch))}
await put({wins:0,losses:0},false,'new');assert.equal(await both(),0,'sesi baru mulai dari nol');
await deleteUser(me);assert.deepEqual(await readSession(me),{start:null,matches:[],gap:0,seen:false,installed:false});

const m=x=>[...x].map(c=>({won:c==='W'}));
assert.deepEqual(streak(m('LWWW')),{won:true,count:3});assert.deepEqual(streak(m('WLL')),{won:false,count:2});assert.deepEqual(streak([]),{won:false,count:0});
const at=(rank,division,stars)=>({rank,division,stars});
assert.equal(gained(at('Legend',3,4),at('Legend',2,2)),3);assert.equal(gained(at('Epic',1,4),at('Legend',5,1)),2);assert.equal(gained(at('Mythic',null,24),at('Mythical Honor',null,26)),2);
assert.equal(gained(at('Legend',1,5),at('Mythic',null,3)),null);assert.equal(gained(at('Legend',null,5),at('Legend',1,3)),null);
// Old sessions make room for new ones, only in the account they belong to.
const {mostSessions}=await import('../app/retention.ts'),store=await globalThis.autorank,kept=async id=>(await store.query('SELECT count(*)::int AS n FROM sessions WHERE user_id=$1',[id])).rows[0].n;
await createUser('google:many');const mine=await kept(me);
let many=await writeScore('google:many',{...await readScore('google:many'),rank:'Epic',division:3,stars:2});
for(let i=0;i<mostSessions+5;i++) many=await writeScore('google:many',{...many,stars:i%5},false,'new');
assert.equal(await kept('google:many'),mostSessions);assert.equal(await kept(me),mine);
assert.equal((await readSession('google:many')).start.stars,(mostSessions+4)%5,'sesi terbaru tetap ada');
await (await globalThis.autorank).close();
