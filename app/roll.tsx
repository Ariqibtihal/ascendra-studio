import {useLayoutEffect,useRef,useState,type CSSProperties} from 'react';
/** The first line of the hero headline, ending in a tier. All names are stacked in one place, so a change can turn around halfway: up for a climb, down for a fall.
 * Only the name that comes and the one that goes move; the other eight wait without costing a frame.
 * The letters are drawn by CSS. Readers and search engines get one name, not ten. */
export function Roll({list,now,children}:{list:readonly string[];now:string;children:React.ReactNode}){
  const line=useRef<HTMLSpanElement>(null),at=list.indexOf(now),[seen,see]=useState({now,was:''});
  if(seen.now!==now) see({now,was:seen.now});
  // The line is centred, so a longer name pushes the words before it aside. They glide there instead of jumping.
  useLayoutEffect(()=>{
    const el=line.current!,old=el.querySelector<HTMLElement>('[data-was]'),fresh=el.querySelector<HTMLElement>('[data-at=now]')!;
    if(!old||getComputedStyle(old).position!=='absolute'||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const css=getComputedStyle(el),from=new DOMMatrix(css.transform).m41+(fresh.offsetWidth-old.offsetWidth)/2;
    el.animate([{transform:`translateX(${from}px)`},{transform:'none'}],{duration:560,easing:css.getPropertyValue('--ease-out')});
  },[now]);
  return <span className="opener" ref={line}>{children} <span className="roll"><span className="sr">{now},</span>{list.map((name,i)=><span key={name} className="name" aria-hidden="true" data-at={i<at?'past':i>at?'next':'now'} data-was={name===seen.was||undefined}>
    {[...name,','].map((c,k)=><i key={k} data-c={c} style={{'--k':k} as CSSProperties}/>)}</span>)}</span></span>;
}
