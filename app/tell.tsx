"use client";
import {useState,type RefObject} from 'react';
import {kinds,longestNote,mostPictures,type Kind} from './report';
import type {Match} from './session';
import {near,type Shot} from './shots';
const clock=(at:number)=>new Date(at).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
/** A report about a wrong reading. No picture is chosen beforehand, and only chosen ones are sent. */
export function Tell({box,match,shots,detector,local}:{box:RefObject<HTMLDialogElement|null>;match:Match|null;shots:Shot[];detector:string;local:boolean}){
  const [kind,choose]=useState<Kind|null>(null),[note,write]=useState(''),[picked,pick]=useState<Shot[]>([]);
  const [busy,lock]=useState(false),[error,fail]=useState(''),[sent,finish]=useState(false);
  const list=near(shots,match?.at??null),shown=[...list,...picked.filter(p=>!list.some(s=>s.id===p.id))];
  const clear=()=>{choose(null);write('');pick([]);fail('');finish(false)};
  async function send(){
    if(!kind) return fail('Pilih dulu apa yang salah.');
    lock(true);fail('');
    try{
      const res=await fetch('/api/report',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({kind,note,detector,match:match?.id??null,pictures:picked.map(p=>p.url.slice(p.url.indexOf(',')+1))})});
      if(res.status===429) return fail((await res.json()).error);
      if(!res.ok) throw Error();
      finish(true);
    }catch{fail('Laporan gagal dikirim. Coba lagi.')}finally{lock(false)}
  }
  return <dialog ref={box} className="tell" aria-labelledby="tell" onClose={clear} onClick={e=>{if(e.target===e.currentTarget) box.current?.close()}}>
    {sent?<div role="status"><h2 id="tell">{local?'Laporan disimpan di PC ini':'Laporan terkirim'}</h2><p>Terima kasih. Kalau skornya salah, betulkan langsung di dashboard.</p>
      <div className="actions"><button type="button" autoFocus onClick={()=>box.current?.close()}>Tutup</button></div></div>
    :<form onSubmit={e=>{e.preventDefault();void send()}}>
      <h2 id="tell">Lapor salah deteksi</h2>
      <p>{match?`Match ${clock(match.at).slice(0,5)}, tercatat ${match.won?'menang':'kalah'}. `:''}Laporan tidak mengubah skor kamu.</p>
      <fieldset><legend>Apa yang salah?</legend>{(Object.keys(kinds) as Kind[]).map(id=><label key={id} className="pickone"><input type="radio" name="kind" checked={kind===id} onChange={()=>{choose(id);fail('')}}/>{kinds[id]}</label>)}</fieldset>
      <label htmlFor="note">Catatan <span>(tidak wajib)</span></label>
      <textarea id="note" rows={2} maxLength={longestNote} value={note} placeholder="Contoh: harusnya Epic II bintang 3" onChange={e=>write(e.target.value)}/>
      <fieldset><legend>Sertakan gambar <span>(tidak wajib, maksimal {mostPictures})</span></legend>
        {shown.length?<><p>Hanya gambar yang kamu centang yang {local?'disimpan':'dikirim'}. Nama pemain dan facecam bisa ikut terlihat.</p>
          <div className="shots">{shown.map(s=>{const on=picked.some(p=>p.id===s.id);return <label key={s.id}><input type="checkbox" checked={on} disabled={!on&&picked.length>=mostPictures} onChange={()=>pick(on?picked.filter(p=>p.id!==s.id):[...picked,s])}/>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.url} alt={`Layar ${s.label}`}/><span>{clock(s.at)} · {s.label}</span></label>})}</div></>
          :<p>Belum ada gambar. Layar hasil match muncul di sini selama deteksi menyala dan tab ini tidak ditutup.</p>}</fieldset>
      <div className="actions"><p role="alert" className="error">{error}</p><button type="button" onClick={()=>box.current?.close()}>Batal</button>
        <button type="submit" className="primary" disabled={busy}>{busy?'Mengirim…':local?'Simpan laporan':'Kirim laporan'}</button></div>
    </form>}
  </dialog>;
}
