"use client";
import {useRef,useState,type ReactNode} from 'react';
import {answers} from './film/cues';
import {Film} from './film/film';
import type {Remote} from './film/reel';
const list=[
  {film:'ready',ask:'Apa yang perlu disiapkan?',answer:'PC Windows dengan Google Chrome, dan OBS Studio atau TikTok LIVE Studio (masih uji coba). Game sudah tampil di PC, dan tab Ascendra tetap terbuka selama live.'},
  {film:'ranked',ask:'Match apa yang dihitung?',answer:'Hanya match Ranked. Classic dan Brawl dilewati.'},
  {film:'correct',ask:'Apakah rank dan bintang selalu tepat?',answer:'Belum tentu. Rank dan bintang terisi otomatis dari Epic ke atas dan masih beta, jadi hasilnya bisa keliru. Kamu bisa mengoreksinya kapan saja di dashboard.'},
  {film:'private',ask:'Apakah gambar game saya diunggah?',answer:'Tidak. Gambar game diproses di browser kamu dan tidak dikirim ke server. Pengecualiannya hanya gambar yang kamu pilih sendiri saat melapor salah deteksi.'},
] as const;
/** Pick a question: the answer is acted out in a short film, with the full text under it. What is passed in goes below the questions. */
export function Questions({children}:{children?:ReactNode}){
  const [now,ask]=useState(0),remote=useRef<Remote>(null);
  return <div className="talk">
    <fieldset style={{'--now':now} as React.CSSProperties}><legend className="sr">Pertanyaan</legend><i className="plate" aria-hidden="true"/>
      {list.map((q,i)=><label key={q.film}><input className="sr" type="radio" name="question" checked={i===now} onChange={()=>ask(i)}/>{q.ask}</label>)}</fieldset>
    <div><Film name={list[now].film} still={answers[now]-1} remote={remote}/>
      {list.map((q,i)=><p key={q.film} hidden={i!==now}><strong className="sr">{q.ask}</strong> {q.answer}</p>)}</div>{children}
  </div>;
}
