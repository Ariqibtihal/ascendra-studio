"use client";
import {useLayoutEffect,useRef} from 'react';
/** Animates its contents only when `value` changes, never on first load or inside a stage being edited. */
export function Changed({value,from,children}:{value:string|number;from:Keyframe;children:React.ReactNode}){
  const ref=useRef<HTMLSpanElement>(null),last=useRef(value);
  useLayoutEffect(()=>{
    if(last.current===value) return;
    last.current=value;
    const el=ref.current;
    if(!el||el.closest('[data-still]')) return;
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches,css=getComputedStyle(el);
    el.animate([still?{opacity:.4}:from,{}],{duration:parseFloat(css.getPropertyValue('--mark')),easing:css.getPropertyValue('--ease-out')});
  });
  return <span ref={ref} className="changed">{children}</span>;
}
