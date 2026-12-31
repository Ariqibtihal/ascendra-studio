import assert from 'node:assert/strict';
process.env.AUTORANK_TEST='1';
const {readReport}=await import('../app/report.ts');
const {near}=await import('../app/shots.ts');
const {addReport,createUser,readSession,readScore,writeScore}=await import('../app/db.ts');
const picture=Buffer.from([0xff,0xd8,0xff,0xe0,1,2,3,4]).toString('base64');
const good={kind:'rank',note:' harusnya 3 ',detector:'0a1b2c3d',match:null,pictures:[]};
assert.deepEqual(readReport({...good,user_id:'b',extra:1}),{...good,note:'harusnya 3'});
assert.deepEqual(readReport({...good,pictures:[picture,picture,picture]}).pictures.length,3);
for(const bad of [null,'x',[],{},{...good,kind:'toString'},{...good,note:1},{...good,note:'x'.repeat(301)},{...good,detector:'<b>'},{...good,match:0},{...good,match:'1'},{...good,match:undefined},
  {...good,pictures:'x'},{...good,pictures:Array(4).fill(picture)},{...good,pictures:['iVBORw0KGgo=']},{...good,pictures:[`data:image/jpeg;base64,${picture}`]},{...good,pictures:['/9j/'+'A'.repeat(280_000)]}])
  assert.equal(readReport(bad),null,JSON.stringify(bad)?.slice(0,80));

// Pictures near the match come first in choice, but are shown in the order they were taken.
const shots=Array.from({length:12},(_,i)=>({id:i+1,at:i*1000,label:'Epic',url:''}));
assert.deepEqual(near(shots,null).map(s=>s.id),[7,8,9,10,11,12]);
assert.deepEqual(near(shots,2000).map(s=>s.id),[1,2,3,4,5,6]);

// A match of someone else is never attached, and a day holds 20 reports.
await createUser('google:r');await createUser('google:q');
await writeScore('google:r',{...await readScore('google:r'),rank:'Epic',stars:2,wins:1},true);
const [match]=(await readSession('google:r')).matches,db=await globalThis.autorank;
assert.ok(await addReport('google:r',{...good,match:match.id,pictures:[picture]}));
assert.ok(await addReport('google:q',{...good,match:match.id}));
const {rows}=await db.query('SELECT user_id,score,match,pictures FROM reports ORDER BY id');
assert.equal(rows[0].match.won,true);assert.equal(rows[0].score.stars,2);assert.ok(!('user_id' in rows[0].score));assert.deepEqual(rows[0].pictures,[picture]);
assert.equal(rows[1].match,null,'match milik akun lain');
for(let i=0;i<19;i++) assert.ok(await addReport('google:r',good));
assert.equal(await addReport('google:r',good),false);
assert.ok(await addReport('google:q',good),'batas berlaku per akun');
assert.equal(await addReport('google:q',good,1),false,'tempat gambar penuh');
await db.query("DELETE FROM users WHERE id='google:r'");
assert.equal((await db.query("SELECT 1 FROM reports WHERE user_id='google:r'")).rows.length,0,'ikut terhapus bersama akun');
