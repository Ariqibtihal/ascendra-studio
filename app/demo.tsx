"use client";
import {useEffect,useRef,useState} from 'react';
import {short} from './board';
import {Dash} from './dash';
import {Roll} from './roll';
import small from './film/art/hill-small.webp';import hill from './film/art/hill.webp';
import {noGoal,span,tiers,type Score} from './score';
/** One evening at the border of a rank: up, down, and up again. The first four matches are already played when the page opens. */
const evening='WLWWWLW',old=4,began=22,end=(evening.length-old)*2;
/** The score after so many matches, each worth one star. */
function after(matches:number):Score{
  const wins=evening.slice(0,matches).split('W').length-1,losses=matches-wins,stars=began+wins-losses,rank=tiers.find(tier=>stars<=(span(tier)?.[1]??-1))!;
  return {...noGoal,game:'mlbb',firsts:0,rank,stars,division:null,wins,losses,revision:0,goal:'Mythical Honor',start:'Mythic',startStars:began};
}
const names=['Mythic','Mythical Honor'].map(short);
/** The hero. The headline and the dashboard under it follow the same matches, once. After that everything stands still until someone plays it again. */
export function Demo({children}:{children:React.ReactNode}){
  // Every match takes two moments: first its result is read, then what follows from it changes.
  const [at,go]=useState(0),[seen,see]=useState(false),[playing,play]=useState(true),screen=useRef<HTMLDivElement>(null);
  const matches=old+(at>>1),read=old+(at+1>>1),done=at===end,score=after(matches),next=after(read),was=after(read-1),won=evening[read-1]==='W';
  useEffect(()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) play(false);
    const view=new IntersectionObserver(([e])=>see(e.isIntersecting),{threshold:.5});view.observe(screen.current!);
    return ()=>view.disconnect();
  },[]);
  useEffect(()=>{
    if(!seen||!playing||done) return;
    const timer=setTimeout(()=>go(at+1),at%2?300:at?3300:2600);
    return ()=>clearTimeout(timer);
  },[seen,playing,done,at]);
  const status=at?[`${won?'Victory':'Defeat'} terbaca.${next.rank===was.rank?'':` Rank ${next.rank},`}`,`Bintang ${was.stars} → ${next.stars},`,won?`Win ${was.wins} → ${next.wins}`:`Lose ${was.losses} → ${next.losses}`].join(' '):'Perubahan langsung tampil di overlay.';
  return <div className="hero">
    {/* eslint-disable-next-line @next/next/no-img-element -- Cut to size already, so it needs no image service. */}
    <div className="scenery" aria-hidden="true"><i/><i/><i/><picture><source media="(max-width:760px)" srcSet={small.src} width={small.width} height={small.height}/><img src={hill.src} width={hill.width} height={hill.height} alt="" fetchPriority="high"/></picture></div>
    <div className="pitch"><p className="tag"><svg aria-hidden="true" viewBox="0 0 48 48"><path d="M10 25 24 11l14 14"/><path d="m10 40 14-14 14 14" opacity=".6"/></svg>Overlay rank Mobile Legends</p>
      <h1><Roll list={names} now={short(score.rank)}>Kamu push</Roll> <em>overlay urusan kami</em></h1>{children}</div>
    <div className="onair"><p>Contoh sesi</p>
      <Dash score={score} run={evening.slice(0,matches)} old={old} heard={at?{match:read,won}:undefined} status={status} screen={screen}/>
      <button type="button" className="quiet hold" aria-label={done?'Putar ulang animasi':playing?'Jeda animasi':'Putar animasi'} onClick={()=>{if(done) go(0);play(done||!playing)}}><svg viewBox="0 0 16 16" aria-hidden="true"><path d={done?'M13 8.5A5 5 0 1 1 11.6 5M13 2.5V5.6H9.9':playing?'M5.5 3.5v9M10.5 3.5v9':'M5 3.2v9.6L12.5 8Z'}/></svg></button>
    </div>
  </div>;
}
