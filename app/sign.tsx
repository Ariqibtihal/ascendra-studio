"use client";
import {useEffect,useRef} from 'react';
import {letter,lettersReady,write,type Lettering} from './lettering';
const wide={cols:150,rows:21},narrow={cols:110,rows:20};
/** The name across the foot of the page, written once like the hero emblem. */
export function Sign(){
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const el=canvas.current!,pen=el.getContext('2d')!,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame=0,cell=1,shape=wide,word:Lettering|null=null,since=0,shown=false,force=0,pull=0,mouse={x:0,y:0},gone=false;
    const draw=(time:number)=>{
      frame=0;if(!word||!shown) return;
      const progress=still?1:Math.min(1,Math.max(0,time-since)/1400);
      force+=(pull-force)*.12;
      pen.clearRect(0,0,shape.cols*cell,shape.rows*cell);write(pen,null,word,progress,cell,force>.01?{...mouse,force}:undefined);
      if(progress<1||Math.abs(pull-force)>.01) frame=requestAnimationFrame(draw);
    };
    const ask=()=>{frame||=requestAnimationFrame(draw)};
    const measure=()=>{
      const width=el.parentElement!.clientWidth,next=width>640?wide:narrow,scale=Math.min(2,devicePixelRatio||1);
      if(next!==shape||!word){shape=next;word=letter(['ASCENDRA'],shape.cols,shape.rows)}
      cell=width/shape.cols;el.style.height=shape.rows*cell+'px';el.width=width*scale;el.height=shape.rows*cell*scale;pen.setTransform(scale,0,0,scale,0,0);ask();
    };
    // The canvas sets its parent's height. React only to width, outside the resize callback.
    let width=0,pending=0;
    const size=new ResizeObserver(()=>{
      if(width===el.parentElement!.clientWidth) return;
      width=el.parentElement!.clientWidth;
      cancelAnimationFrame(pending);pending=requestAnimationFrame(measure);
    }),view=new IntersectionObserver(([e])=>{if(e.isIntersecting&&!shown){shown=true;since=performance.now();ask()}},{threshold:.35});
    void lettersReady().then(()=>{if(gone) return;size.observe(el.parentElement!);view.observe(el)});
    const move=(e:PointerEvent)=>{if(e.pointerType!=='mouse'||still) return;const box=el.getBoundingClientRect();mouse={x:e.clientX-box.left,y:e.clientY-box.top};pull=1;ask()},leave=()=>{pull=0;ask()};
    el.addEventListener('pointermove',move);el.addEventListener('pointerleave',leave);
    return ()=>{gone=true;size.disconnect();view.disconnect();cancelAnimationFrame(pending);cancelAnimationFrame(frame);el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave)};
  },[]);
  return <div className="sign"><canvas ref={canvas} aria-hidden="true"/></div>;
}
