import assert from 'node:assert/strict';
process.env.AUTORANK_TEST='1';
const {addReport,cleanUp,createUser,localUser,readScore,touch}=await import('../app/db.ts');
await readScore(localUser);
const db=await globalThis.autorank,ids=async()=>(await db.query('SELECT id FROM users ORDER BY id')).rows.map(r=>r.id);
const names=['baru','tepat','overlay','match','lama'];
for(const id of names) await createUser(id);
const age=(id,span)=>db.query('UPDATE users SET active_at=now()-$2::interval WHERE id=$1',[id,span]);
await age('tepat','11 months 29 days');
for(const id of ['overlay','match','lama',localUser]) await age(id,'13 months');
await db.query("UPDATE overlay_links SET seen_at=now()-interval '2 days' WHERE user_id='overlay'");
await db.query("UPDATE scores SET last_event=now()-interval '3 months' WHERE user_id='match'");
await db.query("UPDATE overlay_links SET seen_at=now()-interval '14 months' WHERE user_id='lama'");
const report={kind:'rank',note:'',detector:'',match:null,pictures:[]};
for(const [id,days] of [['baru',89],['baru',91],['lama',1]]){
  await addReport(id,report);
  await db.query('UPDATE reports SET created_at=now()-make_interval(days=>$1) WHERE id=(SELECT max(id) FROM reports)',[days]);
}
// Only the account that nobody uses goes, with everything it had.
assert.deepEqual(await cleanUp(),{reports:1,accounts:1});
assert.deepEqual(await ids(),['baru',localUser,'match','overlay','tepat']);
assert.equal((await db.query('SELECT 1 FROM reports')).rows.length,1);
assert.equal((await db.query("SELECT 1 FROM scores WHERE user_id='lama'")).rows.length,0);
assert.deepEqual(await cleanUp(),{reports:0,accounts:0});
// Opening the dashboard keeps an account alive.
await db.query("UPDATE overlay_links SET seen_at=NULL");await touch('overlay');
await age('match','13 months');await db.query("UPDATE scores SET last_event=NULL");
assert.deepEqual(await cleanUp(),{reports:0,accounts:1});
assert.deepEqual(await ids(),['baru',localUser,'overlay','tepat']);
