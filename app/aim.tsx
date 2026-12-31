"use client";
import {useEffect,useRef,useState} from 'react';
import {doubt,full,snap,type Box} from './area';
const clamp=(v:number)=>Math.min(1,Math.max(0,v));
/** The streamer drags a box around the game in the shared window. The picture stays in this tab. */
export function Aim({known,source,onPick,onClose}:{known:Box|undefined;source:()=>HTMLCanvasElement|null;onPick:(area:Box)=>void;onClose:()=>void}){
  const box=useRef<HTMLDialogElement>(null),view=useRef<HTMLCanvasElement>(null),from=useRef<[number,number]>(null);
  const [area,mark]=useState<Box>(known??full),[size,measure]=useState<[number,number]>([0,0]);
  useEffect(()=>{
    if(!box.current?.open) box.current?.showModal();
    const draw=()=>{
      const picture=source(),el=view.current;
      if(!el||!picture?.width) return;
      if(el.width!==picture.width||el.height!==picture.height){el.width=picture.width;el.height=picture.height}
      measure(old=>old[0]===picture.width&&old[1]===picture.height?old:[picture.width,picture.height]);
      el.getContext('2d')?.drawImage(picture,0,0);
    };
    draw();const timer=setInterval(draw,500);return ()=>clearInterval(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  const spot=(e:React.PointerEvent):[number,number]=>{const r=e.currentTarget.getBoundingClientRect();return [clamp((e.clientX-r.x)/r.width),clamp((e.clientY-r.y)/r.height)]};
  /** Read from the event itself: the last move may not have reached the page yet when the button is let go. */
  function drawn(e:React.PointerEvent):Box|undefined{
    if(!from.current) return;
    const [x,y]=from.current,[a,b]=spot(e);
    return [Math.min(x,a),Math.min(y,b),Math.abs(a-x),Math.abs(b-y)];
  }
  function drop(e:React.PointerEvent){
    const box=drawn(e),picture=source();
    from.current=null;
    if(!box) return;
    // A click without a drag means the whole window.
    if(box[2]<.05||box[3]<.03||!picture) return mark(full);
    mark(snap(picture.getContext('2d',{willReadFrequently:true})!.getImageData(0,0,picture.width,picture.height),box));
  }
  /** Arrows move the box, Shift and arrows change its size. */
  function nudge(e:React.KeyboardEvent){
    const by=({ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]} as Record<string,[number,number]>)[e.key];
    if(!by) return;
    e.preventDefault();
    const [x,y,w,h]=area,[dx,dy]=[by[0]*.005,by[1]*.005];
    mark(e.shiftKey?[x,y,Math.min(1-x,Math.max(.05,w+dx)),Math.min(1-y,Math.max(.03,h+dy))]:[Math.min(1-w,Math.max(0,x+dx)),Math.min(1-h,Math.max(0,y+dy)),w,h]);
  }
  const [x,y,w,h]=area,hint=doubt(area,...size)||`Area ${Math.round(w*size[0])} × ${Math.round(h*size[1])} piksel.`;
  return <dialog ref={box} className="aim" onClose={onClose} aria-labelledby="aim" aria-describedby="aim-text"><div>
    <h2 id="aim">Tandai layar game</h2><p id="aim-text">Tarik kotak mengelilingi gambar game. Kalau jendelanya cuma berisi game, langsung pakai saja.</p>
    <div className="target" tabIndex={0} role="group" aria-label="Area game. Panah untuk menggeser, Shift dan panah untuk mengubah ukuran." onKeyDown={nudge}
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);from.current=spot(e)}} onPointerMove={e=>{const box=drawn(e);if(box) mark(box)}} onPointerUp={drop} onPointerCancel={()=>{from.current=null}}>
      <canvas ref={view} width={960} height={540}/><i style={{left:`${x*100}%`,top:`${y*100}%`,width:`${w*100}%`,height:`${h*100}%`}}/></div>
    <p role="status">{hint}</p>
    <div className="actions"><button type="button" onClick={()=>mark(full)}>Seluruh jendela</button><button type="button" className="primary" onClick={()=>{onPick(area);box.current?.close()}}>Pakai area ini</button></div>
  </div></dialog>;
}
