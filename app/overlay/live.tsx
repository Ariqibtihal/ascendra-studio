"use client";
import {useEffect,useState} from 'react';
import {Board,Words} from '../board';
import type {Look} from '../look';
import type {Score} from '../score';
import {dozing,pace} from './pace';
type Source={token:string;every:number;rest?:number};
/** What OBS tells its pages when a live is about to begin. */
const signs=['obsStreamingStarting','obsSceneChanged','obsSourceActiveChanged'];
/** The newest state from the server, or nothing until it answered. `part` asks for the streamer's own texts instead of the score. */
function useLive<T>({token,every,rest=every}:Source,part=''){
  const [value,set]=useState<T>();
  useEffect(()=>{
    let stopped=false,timer:number,round=0,heard=-Infinity,last='',open=false,moved=performance.now();
    async function poll(){
      clearTimeout(timer);
      const mine=++round;let refused=false;
      try{
        const res=await fetch(`/api/overlay/${encodeURIComponent(token)}${part}`,{cache:'no-store',signal:AbortSignal.timeout(4000)});
        if(res.ok){
          const text=await res.text();
          if(mine===round&&text!==last){last=text;moved=performance.now();const next=JSON.parse(text);open=!!next.open;set(next)}
        }else{
          refused=res.status===404||res.status===429;
          if(res.status===404&&mine===round){last='';set(undefined)} // The link was replaced or the account deleted.
        }
      }catch{
        /* Keep the last confirmed score while reconnecting. */
        if(mine===round) heard=-Infinity;
      }
      if(!stopped&&mine===round) timer=window.setTimeout(poll,pace({heard:performance.now()-heard<30_000,hidden:document.hidden,refused,open,still:performance.now()-moved,every,rest}));
    }
    // Sent through OBS by the detector. It only says when to look; the score always comes from the server.
    function hear(e:Event){
      const {id,state}=(e as CustomEvent).detail??{};
      if(id!==token.slice(0,6)) return;
      heard=state==='off'?-Infinity:performance.now();
      if(state!=='on') void poll();
    }
    const appear=()=>{if(!document.hidden) void poll()};
    // OBS was left open since the last live, and now something happens in it.
    const wake=()=>{if(dozing(performance.now()-moved)){moved=performance.now();void poll()}};
    window.addEventListener('autorank',hear);document.addEventListener('visibilitychange',appear);signs.forEach(sign=>window.addEventListener(sign,wake));
    void poll();
    return ()=>{stopped=true;clearTimeout(timer);window.removeEventListener('autorank',hear);document.removeEventListener('visibilitychange',appear);signs.forEach(sign=>window.removeEventListener(sign,wake))};
  },[token,every,rest,part]);
  return value;
}
export function LiveBoard(source:Source){
  const value=useLive<Score&{look:Look;streak?:number;last?:number}>(source);
  return value?.rank?<div className="stage" data-place={value.look.place}><Board score={value} look={value.look} streak={value.streak} place={value.last}/></div>:null;
}
export function LiveWords(source:Source){
  const value=useLive<{look:Look}>(source,'?teks');
  return value?<div className="stage words" data-place="tl"><Words look={value.look}/></div>:null;
}
