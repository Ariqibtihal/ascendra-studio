"use client";
import {useEffect,useRef,useState} from 'react';
import {Board} from './board';
import {Emblem,Star} from './emblem';
import {standard} from './look';
import {noGoal,type Score} from './score';
/** The first match of the evening in the hero, followed from the game to the stream. */
const before:Score={...noGoal,game:'mlbb',firsts:0,rank:'Mythic',division:null,stars:24,wins:3,losses:1,revision:0,goal:'Mythical Honor',start:'Mythic',startStars:22};
const after:Score={...before,rank:'Mythical Honor',stars:25,wins:4};
const facts=[['Hasil',<b key="" data-won>Menang</b>],['Rank',<b key=""><Emblem rank={after.rank}/>{after.rank}</b>],['Bintang',<b key=""><Star/>{after.stars}</b>]] as const;
/** How it works, in three pictures of one size. Everything is there from the start. Only what is still below the screen steps back, and comes in once, when it is reached. */
export function Tour(){
  const list=useRef<HTMLOListElement>(null),[at,put]=useState<Record<number,'wait'|'play'>>({}),[score,tell]=useState<Score>();
  useEffect(()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const steps=[...list.current!.children],waiting=new Set<number>();let timer:ReturnType<typeof setTimeout>;
    const view=new IntersectionObserver(entries=>{for(const {target,isIntersecting,boundingClientRect} of entries){
      const i=steps.indexOf(target),last=i===steps.length-1;
      if(!isIntersecting&&boundingClientRect.top>0){waiting.add(i);put(old=>({...old,[i]:'wait'}));if(last) tell(before);continue}
      view.unobserve(target);
      if(!waiting.has(i)) continue;
      put(old=>({...old,[i]:'play'}));
      // The overlay is the real one, so it moves by itself as soon as it hears the new score.
      if(last) timer=setTimeout(()=>tell(after),parseFloat(getComputedStyle(target).getPropertyValue('--late')));
    }},{threshold:.5});
    steps.forEach(step=>view.observe(step));
    return ()=>{view.disconnect();clearTimeout(timer)};
  },[]);
  return <ol className="flow" ref={list}>
    <li data-at={at[0]}><div className="f-view" aria-hidden="true"><div className="f-phone"><div className="f-game"><b>VICTORY</b><span><Emblem rank={after.rank}/>{after.rank}<Star/>{after.stars}</span></div><i/></div></div>
      <h3>Layar hasil muncul</h3><p>Kamu main Ranked seperti biasa. Tidak ada tombol yang perlu ditekan.</p></li>
    <li data-at={at[1]}><div className="f-view" aria-hidden="true"><div className="f-facts">{facts.map(([name,value])=><span key={name}><svg className="mark" data-ok viewBox="0 0 20 20"><circle cx="10" cy="10" r="9"/><path d="m6 10.4 2.7 2.7L14 7.6"/></svg>{name}{value}</span>)}</div></div>
      <h3>Hasilnya dibaca</h3><p>Menang atau kalah, rank, dan bintang dikenali langsung di browser kamu. Gambar game tidak dikirim ke server.</p></li>
    <li data-at={at[2]}><div className="f-view" aria-hidden="true"><div className="f-stream"><b>LIVE</b><Board key={score?'on':'off'} score={score??after} look={standard}/></div></div>
      <h3>Overlay berganti</h3><p>Rank, bintang, dan Win/Lose di stream ikut berubah, di OBS maupun TikTok LIVE Studio.</p></li>
  </ol>;
}
