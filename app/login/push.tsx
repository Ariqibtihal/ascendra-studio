"use client";
import {useEffect,useRef} from 'react';
import {letter,lettersReady,loose,shade} from '../lettering';
/** The grid the letters are cut into. login.css gives the canvas the same shape. */
const words=['PUSH','RANK'],cols=84,rows=42,time=1500;
/** Two words built from the small arrow of the logo, written once from the bottom up like the name in the footer.
 * Every arrow climbs into its place. Around the pointer they light up and climb a little further. */
export function Push(){
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const el=canvas.current!,pen=el.getContext('2d')!,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame=0,cell=0,cells:{x:number;y:number;thin:boolean;due:number;tone:string}[]=[],last=0,spent=0,force=0,pull=0,mouse={x:0,y:0},gone=false;
    const draw=(now:number)=>{
      frame=0;
      // A page that is still loading can hang for a moment. That time is not counted, so the writing never skips ahead.
      spent+=Math.min(34,now-(last||now));last=now;
      const progress=still?1:Math.min(1,spent/time);
      force+=(pull-force)*.12;
      pen.clearRect(0,0,cols,rows);
      for(const {x,y,thin,due,tone} of cells){
        const there=Math.min(1,(progress-due)/.12);
        if(there<=0) continue;
        const near=force>.01?force*Math.max(0,1-Math.hypot(x-mouse.x,y-mouse.y)/11):0,top=y-.2+(1-there)**2*2-near*.8;
        pen.globalAlpha=there*(thin?.45:1);pen.strokeStyle=there<1||near>.15?'#DBEAFE':tone;
        pen.beginPath();pen.moveTo(x-.35,top+.42);pen.lineTo(x,top);pen.lineTo(x+.35,top+.42);pen.stroke();
      }
      if(progress<1||Math.abs(pull-force)>.01) frame=requestAnimationFrame(draw);
    };
    const ask=()=>{frame||=requestAnimationFrame(draw)};
    // Hidden on a phone: without a size there is nothing to draw.
    const measure=()=>{
      const width=el.clientWidth,scale=Math.min(2,devicePixelRatio||1);
      if(!width) return;
      cell=width/cols;el.width=width*scale;el.height=rows*cell*scale;
      pen.setTransform(cell*scale,0,0,cell*scale,0,0);pen.lineWidth=.25;pen.lineCap=pen.lineJoin='round';
      if(!cells.length){
        const inked=[...letter(words,cols,rows).light].flatMap((v,k)=>v<.18?[]:[{k,v,col:k%cols,row:k/cols|0}]),word=(row:number)=>row*words.length/rows|0;
        // Both words start at the left edge, in line with the logo above and the sentence below.
        const left=words.map((_,i)=>Math.min(...inked.filter(c=>word(c.row)===i).map(c=>c.col)));
        cells=inked.map(({k,v,col,row})=>({x:col-left[word(row)]+.5,y:row+.5,thin:v<.55,due:(1-row/rows)*.62+loose(k)*.26,tone:shade(row/rows*.86)}));
      }
      ask();
    };
    const size=new ResizeObserver(measure);
    void lettersReady().then(()=>{if(!gone) size.observe(el)});
    const move=(e:PointerEvent)=>{if(e.pointerType!=='mouse'||still||!cell) return;const box=el.getBoundingClientRect();mouse={x:(e.clientX-box.left)/cell,y:(e.clientY-box.top)/cell};pull=1;ask()},leave=()=>{pull=0;ask()};
    el.addEventListener('pointermove',move);el.addEventListener('pointerleave',leave);
    return ()=>{gone=true;size.disconnect();cancelAnimationFrame(frame);el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave)};
  },[]);
  return <canvas ref={canvas} className="push" aria-hidden="true"/>;
}
