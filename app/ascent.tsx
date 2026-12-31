"use client";
import Link from 'next/link';
import {useEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react';
import {apps,recall,type App} from './apps';
import {Board} from './board';
import {standard} from './look';
import {noGoal,type Score} from './score';
import {Which} from './which';
/** One star short of the highest tier, and the match that brings it. */
const before:Score={...noGoal,game:'mlbb',firsts:0,rank:'Mythical Glory',division:null,stars:99,wins:0,losses:0,revision:0,goal:'Mythical Immortal',start:'Mythical Glory',startStars:79};
const after:Score={...before,rank:'Mythical Immortal',stars:100,wins:1};
/** Every step takes two moments: its stair rises, then the step is done, and that lifts the next. At the top a result is read, and the overlay changes.
 * This is how long each moment lasts. The first one waits until someone gets here. */
const beats=[0,620,640,520,640,600,300],end=beats.length;
/** Both versions keep their place, so nothing moves when the other app is chosen. */
const both=(app:App,of:Record<App,ReactNode>)=><span className="a-both">{(Object.keys(of) as App[]).map(id=><span key={id} data-on={id===app||undefined}>{of[id]} </span>)}</span>;
const lift=(icon:ReactNode,text:string)=><span className="a-lift"><svg viewBox="0 0 16 16">{icon}</svg><span>{text}</span><svg className="a-hand" viewBox="0 0 24 28"><path d="M3 2v20.5l5.4-4.8 3.5 8 3.9-1.7-3.5-7.8h7.4Z"/></svg></span>;
const carried={obs:lift([4,8,12].flatMap(y=>[6,10].map(x=><circle key={`${x}${y}`} cx={x} cy={y} r="1.25"/>)),'Overlay Ascendra'),tiktok:lift(<path d="M6.8 9.2a2.7 2.7 0 0 0 3.8 0l2.1-2.1a2.7 2.7 0 0 0-3.8-3.8l-.8.8M9.2 6.8a2.7 2.7 0 0 0-3.8 0L3.3 8.9a2.7 2.7 0 0 0 3.8 3.8l.8-.8"/>,'Link overlay')};
/** Setting up, as three stairs. They are complete from the start. Only when they are still below the screen do they lie flat, and rise once when they are reached. */
export function Ascent({children}:{children:ReactNode}){
  const [app,use]=useState<App>('obs'),[at,go]=useState<number>(),list=useRef<HTMLOListElement>(null),now=at??end,linked=now>2;
  useEffect(()=>{
    use(recall());
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // The first stair never moves, so it can tell where the others are.
    const view=new IntersectionObserver(seen=>{
      const {isIntersecting,boundingClientRect:{top}}=seen.at(-1)!;
      if(!isIntersecting&&top>0){go(0);return}
      view.disconnect();go(old=>old===0?1:old);
    },{threshold:.6});
    view.observe(list.current!.querySelector('.a-stair')!);
    return ()=>view.disconnect();
  },[]);
  useEffect(()=>{
    if(!at||at===end) return;
    const timer=setTimeout(()=>go(at+1),beats[at]);
    return ()=>clearTimeout(timer);
  },[at]);
  const step=(n:number,often:string,name:string,text:ReactNode,thing:ReactNode)=><li data-done={now>2*n||undefined} style={at===undefined?undefined:{'--low':Math.max(0,n-(at>>1))} as CSSProperties}>
    <div className="a-stair" aria-hidden="true">{thing}</div><div className="a-words"><small>{often}</small><h3>{name}</h3><p>{text}</p></div></li>;
  return <><div className="ascent">
    <div className="a-head">{children}<Which app={app} onPick={use}/></div>
    <ol className="a-stairs" ref={list} data-run={!!at||undefined}>
      {step(0,'Sekali saja','Pasang overlay',both(app,{obs:'Seret kotak overlay dari dashboard ke jendela OBS, lalu klik Yes.',tiktok:'Salin link overlay, lalu tempel sebagai sumber Link di LIVE Studio.'}),both(app,carried))}
      {step(1,'Tiap mau live','Tunjukkan layar game',both(app,{obs:'Nyalakan Deteksi game, lalu tempel kata sandi WebSocket dari OBS.',tiktok:'Nyalakan Deteksi game, lalu bagikan jendela game lewat Chrome.'}),
        <span className="a-switch"><svg className="mark" data-ok={linked||undefined} viewBox="0 0 20 20"><circle cx="10" cy="10" r="9"/>{linked&&<path d="m6 10.4 2.7 2.7L14 7.6"/>}</svg><span><b>Deteksi game</b>{both(app,linked?{obs:'OBS terhubung',tiktok:'Layar game terbaca'}:{obs:'Belum terhubung',tiktok:'Belum dibagikan'})}</span><i/></span>)}
      {step(2,'Tiap match','Main Ranked','Begitu layar hasil muncul, overlay berubah sendiri. Lanjut ke match berikutnya.',
        <span className="a-live"><b>LIVE</b><Board key={at===undefined?'off':'on'} score={now<end?before:after} look={standard}/>{at!==undefined&&at>5&&<i/>}</span>)}
    </ol></div>
    <p className="more">Tiap klik ada gambarnya di <Link className="text" href={`/panduan#${app}`}>panduan {apps[app]}</Link>.</p></>;
}
