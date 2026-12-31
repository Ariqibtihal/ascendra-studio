"use client";
import Link from 'next/link';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import type {App} from './apps';
import type {View} from './bar';
const lessons:{view:View;at:string;title:string;text:string}[]=[
  {view:'live',at:'.keys',title:'Isi rank kamu',text:'Pilih rank dan bintang yang sekarang. Win, Lose dan bintang bisa diubah di sini kapan saja.'},
  {view:'setup',at:'#install',title:'Pasang overlay di OBS',text:'Seret Overlay Ascendra ke jendela OBS, lalu klik Yes. Cukup sekali.'},
  {view:'live',at:'.ready',title:'Nyalakan deteksi',text:'Nyalakan Deteksi game dan tempel kata sandi OBS. Letaknya di menu Tools, WebSocket Server Settings, Show Connect Info.'},
  {view:'live',at:'.today',title:'Mulai live',text:'Klik Sesi baru supaya hitungan mulai dari 0. Anak tangga di jejak match bisa diklik kalau ada hasil yang salah.'},
  {view:'look',at:'.knobs',title:'Atur tampilan',text:'Ganti template, warna dan isi overlay. Yang tampil di live langsung ikut berubah.'},
];
const shared:Partial<Record<number,Pick<(typeof lessons)[number],'title'|'text'>>>={
  1:{title:'Pasang overlay di LIVE Studio',text:'Salin link ini. Di LIVE Studio, tambah sumber Link, tempel, lalu isi lebar 400 dan tinggi 240.'},
  2:{title:'Nyalakan deteksi',text:'Nyalakan Deteksi game, klik Bagikan jendela, lalu pilih jendela yang menampilkan game.'},
};
const gap=8;
/** Walks through the real page. The page stays usable, so each step can be done right away. */
export function Tutor({app,view,onView,onClose}:{app:App;view:View;onView:(view:View)=>void;onClose:()=>void}){
  const [at,go]=useState(0),[spot,mark]=useState<{x:number;y:number;w:number;h:number}>(),card=useRef<HTMLDivElement>(null),[place,put]=useState<React.CSSProperties>({});
  const lesson=lessons[at],{title,text}=(app==='tiktok'&&shared[at])||lesson,last=at===lessons.length-1;
  const move=(to:number)=>{onView(lessons[to].view);go(to)};
  useEffect(()=>{onView(lessons[0].view);const key=(e:KeyboardEvent)=>{if(e.key==='Escape') onClose()};addEventListener('keydown',key);return ()=>removeEventListener('keydown',key)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  useLayoutEffect(()=>{
    const target=document.querySelector(lesson.at);
    if(!target||view!==lesson.view){mark(undefined);return}
    const measure=()=>{
      const r=target.getBoundingClientRect(),c=card.current!,w=c.offsetWidth,h=c.offsetHeight,W=document.documentElement.clientWidth,H=innerHeight;
      mark({x:r.x-gap,y:r.y-gap,w:r.width+gap*2,h:r.height+gap*2});
      if(W<=640) return put({});
      const beside=r.x-w-gap*3>=16?r.x-w-gap*3:r.right+w+gap*3<=W-16?r.right+gap*3:undefined,below=r.bottom+gap*3;
      const tall=r.height>H*.45&&beside!==undefined;
      const top=tall?r.top:below+h<=H-16?below:r.top-h-gap*3>=72?r.top-h-gap*3:H-h-16;
      put({left:Math.max(16,Math.min(tall?beside!:r.x-gap,W-w-16)),top:Math.max(72,Math.min(top,H-h-16))});
    };
    // The card sits at the bottom on a phone, so the target goes to the top there.
    target.scrollIntoView({block:innerWidth<=640||target.clientHeight>innerHeight*.6?'start':'center'});measure();
    const size=new ResizeObserver(measure);size.observe(document.body);size.observe(target);
    addEventListener('scroll',measure,{passive:true});addEventListener('resize',measure);
    card.current?.focus({preventScroll:true});
    return ()=>{size.disconnect();removeEventListener('scroll',measure);removeEventListener('resize',measure)};
  },[lesson,view]);
  return <>
    {spot&&<div className="spot" aria-hidden="true" style={{left:spot.x,top:spot.y,width:spot.w,height:spot.h}}/>}
    <div className="tutor" ref={card} role="dialog" aria-labelledby="lesson" aria-describedby="lesson-text" tabIndex={-1} style={place}>
      <p className="count">{at+1} dari {lessons.length}</p><h2 id="lesson">{title}</h2><p id="lesson-text">{text}</p>
      {at===2&&<p><Link className="text" href="/panduan" target="_blank">Lihat panduan bergambar</Link></p>}
      <div className="actions"><button type="button" className="quiet" onClick={onClose}>{last?'Tutup':'Lewati'}</button>
        {at>0&&<button type="button" onClick={()=>move(at-1)}>Kembali</button>}
        <button type="button" className="primary" onClick={()=>last?(onView('live'),onClose()):move(at+1)}>{last?'Selesai':'Lanjut'}</button></div>
    </div></>;
}
