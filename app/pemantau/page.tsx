import Link from 'next/link';
import {notFound} from 'next/navigation';
import {currentAccount,owns} from '../auth';
import {stored,storing,type Stored} from '../backup';
import {Brand} from '../board';
import {readFaults} from '../db';
import {local} from '../mode';
import {backupDays,faultDays} from '../retention';
export const dynamic='force-dynamic';
export const metadata={title:'Pemantau · Ascendra Studio',robots:{index:false,follow:false}};
const hours=(at:Date)=>(Date.now()-+at)/3_600_000,when=(at:Date)=>at.toLocaleString('id-ID',{timeZone:'Asia/Jakarta',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' WIB';
/** How the site is doing, for its owner. It has to open when the database does not, because that is when it is needed. */
export default async function Watch(){
  if(!owns(await currentAccount())) notFound();
  const [faults,store]=await Promise.all([readFaults().catch(()=>null),storing()?stored().catch(()=>null):null]);
  const fresh=faults?.filter(f=>hours(f.last)<24).length??0,[newest]=store?.backups??[],[outage]=store?.outages??[];
  // Vercel starts the backup somewhere within its hour, so a day and a half without one is too long.
  const late=!local&&(!newest||hours(newest.at)>36),down=outage&&hours(outage.at)<24;
  const problems=[!faults&&'Database tidak bisa dihubungi sekarang.',faults&&down&&'Database sempat tidak bisa dihubungi dalam 24 jam terakhir.',fresh>0&&`${fresh} gangguan muncul dalam 24 jam terakhir.`,late&&(newest?'Cadangan harian terlambat.':'Belum ada cadangan.')].filter(Boolean) as string[];
  const size=({bytes}:Stored)=>`${(bytes/1024).toLocaleString('id-ID',{maximumFractionDigits:1})} KB`;
  return <main className="landing paper watch">
    <header><Link className="brand" href="/"><Brand/></Link><Link className="button" href="/dashboard">Dashboard</Link></header>
    <article>
      <h1>{problems.length?'Perlu dicek':'Semua aman'}</h1>
      {problems.length?<ul>{problems.map(text=><li key={text}>{text}</li>)}</ul>:<p>Tidak ada gangguan dalam 24 jam terakhir{local?'':', dan cadangan terakhir masih baru'}.</p>}
      <h2>Cadangan database</h2>
      {local?<p>Cadangan harian hanya berjalan di situs online.</p>:!store?<p>Penyimpanan cadangan tidak bisa dibuka sekarang.</p>:<>
        <p>Dibuat tiap hari sekitar pukul 02.00 sampai 03.00 WIB dan disimpan {backupDays} hari.</p>
        <dl>{store.backups.map(file=><div key={+file.at}><dt>{when(file.at)}</dt><dd>{size(file)}</dd></div>)}</dl></>}
      <h2>Gangguan</h2>
      {!faults?<p>Daftarnya ada di database, jadi belum bisa dibuka.</p>:!faults.length?<p>Belum ada yang tercatat.</p>:<>
        <p>Yang sama dihitung sekali. Hilang sendiri kalau tidak muncul lagi selama {faultDays} hari.</p>
        <dl>{faults.map(f=><div key={f.id}><dt>{f.message}</dt>
          <dd>{f.path}, {f.place==='server'?'di server':f.agent}. {f.count} kali, terakhir {when(f.last)}{f.version&&`, versi ${f.version}`}.
            {f.stack&&<details><summary>Rincian</summary><pre>{f.stack}</pre></details>}</dd></div>)}</dl></>}
    </article>
  </main>;
}
