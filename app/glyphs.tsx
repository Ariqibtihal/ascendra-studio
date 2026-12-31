"use client";
import {useEffect,useRef} from 'react';
import {emblem} from './score';
const chars=' .:·-+1740W★',cols=80,rows=88,cell=8,width=cols*cell,height=rows*cell;
type Art={picture:HTMLCanvasElement;filled:boolean[]};
let sprite:Promise<HTMLImageElement>|undefined;
const drawn=new Map<string,Art>();
function load(){
  return sprite??=(async()=>{const image=new Image();image.src='/ranks.webp';await image.decode();return image})();
}
function layer(scale:number){
  const el=document.createElement('canvas');el.width=width*scale;el.height=height*scale;
  const pen=el.getContext('2d')!;prepare(pen,scale);
  return {el,pen};
}
function prepare(pen:CanvasRenderingContext2D,scale:number){
  pen.setTransform(scale,0,0,scale,0,0);pen.font=`600 ${cell+2}px "Geist Variable",sans-serif`;pen.textAlign='center';pen.textBaseline='middle';
}
const sheets=new Map<string,HTMLCanvasElement>();
/** Every character once, each in the middle of two cells of room. Copying them from here is far cheaper than writing them. */
function sheet(colour:string,scale:number){
  const key=`${colour}@${scale}`;let el=sheets.get(key);
  if(!el){
    el=document.createElement('canvas');el.width=chars.length*cell*2*scale;el.height=cell*2*scale;
    const pen=el.getContext('2d')!;prepare(pen,scale);pen.fillStyle=colour;
    [...chars].forEach((c,i)=>pen.fillText(c,(i*2+1)*cell,cell));sheets.set(key,el);
  }
  return el;
}
/** One tier written out in full. Each tier is only ever drawn once. */
function write(image:HTMLImageElement,index:number,scale:number):Art{
  const key=`${index}@${scale}`,ready=drawn.get(key);
  if(ready) return ready;
  const small=document.createElement('canvas');small.width=cols;small.height=rows;
  const ctx=small.getContext('2d',{willReadFrequently:true})!;
  ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,index*176,160,176,0,0,cols,rows);
  const all=ctx.getImageData(0,0,cols,rows),d=all.data,{el,pen}=layer(scale),white=sheet('#fff',scale),room=cell*2*scale;
  const filled=Array.from({length:cols*rows},(_,k)=>{
    const [r,g,b,a]=d.subarray(k*4,k*4+4),light=(.2126*r+.7152*g+.0722*b)/255;
    if(a<110) return false;
    const c=Math.max(2,Math.min(chars.length-1,Math.round(Math.pow(light,.75)*(chars.length+1))));
    pen.drawImage(white,c*room,0,room,room,(k%cols-.5)*cell,((k/cols|0)-.5)*cell,cell*2,cell*2);
    d.set([r*1.25+14,g*1.25+14,b*1.25+14,255],k*4);
    return true;
  });
  // Everything is white so far. The small picture, one pixel per cell, gives all characters their colour at once.
  ctx.putImageData(all,0,0);pen.globalCompositeOperation='source-in';pen.imageSmoothingEnabled=false;pen.drawImage(small,0,0,width,height);pen.globalCompositeOperation='source-over';
  const art={picture:el,filled};drawn.set(key,art);
  return art;
}
/** The rank emblem drawn with what the product counts: numbers, W and stars. */
export function Glyphs({rank}:{rank:string}){
  const canvas=useRef<HTMLCanvasElement>(null),index=emblem(rank);
  // What is on screen right now, so a change halfway through carries on from there.
  const page=useRef<{el:HTMLCanvasElement;pen:CanvasRenderingContext2D;filled:boolean[];index:number}>(undefined);
  useEffect(()=>{
    let frame=0,stopped=false;
    void load().then(image=>{
      const el=canvas.current,pen=el?.getContext('2d');
      if(stopped||!el||!pen) return;
      // A cell is an even number of pixels at every zoom, so copying a character never blurs it.
      const scale=Math.min(2,Math.ceil((devicePixelRatio||1)*cell/2)*2/cell);
      if(el.width!==width*scale){el.width=width*scale;el.height=height*scale;page.current=undefined}
      prepare(pen,scale);
      const next=write(image,index,scale),rising=!!page.current&&page.current.index<index;
      const now=page.current??={...layer(scale),filled:[],index};now.index=index;
      const show=()=>{pen.clearRect(0,0,width,height);pen.drawImage(now.el,0,0,width,height)};
      const finish=()=>{now.pen.clearRect(0,0,width,height);now.pen.drawImage(next.picture,0,0,width,height);now.filled=[...next.filled];show()};
      if(matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
      const done=new Uint8Array(cols*rows),start=performance.now();
      const run=(time:number)=>{
        const progress=Math.max(0,(time-start)/900);
        if(progress>=1) return finish();
        // The new tier is written from the bottom up, each cell flickering once on the way. Only those cells are touched.
        const pale=sheet('#BFDBFE',scale);
        for(let k=0;k<done.length;k++){
          if(done[k]) continue;
          const col=k%cols,row=k/cols|0,at=(1-row/rows)*.7+((k*7919)%97)/97*.2,x=col*cell,y=row*cell;
          if(progress<=at) continue;
          if(progress>=at+.1){
            done[k]=1;
            if(now.filled[k]) now.pen.clearRect(x,y,cell,cell);
            if(next.filled[k]) now.pen.drawImage(next.picture,x*scale,y*scale,cell*scale,cell*scale,x,y,cell,cell);
            now.filled[k]=next.filled[k];
          }else if(now.filled[k]){
            now.pen.clearRect(x,y,cell,cell);now.pen.drawImage(pale,((2+(k*31+(progress*40|0))%(chars.length-2))*2+.5)*cell*scale,cell*scale/2,cell*scale,cell*scale,x,y,cell,cell);
          }
        }
        show();
        // Only a climb throws a few stars off the edge being written.
        if(rising) for(let k=0;k<28;k++){
          const born=(k*37%28)/28*.7,age=(progress-born)/.3;
          if(age<=0||age>=1) continue;
          const side=k%2?1:-1,x=width*(.5+side*(.2+(k*53%29)/29*.16+age*.08)),y=height*(1-born/.7*.9-age*.12);
          pen.globalAlpha=1-age;pen.fillStyle='#60A5FA';pen.fillText(k%3?'★':'W',x,y);pen.globalAlpha=1;
        }
        frame=requestAnimationFrame(run);
      };
      frame=requestAnimationFrame(run);
    }).catch(()=>{/* The page still reads without the picture. */});
    return ()=>{stopped=true;cancelAnimationFrame(frame)};
  },[index]);
  return <canvas ref={canvas} className="glyphs" aria-hidden="true" width={width} height={height}/>;
}
