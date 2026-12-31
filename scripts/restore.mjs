// Puts a daily backup back into an empty database.
// Usage: npm run restore -- <file.json.gz | 2026-12-28> [--coba]
//   A date is fetched from the store on Vercel, a file is read from this PC. DATABASE_URL has to point to the new, empty database.
//   --coba only tries it in memory and says what is inside; it needs no database.
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {schema} from '../app/schema.ts';
const [from,trial]=process.argv.slice(2),url=process.env.DATABASE_URL;
if(!from) throw Error('Tulis tanggal atau berkas cadangannya.');
const packed=async()=>{
  if(!/^\d{4}-\d\d-\d\d$/.test(from)) return readFile(from);
  const {get}=await import('@vercel/blob'),found=await get(`cadangan/${from}.json.gz`,{access:'private',useCache:false});
  if(!found?.stream) throw Error(`Tidak ada cadangan tanggal ${from}.`);
  return Buffer.from(await new Response(found.stream).arrayBuffer());
};
const {made,...tables}=JSON.parse(gunzipSync(await packed()));
/** Parents before children. The numbers go on after the highest one that was saved. */
async function restore(db,tables){
  for(const table of ['users','scores','overlay_links','sessions','matches','reports']){
    const rows=tables[table];if(!rows?.length) continue;
    const columns=Object.keys(rows[0]).map(name=>`"${name}"`).join();
    await db.query(`INSERT INTO ${table}(${columns}) OVERRIDING SYSTEM VALUE SELECT ${columns} FROM jsonb_populate_recordset(NULL::${table},$1::text::jsonb)`,[JSON.stringify(rows)]);
    if('id' in rows[0]&&table!=='users') await db.query(`SELECT setval(pg_get_serial_sequence('${table}','id'),(SELECT max(id) FROM ${table}))`);
  }
}
let db;
if(trial==='--coba'){const {PGlite}=await import('@electric-sql/pglite');db=new PGlite('memory://');await db.exec(schema)}
else{
  if(!url) throw Error('DATABASE_URL belum diatur. Tambahkan --coba untuk mencoba tanpa database.');
  const {default:pg}=await import('pg');db=new pg.Client({connectionString:url.replace(/\bsslmode=(prefer|require|verify-ca)\b/,'sslmode=verify-full')});await db.connect();await db.query(schema);
}
try{
  if((await db.query('SELECT 1 FROM users LIMIT 1')).rows.length) throw Error('Database ini sudah berisi akun. Pakai database baru yang kosong, supaya tidak ada yang tertimpa.');
  await db.query('BEGIN');
  try{await restore(db,tables);await db.query('COMMIT')}catch(error){await db.query('ROLLBACK');throw error}
  console.log(`Cadangan dari ${new Date(made).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})} WIB ${trial?'bisa dipulihkan':'sudah dipulihkan'}.`);
  for(const table of Object.keys(tables)){const {rows:[{n}]}=await db.query(`SELECT count(*)::int AS n FROM ${table}`);if(n!==tables[table].length) throw Error(`${table}: ${n} dari ${tables[table].length}`);console.log(`  ${table.padEnd(14)} ${n}`)}
}finally{await (db.end?.()??db.close())}
