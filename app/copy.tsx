"use client";
import {useRef,useState} from 'react';
/** A link to paste into the live app. */
export function CopyLink({url,id,label,open}:{url:string;id:string;label:string;open?:boolean}){
  const [state,say]=useState<'copied'|'blocked'>(),field=useRef<HTMLInputElement>(null),timer=useRef<number>(undefined);
  const copy=async()=>{try{await navigator.clipboard.writeText(url);say('copied');clearTimeout(timer.current);timer.current=window.setTimeout(()=>say(undefined),2000)}catch{field.current?.select();say('blocked')}};
  return <><div className="copy"><label className="sr" htmlFor={id}>{label}</label><input ref={field} id={id} readOnly onFocus={e=>e.target.select()} value={url}/>
    <button type="button" onClick={()=>void copy()}>{state==='copied'?'Tersalin':'Salin'}</button>{open&&<a className="button" href={url} target="_blank" rel="noreferrer">Buka</a>}</div>
    {state==='blocked'&&<p role="status">Tekan Ctrl+C untuk menyalin.</p>}</>;
}
