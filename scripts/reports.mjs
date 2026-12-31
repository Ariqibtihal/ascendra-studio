// Lists the "salah deteksi" reports and writes their pictures to laporan/.
// Usage: DATABASE_URL=... npm run reports [-- hapus <id>]   Without DATABASE_URL it reads a copy of the score saved on this PC.
import {cp,mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {kinds} from '../app/report.ts';
const [action,id]=process.argv.slice(2),url=process.env.DATABASE_URL;
let db,copy;
if(url){
  const {default:pg}=await import('pg');
  db=new pg.Client({connectionString:url});await db.connect();
}else{
  if(action) throw Error('Laporan di PC ini hanya bisa dibaca.');
  // The running app holds the original, so open a copy.
  const {PGlite}=await import('@electric-sql/pglite');
  copy=await mkdtemp(join(tmpdir(),'autorank-'));
  await cp('.autorank',copy,{recursive:true,filter:path=>!path.endsWith('postmaster.pid')});
  db=await PGlite.create(copy);
}
try{
  if(action==='hapus'){
    if(!/^\d+$/.test(id??'')) throw Error('Tulis nomor laporannya: npm run reports -- hapus 12');
    console.log((await db.query('DELETE FROM reports WHERE id=$1 RETURNING id',[id])).rows.length?`Laporan ${id} dihapus.`:`Laporan ${id} tidak ada.`);
  }else{
    const {rows}=await db.query('SELECT id,created_at,kind,note,detector,score,match,pictures FROM reports ORDER BY id');
    if(rows.some(r=>r.pictures.length)) await mkdir('laporan',{recursive:true});
    const place=v=>v?[v.rank,v.division&&`divisi ${v.division}`,v.stars!==null&&`${v.stars} bintang`].filter(Boolean).join(', '):'';
    for(const r of rows){
      console.log(`\n#${r.id} · ${new Date(r.created_at).toLocaleString('id-ID')} · ${kinds[r.kind]??r.kind} · detektor ${r.detector||'tidak diketahui'}`);
      if(r.match) console.log(`  Match: ${r.match.won?'menang':'kalah'}, ${place(r.match)}`);
      console.log(`  Skor saat itu: ${place(r.score)}, ${r.score.wins} W / ${r.score.losses} L`);
      if(r.note) console.log(`  Catatan: ${JSON.stringify(r.note)}`);
      for(const [i,picture] of r.pictures.entries()){const file=`laporan/${r.id}-${i+1}.jpg`;await writeFile(file,Buffer.from(picture,'base64'));console.log(`  Gambar: ${file}`)}
    }
    console.log(`\n${rows.length} laporan.`);
  }
}finally{await (url?db.end():db.close());if(copy) await rm(copy,{recursive:true,force:true,maxRetries:5,retryDelay:200})}
