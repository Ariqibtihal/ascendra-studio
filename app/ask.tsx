"use client";
import {useState} from 'react';
import {Board} from './board';
import type {Look} from './look';
import type {Score} from './score';
type Idea={name:string;look:Look};
/** The streamer's own texts are not part of a style. */
const same=(a:Look,b:Look)=>JSON.stringify({...a,texts:[]})===JSON.stringify({...b,texts:[]});
/** Describe a style, get three looks. Picking one changes the overlay like any other setting, so it can be adjusted further. */
export function Ask({look,score,run,place,onPick}:{look:Look;score:Score;run:number;place:number|null;onPick:(look:Look)=>void}){
  const [wish,write]=useState(''),[busy,lock]=useState(false),[error,fail]=useState(''),[left,count]=useState<number>();
  const [ideas,offer]=useState<Idea[]>([]),[before,keep]=useState<Look>();
  async function send(e:React.FormEvent){
    e.preventDefault();lock(true);fail('');
    try{
      const res=await fetch('/api/style',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({wish})}),data=await res.json().catch(()=>null);
      if(res.status===401) return location.reload();
      if(!res.ok) return fail(data?.error??'AI sedang tidak bisa dipakai. Coba lagi sebentar.');
      offer(data.ideas);count(data.left);keep(look);
    }catch{fail('Tidak ada koneksi. Coba lagi.')}finally{lock(false)}
  }
  return <form className="ask" onSubmit={e=>void send(e)}>
    <label htmlFor="wish">Buat dengan AI</label>
    <div className="copy"><input id="wish" value={wish} maxLength={200} required placeholder="Tema api, merah gelap, teks emas" onChange={e=>write(e.target.value)}/><button className="primary" disabled={busy||!wish.trim()}>{busy?'Membuat…':'Buat'}</button></div>
    <p role="status" data-bad={!!error||undefined}>{error||(busy?'Biasanya selesai dalam beberapa detik.':ideas.length?`Pilih satu, lalu ubah lagi sesukamu. Sisa ${left} permintaan hari ini.`:'Tulis gaya yang kamu mau. AI memberi tiga pilihan.')}</p>
    {ideas.length>0&&<div className="ideas" data-busy={busy||undefined}>{ideas.map(idea=><button key={idea.name+idea.look.panel} type="button" aria-pressed={same(look,idea.look)} onClick={()=>onPick(idea.look)}>
      <span className="stage frame" data-place="center" data-still><Board score={score} look={idea.look} streak={run} place={place}/></span><strong>{idea.name}</strong></button>)}</div>}
    {before&&!same(look,before)&&<button type="button" className="quiet" onClick={()=>onPick(before)}>Kembali ke tampilan sebelumnya</button>}
  </form>;
}
