import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {promisify} from 'node:util';
import {gzipSync} from 'node:zlib';
process.env.AUTORANK_TEST='1';
const {addFault,addReport,createUser,kept,localUser,readScore,snapshot,writeLook,writeScore,overlayLook}=await import('../app/db.ts');
const {schema}=await import('../app/schema.ts');
await createUser('google:1');
const start=await readScore('google:1'),score=await writeScore('google:1',{...start,rank:'Mythical Glory',stars:51,wins:1,goal:'Mythical Immortal'},true);
await writeScore('google:1',{...score,wins:1,losses:1,stars:50});
await writeLook('google:1',{...await overlayLook('google:1'),texts:["VIP 'dua' \\ \"kutip\" 🔥",'']});
await addReport('google:1',{kind:'rank',note:'catatan',detector:'v1',match:null,pictures:['GAMBAR']});
await addFault({place:'server',path:'/',message:'x',stack:'',agent:''});
const db=await globalThis.autorank,data=await snapshot(),saved=JSON.parse(data);
assert.deepEqual(Object.keys(saved).sort(),['made',...kept].sort());
assert(!data.includes('GAMBAR'));assert.equal(saved.users.length,2);assert.equal(saved.matches.length,2);
// Every table has to be in the backup, unless it was left out on purpose.
const all=(await db.query("SELECT tablename FROM pg_tables WHERE schemaname='public'")).rows.map(r=>r.tablename);
assert.deepEqual(all.filter(t=>!kept.includes(t)),['faults']);
// Put it back with the real script, over a real connection, and compare every row.
const {PGlite}=await import('@electric-sql/pglite'),{PGLiteSocketServer}=await import('@electric-sql/pglite-socket');
const fresh=new PGlite('memory://'),server=new PGLiteSocketServer({db:fresh,port:5498,host:'127.0.0.1'});await server.start();
const folder=await mkdtemp(join(tmpdir(),'cadangan-')),file=join(folder,'a.json.gz'),run=promisify(execFile);await writeFile(file,gzipSync(data));
const restore=(...more)=>run(process.execPath,['scripts/restore.mjs',file,...more],{env:{...process.env,DATABASE_URL:'postgresql://postgres:postgres@127.0.0.1:5498/postgres?sslmode=disable'}});
try{
  assert.match((await restore('--coba')).stdout,/bisa dipulihkan/);
  assert.match((await restore()).stdout,/sudah dipulihkan/);
  await assert.rejects(restore(),/sudah berisi akun/);
  const list=async(from,t)=>(await from.query(`SELECT to_jsonb(t)-'pictures' AS row FROM ${t} t ORDER BY 1`)).rows.map(r=>r.row);
  for(const table of kept) assert.deepEqual(await list(fresh,table),await list(db,table),table);
  // New rows go on after the old ones.
  const next=(await fresh.query("INSERT INTO sessions(user_id) VALUES('google:1') RETURNING id")).rows[0].id;
  assert(next>Math.max(...saved.sessions.map(s=>s.id)));
}finally{await server.stop();await fresh.close();await rm(folder,{recursive:true,force:true})}
