import assert from 'node:assert/strict';
process.env.AUTORANK_TEST='1';
const db=await import('../app/db.ts');
const {createUser,deleteUser,overlayToken,readScore,replaceToken,scoreByToken,validToken,overlayLook,writeLook,writeScore}=db;
const {standard}=await import('../app/look.ts');

// Two identical automatic results at once: only one counts.
const candidate={...await readScore('local'),rank:'Epic',wins:1};
const writes=await Promise.all([writeScore('local',candidate,true),writeScore('local',candidate,true)]);
assert.equal(writes.filter(Boolean).length,1);
const saved=await readScore('local');
assert.equal(saved.wins,1);
assert.equal(await writeScore('local',{...saved,wins:2},true),undefined);
assert.deepEqual(await readScore('local'),saved);

// Streamers never touch each other's data.
await createUser('google:a');await createUser('google:b');await createUser('google:a');
const a=await writeScore('google:a',{...await readScore('google:a'),rank:'Mythic',stars:7,wins:3,goal:'Mythical Honor',start:'Mythic',goalStars:49,startStars:7},true);
assert.equal(a.wins,3);
const b=await readScore('google:b');
assert.deepEqual(b,{game:'mlbb',firsts:0,rank:'',stars:null,division:null,wins:0,losses:0,goal:'',start:'',goalStars:null,startDivision:null,startStars:null,revision:0});
assert.ok(await writeScore('google:b',{...b,rank:'Epic',losses:1},true),'jeda 2 menit akun A tidak menahan akun B');
assert.equal((await readScore('google:a')).losses,0);
assert.deepEqual(await readScore('local'),saved);

// Overlay links are unguessable, read-only, and die when replaced.
const [ta,tb]=[await overlayToken('google:a'),await overlayToken('google:b')];
assert.ok(validToken(ta)&&validToken(tb)&&ta!==tb);
assert.deepEqual(await scoreByToken(ta),{game:'mlbb',firsts:0,rank:'Mythic',stars:7,division:null,wins:3,losses:0,goal:'Mythical Honor',start:'Mythic',goalStars:49,startDivision:null,startStars:7,look:standard});
// The chosen look belongs to one streamer and survives a new link.
const look={...standard,template:'mini',accent:'#4ade80'};
assert.ok(await writeLook('google:a',look));
assert.deepEqual((await scoreByToken(ta)).look,look);
assert.deepEqual(await overlayLook('google:b'),standard);
const next=await replaceToken('google:a');
assert.notEqual(next,ta);
assert.equal(await scoreByToken(ta),undefined);
assert.equal((await scoreByToken(next)).wins,3);
assert.deepEqual((await scoreByToken(next)).look,look);
for(const bad of ['','local',"' OR 1=1 --",ta.slice(1)]) assert.equal(await scoreByToken(bad),undefined);

// Deleting an account removes everything and cannot be undone by an old session.
await deleteUser('google:a');
assert.equal(await readScore('google:a'),undefined);
assert.equal(await scoreByToken(next),undefined);
assert.equal(await writeScore('google:a',{...a,wins:9}),undefined);
assert.equal(await replaceToken('google:a'),undefined);
assert.equal(await writeLook('google:a',look),false);
assert.equal((await scoreByToken(tb)).losses,1);
await (await globalThis.autorank).close();

// A database made before divisions and goals keeps its score and gains the new columns.
const {PGlite}=await import('@electric-sql/pglite'),{schema}=await import('../app/schema.ts');
const old=new PGlite('memory://');
await old.exec(schema.replace(/ALTER TABLE [^;]+;/g,''));
await old.exec("INSERT INTO users(id) VALUES('lama');INSERT INTO scores(user_id,rank,stars,wins) VALUES('lama','Mythic',5,2)");
await old.exec(schema);await old.exec(schema);
assert.deepEqual((await old.query('SELECT rank,stars,division,wins,losses,goal,start,goal_stars,start_division,start_stars FROM scores')).rows,[{rank:'Mythic',stars:5,division:null,wins:2,losses:0,goal:'',start:'',goal_stars:null,start_division:null,start_stars:null}]);
await old.close();
