import Link from 'next/link';
import {apps,short,type App} from './apps';
import {Board} from './board';
import {CopyLink} from './copy';
import {Drag} from './drag';
import type {Look} from './look';
import type {Score} from './score';
import {Segment} from './segment';
/** Getting the overlay into the live app, with everything about the account beside it. `mark` shows whether the live app has the overlay on screen. */
export function Setup({app,onApp,url,look,score,streak,place,seen,installed,email,busy,mark,note,onAsk,onLearn,onLive}:{app:App;onApp:(app:App)=>void;url:string;look:Look;score:Score;streak:number;place:number|null;seen:boolean;installed:boolean;email:string|null;busy:boolean;mark:React.ReactNode;note:(at:'link'|'account')=>React.ReactNode;onAsk:(what:'link'|'account')=>void;onLearn:()=>void;onLive:()=>void}){
  const where=short[app],picture=<span className="stage frame" data-place="center" data-still><Board score={score} look={look} streak={streak} place={place}/></span>;
  return <><header className="lead"><div><h1>Pengaturan</h1><p>Pasang overlay sekali, lalu pakai tiap live.</p></div></header>
    <section id="install" aria-labelledby="install-title">
      <header><h2 id="install-title">Overlay di {where}</h2><Segment label="Aplikasi live" list={apps} now={app} onPick={onApp}/></header>
      <div className="put">
        {app==='obs'?<Drag url={url}>{picture}</Drag>:<div className="dragging"><span className="drag" data-shown data-fixed>{picture}</span></div>}
        {app==='obs'?<ol><li>Taruh jendela OBS di samping Chrome.</li><li>Seret <b>Overlay Ascendra</b> ke jendela OBS.</li><li>Klik <b>Yes</b> di OBS. Ukurannya sudah pas.</li></ol>
          :<ol><li>Di LIVE Studio, klik <b>+</b> di Sources, lalu pilih <b>Link</b>.</li><li>Tempel link overlay di bawah ini.</li><li>Isi lebar <b>400</b> dan tinggi <b>240</b>.</li></ol>}
      </div>
      <div className="seen" data-ok={seen||undefined}>{mark}<p role="status">{seen?`Tampil di ${where} sekarang`:installed?`Sedang tidak terlihat dari ${where}`:`Menunggu overlay muncul di ${where}`}</p>{seen&&<button type="button" className="quiet" onClick={onLive}>Kembali ke Siaran</button>}</div>
      <div className="by"><h3>{app==='obs'?'Atau pasang lewat link':'Link overlay'}</h3>
        {app==='obs'&&<p>Tambah sumber <b>Browser</b> di OBS, lebar 400 dan tinggi 240. Pakai 800 dan 480 untuk overlay dua kali lebih besar.</p>}
        <CopyLink id="url" label="URL overlay" url={url} open/>{note('link')}
        {app==='tiktok'&&<p>Masih uji coba. Kalau yang muncul cuma kotak merah kecil, itu masalah di LIVE Studio. <Link className="text" href="/panduan#kotak-merah" target="_blank">Lihat jalan keluarnya</Link>.</p>}</div>
    </section>
    <aside>
      {email!==null&&<section><h2>Akun</h2><p className="mail">{email}</p>{note('account')}<p>Menghapus akun ikut menghapus skor, riwayat match dan link overlay. Data yang disimpan ada di <Link className="text" href="/privasi" target="_blank">kebijakan privasi</Link>.</p><button type="button" className="danger" disabled={busy} onClick={()=>onAsk('account')}>Hapus akun</button></section>}
      {email!==null&&<section><h2>Link rahasia</h2><p>Siapa pun yang punya link overlay bisa melihat isinya. Kalau bocor, ganti lalu pasang lagi di {where}.</p><button type="button" disabled={busy} onClick={()=>onAsk('link')}>Ganti link</button></section>}
      <section><h2>Panduan</h2><p>Tur singkat di dashboard, atau <Link className="text" href="/panduan" target="_blank">panduan lengkap bergambar</Link>.</p><button type="button" onClick={onLearn}>Mulai panduan</button></section>
    </aside></>;
}
