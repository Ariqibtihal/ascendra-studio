"use client";
import {useEffect,useRef,useState} from 'react';
import {fetchReel,Reel} from './load';
import type {Name,Remote} from './reel';
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A film that plays once it is in view and stops when it leaves. Without motion it shows its last picture. */
export function Film({name,still,remote}:{name:Name;still:number;remote:React.RefObject<Remote|null>}){
  const box=useRef<HTMLDivElement>(null),[size,measure]=useState<{width:number;height:number}>(),[seen,see]=useState(false),[playing,play]=useState(false),[lost,lose]=useState(false),held=useRef(false),running=useRef(false);
  useEffect(()=>{
    // A box squeezed to nothing keeps its last size: the player throws on 0 and would take the page down.
    const el=box.current!,sizes=new ResizeObserver(()=>{const width=el.clientWidth,height=el.clientHeight;if(width&&height) measure({width,height})});
    // Loads a screen early. Playing waits until half of it can be seen.
    const near=new IntersectionObserver(([e])=>{if(e.isIntersecting){sizes.observe(el);near.disconnect();void fetchReel()}},{rootMargin:'800px'});near.observe(el);
    const view=new IntersectionObserver(([e])=>{
      if(e.isIntersecting) see(true);
      if(!e.isIntersecting&&running.current){held.current=true;remote.current?.toggle()}
      else if(e.isIntersecting&&held.current){held.current=false;if(!running.current) remote.current?.toggle()}
    },{threshold:.5});view.observe(el);
    return ()=>{sizes.disconnect();near.disconnect();view.disconnect()};
  },[remote]);
  // Without the film the written answer is still there.
  if(lost) return null;
  return <div className="film" ref={box}>{size&&seen&&<Reel name={name} onLost={()=>lose(true)} {...size} remote={remote} start={calm()?still:null} onReport={report=>{running.current=report.playing;play(report.playing)}}/>}
    {seen&&<button type="button" className="quiet hold" onClick={()=>remote.current?.toggle()} aria-label={playing?'Jeda animasi':'Putar animasi'}><svg viewBox="0 0 16 16" aria-hidden="true">{playing?<path d="M5 3v10M11 3v10"/>:<path d="M5 3.2v9.6L12.5 8Z"/>}</svg></button>}</div>;
}
